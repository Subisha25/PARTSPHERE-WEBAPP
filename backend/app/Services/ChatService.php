<?php

namespace App\Services;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Models\Conversation;
use App\Models\ConversationParticipant;
use App\Models\Message;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class ChatService
{
    public const GROUP_SLUG = 'all-technicians';
    public const GROUP_TITLE = 'All Technicians';

    /**
     * Record user online presence heartbeat (throttled to max 1 DB write per 30s per user).
     */
    public function heartbeat(User $user): void
    {
        $key = "chat:hb:{$user->id}";
        if (Cache::has($key)) {
            return;
        }
        Cache::put($key, true, now()->addSeconds(30));
        User::query()->whereKey($user->id)->update(['last_seen_at' => now()]);
    }

    public function isUserOnline(?User $user): bool
    {
        if (! $user || ! $user->last_seen_at) {
            return false;
        }

        return $user->last_seen_at->greaterThanOrEqualTo(now()->subMinutes(2));
    }

    /**
     * Whether a user is eligible to participate in the All Technicians group chat.
     */
    public function isEligibleForGroup(User $user): bool
    {
        if (! $user->is_active) {
            return false;
        }

        if ($user->role === UserRole::SUPER_ADMIN) {
            return true;
        }

        if ($user->role !== UserRole::TECHNICIAN) {
            return false;
        }

        return $user->technicianProfile?->verification_status === VerificationStatus::VERIFIED;
    }

    /**
     * Idempotently create & sync the common "All Technicians" group.
     * Deactivated/rejected/unverified technicians are automatically marked inactive.
     */
    public function ensureAllTechniciansGroup(?User $actor = null): Conversation
    {
        return DB::transaction(function () use ($actor) {
            $group = Conversation::query()->firstOrCreate(
                ['slug' => self::GROUP_SLUG],
                [
                    'type' => 'GROUP',
                    'title' => self::GROUP_TITLE,
                    'created_by' => $actor?->id,
                ],
            );

            // Sync all active Super Admins as ADMIN participants
            $admins = User::query()
                ->where('role', UserRole::SUPER_ADMIN->value)
                ->where('is_active', true)
                ->pluck('id')
                ->all();

            foreach ($admins as $adminId) {
                ConversationParticipant::query()->updateOrCreate(
                    ['conversation_id' => $group->id, 'user_id' => $adminId],
                    ['role' => 'ADMIN', 'is_active' => true],
                );
            }

            // Ensure all currently active & VERIFIED technicians are active MEMBER participants
            $eligibleTechIds = User::query()
                ->where('role', UserRole::TECHNICIAN->value)
                ->where('is_active', true)
                ->whereHas('technicianProfile', function ($q) {
                    $q->where('verification_status', VerificationStatus::VERIFIED->value);
                })
                ->pluck('id')
                ->all();

            foreach ($eligibleTechIds as $techId) {
                $existing = ConversationParticipant::query()
                    ->where('conversation_id', $group->id)
                    ->where('user_id', $techId)
                    ->first();

                if (! $existing) {
                    ConversationParticipant::query()->create([
                        'conversation_id' => $group->id,
                        'user_id' => $techId,
                        'role' => 'MEMBER',
                        'is_active' => true,
                        'joined_at' => now(),
                    ]);
                }
            }

            // Automatically deactivate any technician participants who are no longer active & verified
            $keepIds = array_unique(array_merge($admins, $eligibleTechIds));
            ConversationParticipant::query()
                ->where('conversation_id', $group->id)
                ->whereNotIn('user_id', $keepIds)
                ->where('is_active', true)
                ->update(['is_active' => false]);

            return $group;
        });
    }

    /**
     * Find or create a unique 1-to-1 DIRECT conversation between Super Admin and Technician.
     */
    public function getOrCreateDirectConversation(User $admin, User $technician): Conversation
    {
        return DB::transaction(function () use ($admin, $technician) {
            $existing = Conversation::query()
                ->where('type', 'DIRECT')
                ->whereHas('participants', fn ($q) => $q->where('user_id', $admin->id))
                ->whereHas('participants', fn ($q) => $q->where('user_id', $technician->id))
                ->first();

            if ($existing) {
                ConversationParticipant::query()
                    ->where('conversation_id', $existing->id)
                    ->whereIn('user_id', [$admin->id, $technician->id])
                    ->update(['is_active' => true]);

                return $existing;
            }

            $conv = Conversation::query()->create([
                'type' => 'DIRECT',
                'title' => $technician->name,
                'slug' => null,
                'created_by' => $admin->id,
            ]);

            ConversationParticipant::query()->create([
                'conversation_id' => $conv->id,
                'user_id' => $admin->id,
                'role' => 'ADMIN',
                'is_active' => true,
                'joined_at' => now(),
            ]);

            ConversationParticipant::query()->create([
                'conversation_id' => $conv->id,
                'user_id' => $technician->id,
                'role' => 'MEMBER',
                'is_active' => true,
                'joined_at' => now(),
            ]);

            return $conv;
        });
    }

    public function userCanAccessConversation(User $user, Conversation $conversation): bool
    {
        if (! $user->is_active || ! in_array($user->role, [UserRole::SUPER_ADMIN, UserRole::TECHNICIAN], true)) {
            return false;
        }

        if ($conversation->type === 'GROUP') {
            if (! $this->isEligibleForGroup($user)) {
                return false;
            }

            if ($user->role === UserRole::SUPER_ADMIN) {
                return true;
            }

            return ConversationParticipant::query()
                ->where('conversation_id', $conversation->id)
                ->where('user_id', $user->id)
                ->where('is_active', true)
                ->exists();
        }

        // DIRECT conversation: ONLY explicit active participants (never cross-technician!)
        return ConversationParticipant::query()
            ->where('conversation_id', $conversation->id)
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->exists();
    }

    public function unreadCountForConversation(Conversation $conversation, User $user): int
    {
        $participant = ConversationParticipant::query()
            ->where('conversation_id', $conversation->id)
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->first();

        if (! $participant) {
            return 0;
        }

        $q = Message::query()
            ->where('conversation_id', $conversation->id)
            ->where('sender_id', '!=', $user->id);

        if ($participant->last_read_message_id) {
            $q->where('id', '>', $participant->last_read_message_id);
        }

        return $q->count();
    }

    public function unreadSummary(User $user): array
    {
        $direct = 0;
        $group = 0;

        $participants = ConversationParticipant::query()
            ->with('conversation:id,type,slug')
            ->where('user_id', $user->id)
            ->where('is_active', true)
            ->get();

        foreach ($participants as $p) {
            $conv = $p->conversation;
            if (! $conv) {
                continue;
            }
            if ($conv->type === 'GROUP' && ! $this->isEligibleForGroup($user)) {
                continue;
            }
            $cnt = $this->unreadCountForConversation($conv, $user);
            if ($conv->type === 'GROUP') {
                $group += $cnt;
            } else {
                $direct += $cnt;
            }
        }

        return [
            'total_unread' => $direct + $group,
            'direct_unread' => $direct,
            'group_unread' => $group,
        ];
    }

    public function setTyping(Conversation $conversation, User $user): void
    {
        $key = "chat:typing:{$conversation->id}";
        $state = Cache::get($key, []);
        $state[$user->id] = [
            'user_id' => $user->id,
            'name' => $user->name,
            'expires_at' => now()->addSeconds(5)->timestamp,
        ];
        Cache::put($key, $state, now()->addSeconds(10));
    }

    /**
     * Send a private order-lifecycle notification into the 1-to-1 Direct Chat
     * between Super Admin and the owning Technician ONLY (never into Group Chat).
     */
    public function postPrivateOrderMessage(User $sender, int $technicianUserId, string $body): void
    {
        try {
            $admin = $sender->isSuperAdmin()
                ? $sender
                : User::query()->where('role', UserRole::SUPER_ADMIN->value)->where('is_active', true)->orderBy('id')->first();
            $technician = User::query()->find($technicianUserId);

            if (! $admin || ! $technician || $technician->role !== UserRole::TECHNICIAN) {
                return;
            }

            $conv = $this->getOrCreateDirectConversation($admin, $technician);

            // Deduplicate identical event message within 30 seconds OR duplicate lifecycle entity tag (e.g. [[PARTS_REQUEST:12]])
            $exists = Message::query()
                ->where('conversation_id', $conv->id)
                ->where('body', $body)
                ->where('created_at', '>=', now()->subSeconds(30))
                ->exists();
            if ($exists) {
                return;
            }
            if (preg_match('/\[\[(PARTS_REQUEST|QUOTATION|UNBOXING_VIDEO|INVOICE):(\d+)\]\]/', $body, $tm)) {
                $tagNeedle = "[[{$tm[1]}:{$tm[2]}]]";
                if (Message::query()->where('conversation_id', $conv->id)->where('body', 'like', "%{$tagNeedle}%")->exists()) {
                    return;
                }
            }

            Message::query()->create([
                'conversation_id' => $conv->id,
                'sender_id' => $sender->id,
                'body' => $body,
                'message_type' => 'TEXT',
            ]);
            $conv->forceFill(['last_message_at' => now()])->save();
        } catch (\Throwable $e) {
            // Log error safely without breaking the business transaction
            \Illuminate\Support\Facades\Log::warning('Private order chat message failed', [
                'technician_user_id' => $technicianUserId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * @return list<array{user_id: int, name: string}>
     */
    public function getTypingUsers(Conversation $conversation, User $excludeUser): array
    {
        $key = "chat:typing:{$conversation->id}";
        $state = Cache::get($key, []);
        $now = now()->timestamp;
        $active = [];
        $changed = false;

        foreach ($state as $uid => $entry) {
            if (($entry['expires_at'] ?? 0) < $now) {
                unset($state[$uid]);
                $changed = true;
                continue;
            }
            if ((int) $uid !== $excludeUser->id) {
                $active[] = [
                    'user_id' => (int) $entry['user_id'],
                    'name' => (string) $entry['name'],
                ];
            }
        }

        if ($changed) {
            Cache::put($key, $state, now()->addSeconds(10));
        }

        return $active;
    }
}
