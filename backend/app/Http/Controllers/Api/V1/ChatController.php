<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\UserRole;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\ConversationParticipant;
use App\Models\Message;
use App\Models\MessageAttachment;
use App\Models\MessageRead;
use App\Models\User;
use App\Services\AuditLogger;
use App\Services\ChatService;
use App\Services\NotificationService;
use App\Services\PrivateMediaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ChatController extends Controller
{
    public function __construct(
        private readonly ChatService $chatService,
        private readonly PrivateMediaService $mediaService,
    ) {}

    public function status(): JsonResponse
    {
        $driver = (string) config('broadcasting.default', env('BROADCAST_CONNECTION', 'log'));
        $wsConfigured = in_array($driver, ['reverb', 'pusher', 'ably'], true);

        return response()->json([
            'success' => true,
            'message' => 'Chat transport status loaded.',
            'data' => [
                'mode' => $wsConfigured ? 'websocket' : 'polling',
                'websocket_configured' => $wsConfigured,
                'poll_interval_ms' => 4000,
                'badge_poll_interval_ms' => 10000,
            ],
        ]);
    }

    public function unreadSummary(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->chatService->heartbeat($user);

        if ($this->chatService->isEligibleForGroup($user)) {
            $this->chatService->ensureAllTechniciansGroup($user);
        }

        return response()->json([
            'success' => true,
            'message' => 'Unread chat summary loaded.',
            'data' => $this->chatService->unreadSummary($user),
        ]);
    }

    public function conversations(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->chatService->heartbeat($user);

        if ($this->chatService->isEligibleForGroup($user)) {
            $this->chatService->ensureAllTechniciansGroup($user);
        }

        $typeFilter = strtoupper(trim((string) $request->query('type', '')));
        $search = strtolower(trim((string) $request->query('search', '')));

        $query = Conversation::query()
            ->whereHas('participants', fn ($q) => $q->where('user_id', $user->id)->where('is_active', true))
            ->with([
                'participants.user:id,name,email,role,is_active,last_seen_at,profile_photo_path',
                'participants.user.technicianProfile:id,user_id,workshop_name,city,verification_status',
                'latestMessage.sender:id,name,role',
                'latestMessage.attachments:id,message_id,original_name,mime_type',
            ])
            ->orderByDesc('last_message_at')
            ->orderByDesc('updated_at');

        if (in_array($typeFilter, ['DIRECT', 'GROUP'], true)) {
            $query->where('type', $typeFilter);
        }

        $rows = $query->get()
            ->filter(function (Conversation $conv) use ($user) {
                if ($conv->type === 'GROUP') {
                    return $this->chatService->isEligibleForGroup($user);
                }

                return true;
            })
            ->map(function (Conversation $conv) use ($user) {
                $other = null;
                if ($conv->type === 'DIRECT') {
                    $otherP = $conv->participants->first(fn ($p) => $p->user_id !== $user->id);
                    $other = $otherP?->user;
                }

                $displayTitle = $conv->type === 'GROUP'
                    ? ($conv->title ?: ChatService::GROUP_TITLE)
                    : ($other?->technicianProfile?->workshop_name
                        ? "{$other->name} • {$other->technicianProfile->workshop_name}"
                        : ($other?->name ?: 'Direct Message'));

                $latest = $conv->latestMessage;
                $preview = null;
                if ($latest) {
                    if ($latest->body) {
                        $preview = mb_strimwidth($latest->body, 0, 90, '...');
                    } elseif ($latest->attachments->count() > 0) {
                        $preview = '📎 '.$latest->attachments->first()->original_name;
                    }
                }

                return [
                    'id' => $conv->id,
                    'type' => $conv->type,
                    'slug' => $conv->slug,
                    'title' => $displayTitle,
                    'other_user' => $other ? [
                        'id' => $other->id,
                        'name' => $other->name,
                        'email' => $other->email,
                        'role' => $other->role->value,
                        'workshop_name' => $other->technicianProfile?->workshop_name,
                        'city' => $other->technicianProfile?->city,
                        'is_online' => $this->chatService->isUserOnline($other),
                        'last_seen_at' => $other->last_seen_at?->toIso8601String(),
                    ] : null,
                    'active_members_count' => $conv->participants->where('is_active', true)->count(),
                    'unread_count' => $this->chatService->unreadCountForConversation($conv, $user),
                    'latest_message' => $latest ? [
                        'id' => $latest->id,
                        'body' => $preview,
                        'sender_id' => $latest->sender_id,
                        'sender_name' => $latest->sender?->name,
                        'created_at' => $latest->created_at?->toIso8601String(),
                    ] : null,
                    'last_message_at' => $conv->last_message_at?->toIso8601String(),
                ];
            });

        if ($search !== '') {
            $rows = $rows->filter(fn (array $item) => str_contains(strtolower($item['title']), $search)
                || str_contains(strtolower((string) ($item['other_user']['email'] ?? '')), $search)
                || str_contains(strtolower((string) ($item['latest_message']['body'] ?? '')), $search));
        }

        return response()->json([
            'success' => true,
            'message' => 'Conversations loaded.',
            'data' => $rows->values(),
        ]);
    }

    /**
     * Super Admin WhatsApp-style list of ALL active & verified technicians for Direct Chat.
     * Includes conversation metadata (last message preview, unread count, last message time)
     * even for technicians who have not exchanged a message yet.
     */
    public function technicians(Request $request): JsonResponse
    {
        $admin = $request->user();
        abort_unless($admin->isSuperAdmin(), 403);

        $search = trim((string) $request->query('search', ''));
        $query = User::query()
            ->where('role', UserRole::TECHNICIAN->value)
            ->where('is_active', true)
            ->whereHas('technicianProfile', fn ($q) => $q->where('verification_status', VerificationStatus::VERIFIED->value))
            ->with('technicianProfile:id,user_id,workshop_name,city,state,verification_status')
            ->orderBy('name');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhereHas('technicianProfile', fn ($pq) => $pq->where('workshop_name', 'like', "%{$search}%"));
            });
        }

        // Load all existing DIRECT conversations with this admin in one query (no N+1!)
        $directConvs = Conversation::query()
            ->where('type', 'DIRECT')
            ->whereHas('participants', fn ($q) => $q->where('user_id', $admin->id)->where('is_active', true))
            ->with([
                'participants:id,conversation_id,user_id,is_active',
                'latestMessage.attachments:id,message_id,original_name',
            ])
            ->get()
            ->keyBy(function (Conversation $conv) use ($admin) {
                $other = $conv->participants->first(fn ($p) => $p->user_id !== $admin->id);

                return $other?->user_id ?? 0;
            });

        $rows = $query->get()->map(function (User $u) use ($directConvs, $admin) {
            /** @var Conversation|null $conv */
            $conv = $directConvs->get($u->id);
            $latest = $conv?->latestMessage;
            $preview = null;
            if ($latest) {
                if ($latest->body) {
                    $cleaned = trim((string) preg_replace('/\[\[(?:PACKING_VIDEO|UNBOXING_VIDEO):\d+\]\]/', '', $latest->body));
                    $preview = $cleaned !== '' ? mb_strimwidth($cleaned, 0, 75, '...') : 'Video attached';
                } elseif ($latest->attachments->count() > 0) {
                    $preview = 'Attachment: '.$latest->attachments->first()->original_name;
                }
            }

            return [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'mobile' => $u->mobile,
                'role' => $u->role->value,
                'has_profile_photo' => ! empty($u->profile_photo_path),
                'workshop_name' => $u->technicianProfile?->workshop_name,
                'city' => $u->technicianProfile?->city,
                'is_online' => $this->chatService->isUserOnline($u),
                'last_seen_at' => $u->last_seen_at?->toIso8601String(),
                'conversation_id' => $conv?->id,
                'unread_count' => $conv ? $this->chatService->unreadCountForConversation($conv, $admin) : 0,
                'latest_message' => $latest ? [
                    'id' => $latest->id,
                    'body' => $preview,
                    'created_at' => $latest->created_at?->toIso8601String(),
                ] : null,
                'last_message_at' => $conv?->last_message_at?->toIso8601String(),
            ];
        })->sortByDesc(fn (array $r) => $r['last_message_at'] ?? '')->values();

        return response()->json([
            'success' => true,
            'message' => 'Approved technicians retrieved.',
            'data' => $rows,
        ]);
    }

    /**
     * Initiate or retrieve a Direct Chat (strictly Super Admin <-> Technician).
     * Backend always derives sender from authenticated user.
     */
    public function openDirect(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->chatService->heartbeat($user);

        if ($user->isSuperAdmin()) {
            $v = $request->validate([
                'technician_user_id' => ['required', 'integer', 'exists:users,id'],
            ]);

            $technician = User::query()
                ->where('role', UserRole::TECHNICIAN->value)
                ->where('is_active', true)
                ->with('technicianProfile')
                ->find($v['technician_user_id']);

            if (! $technician || $technician->technicianProfile?->verification_status !== VerificationStatus::VERIFIED) {
                return response()->json([
                    'success' => false,
                    'message' => 'Direct Chat can only be initiated with an active, verified Technician.',
                ], 422);
            }

            $conv = $this->chatService->getOrCreateDirectConversation($user, $technician);
        } else {
            // Technician ALWAYS connects to an active Super Admin (ignores any supplied target user_id!)
            $admin = User::query()
                ->where('role', UserRole::SUPER_ADMIN->value)
                ->where('is_active', true)
                ->orderBy('id')
                ->first();

            if (! $admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'No active Super Admin is currently available for chat.',
                ], 503);
            }

            $conv = $this->chatService->getOrCreateDirectConversation($admin, $user);
        }

        return response()->json([
            'success' => true,
            'message' => 'Direct conversation ready.',
            'data' => [
                'id' => $conv->id,
                'type' => $conv->type,
                'title' => $conv->title,
            ],
        ]);
    }

    /**
     * Return All Technicians group details, members, and pinned Admin announcements.
     */
    public function group(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->chatService->heartbeat($user);

        if (! $this->chatService->isEligibleForGroup($user)) {
            return response()->json([
                'success' => false,
                'message' => 'Only active and approved Technicians and Super Admins can access the All Technicians group chat.',
            ], 403);
        }

        $group = $this->chatService->ensureAllTechniciansGroup($user);

        if (! $this->chatService->userCanAccessConversation($user, $group)) {
            return response()->json([
                'success' => false,
                'message' => 'You are currently removed from the All Technicians group chat.',
            ], 403);
        }

        $members = ConversationParticipant::query()
            ->with(['user:id,name,email,role,is_active,last_seen_at', 'user.technicianProfile:id,user_id,workshop_name,city,verification_status'])
            ->where('conversation_id', $group->id)
            ->orderByDesc('is_active')
            ->orderBy('role')
            ->get()
            ->filter(fn (ConversationParticipant $p) => $p->user !== null && ($user->isSuperAdmin() || $p->is_active))
            ->map(fn (ConversationParticipant $p) => [
                'user_id' => $p->user_id,
                'name' => $p->user->name,
                'email' => $user->isSuperAdmin() ? $p->user->email : null,
                'role' => $p->user->role->value,
                'group_role' => $p->role,
                'workshop_name' => $p->user->technicianProfile?->workshop_name,
                'city' => $p->user->technicianProfile?->city,
                'is_active' => $p->is_active,
                'is_online' => $this->chatService->isUserOnline($p->user),
                'last_seen_at' => $p->user->last_seen_at?->toIso8601String(),
            ])->values();

        $pinned = Message::query()
            ->with(['sender:id,name,role', 'attachments:id,message_id,original_name,mime_type,file_size'])
            ->where('conversation_id', $group->id)
            ->where('is_pinned', true)
            ->orderByDesc('pinned_at')
            ->limit(10)
            ->get()
            ->map(fn (Message $m) => $this->formatMessage($m, $user));

        return response()->json([
            'success' => true,
            'message' => 'Group chat details loaded.',
            'data' => [
                'id' => $group->id,
                'type' => $group->type,
                'slug' => $group->slug,
                'title' => $group->title,
                'unread_count' => $this->chatService->unreadCountForConversation($group, $user),
                'active_members_count' => $members->where('is_active', true)->count(),
                'members' => $members,
                'pinned_messages' => $pinned,
            ],
        ]);
    }

    /**
     * Super Admin manages membership inside the All Technicians group.
     */
    public function updateGroupMember(Request $request): JsonResponse
    {
        abort_unless($request->user()->isSuperAdmin(), 403);

        $v = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'action' => ['required', 'string', 'in:ADD,REMOVE'],
        ]);

        $target = User::query()->with('technicianProfile')->findOrFail($v['user_id']);
        if ($target->role !== UserRole::TECHNICIAN) {
            return response()->json(['success' => false, 'message' => 'Only Technician membership can be toggled.'], 422);
        }

        if ($v['action'] === 'ADD' && (! $target->is_active || $target->technicianProfile?->verification_status !== VerificationStatus::VERIFIED)) {
            return response()->json(['success' => false, 'message' => 'Only active and verified Technicians can join All Technicians.'], 422);
        }

        $group = $this->chatService->ensureAllTechniciansGroup($request->user());

        ConversationParticipant::query()->updateOrCreate(
            ['conversation_id' => $group->id, 'user_id' => $target->id],
            [
                'role' => 'MEMBER',
                'is_active' => $v['action'] === 'ADD',
                'joined_at' => now(),
            ],
        );

        AuditLogger::log(
            $v['action'] === 'ADD' ? 'CHAT_GROUP_MEMBER_ADDED' : 'CHAT_GROUP_MEMBER_REMOVED',
            'communication',
            "{$v['action']} technician {$target->name} in All Technicians group.",
            $request->user(),
            Conversation::class,
            $group->id,
            ['target_user_id' => $target->id],
            $request,
        );

        return response()->json([
            'success' => true,
            'message' => $v['action'] === 'ADD' ? "{$target->name} added to group." : "{$target->name} removed from group.",
        ]);
    }

    public function messages(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        $this->chatService->heartbeat($user);

        abort_unless($this->chatService->userCanAccessConversation($user, $conversation), 403);

        $limit = min(max((int) $request->integer('limit', 40), 10), 100);
        $beforeId = $request->integer('before_id');
        $afterId = $request->integer('after_id');
        $search = trim((string) $request->query('search', ''));

        $query = Message::query()
            ->with([
                'sender:id,name,role,last_seen_at',
                'replyTo:id,conversation_id,sender_id,body,message_type',
                'replyTo.sender:id,name',
                'attachments:id,message_id,original_name,mime_type,file_size',
                'reads:id,message_id,user_id,read_at',
            ])
            ->where('conversation_id', $conversation->id);

        if ($search !== '') {
            $query->where('body', 'like', "%{$search}%");
        }
        if ($beforeId > 0) {
            $query->where('id', '<', $beforeId);
        }
        if ($afterId > 0) {
            $query->where('id', '>', $afterId)->orderBy('id');
        } else {
            $query->orderByDesc('id');
        }

        $items = $query->limit($limit)->get();
        if ($afterId <= 0) {
            $items = $items->reverse()->values();
        }

        $hasMore = false;
        if ($items->count() > 0 && $afterId <= 0) {
            $oldestId = $items->first()->id;
            $hasMore = Message::query()
                ->where('conversation_id', $conversation->id)
                ->where('id', '<', $oldestId)
                ->exists();
        }

        $pinned = [];
        if ($conversation->type === 'GROUP') {
            $pinned = Message::query()
                ->with(['sender:id,name,role', 'attachments:id,message_id,original_name,mime_type,file_size'])
                ->where('conversation_id', $conversation->id)
                ->where('is_pinned', true)
                ->orderByDesc('pinned_at')
                ->limit(5)
                ->get()
                ->map(fn (Message $m) => $this->formatMessage($m, $user))
                ->values();
        }

        $formatted = $items->map(fn (Message $m) => $this->formatMessage($m, $user))->values();
        $lastMessageId = $items->count() > 0 ? (int) $items->max('id') : max(0, $afterId);

        return response()->json([
            'success' => true,
            'message' => 'Messages loaded.',
            'data' => [
                'messages' => $formatted,
                'has_more' => $hasMore,
                'last_message_id' => $lastMessageId,
                'server_time' => now()->toIso8601String(),
                'typing_users' => $this->chatService->getTypingUsers($conversation, $user),
                'pinned_messages' => $pinned,
            ],
        ]);
    }

    public function sendMessage(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        $this->chatService->heartbeat($user);

        abort_unless($this->chatService->userCanAccessConversation($user, $conversation), 403);

        $v = $request->validate([
            'body' => ['nullable', 'string', 'max:4000'],
            'reply_to_id' => ['nullable', 'integer'],
            'attachments' => ['nullable', 'array', 'max:5'],
            'attachments.*' => ['file', 'max:25600', 'mimes:jpg,jpeg,png,webp,pdf,doc,docx,xls,xlsx,csv,txt,webm,ogg,mp3,wav,m4a,aac,mp4'],
        ], [
            'attachments.*.mimes' => 'Only images, audio recordings, PDF, Word, Excel, CSV, or TXT attachments are allowed.',
        ]);

        $body = isset($v['body']) ? trim($v['body']) : '';
        $hasFiles = $request->hasFile('attachments');

        if ($body === '' && ! $hasFiles) {
            return response()->json([
                'success' => false,
                'message' => 'Type a message or attach a file before sending.',
            ], 422);
        }

        $replyToId = null;
        if (! empty($v['reply_to_id'])) {
            $replyTarget = Message::query()
                ->where('conversation_id', $conversation->id)
                ->find($v['reply_to_id']);
            if (! $replyTarget) {
                return response()->json([
                    'success' => false,
                    'message' => 'Reply target message does not belong to this conversation.',
                ], 422);
            }
            $replyToId = $replyTarget->id;
        }

        $storedFiles = [];
        if ($hasFiles) {
            try {
                foreach ($request->file('attachments') as $file) {
                    $mime = strtolower((string) $file->getMimeType());
                    $ext = strtolower($file->getClientOriginalExtension());
                    $isAudio = str_starts_with($mime, 'audio/') || in_array($ext, ['webm', 'ogg', 'mp3', 'wav', 'm4a', 'aac'], true);
                    $mode = str_starts_with($mime, 'image/') ? 'image' : ($isAudio ? 'audio' : 'doc');
                    if (in_array($ext, ['doc', 'docx', 'xls', 'xlsx', 'csv', 'txt'], true)) {
                        // Store safely under private disk with UUID name
                        $safePath = $file->store("chat/{$conversation->id}", 'private');
                        $storedFiles[] = [
                            'disk' => 'private',
                            'file_path' => $safePath,
                            'original_name' => $file->getClientOriginalName(),
                            'mime_type' => $mime ?: 'application/octet-stream',
                            'file_size' => (int) $file->getSize(),
                        ];
                    } else {
                        $saved = $this->mediaService->store($file, "chat/{$conversation->id}", $mode);
                        $storedFiles[] = [
                            'disk' => $saved['disk'],
                            'file_path' => $saved['file_path'],
                            'original_name' => $saved['original_name'],
                            'mime_type' => $saved['mime_type'],
                            'file_size' => $saved['file_size'],
                        ];
                    }
                }
            } catch (InvalidArgumentException $e) {
                return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
            }
        }

        $message = DB::transaction(function () use ($conversation, $user, $body, $replyToId, $storedFiles) {
            $msg = Message::query()->create([
                'conversation_id' => $conversation->id,
                'sender_id' => $user->id, // NEVER trust frontend sender_id!
                'reply_to_id' => $replyToId,
                'body' => $body !== '' ? $body : null,
                'message_type' => ($body === '' && count($storedFiles) > 0) ? 'ATTACHMENT' : 'TEXT',
            ]);

            foreach ($storedFiles as $sf) {
                MessageAttachment::query()->create([
                    'message_id' => $msg->id,
                    ...$sf,
                ]);
            }

            $conversation->forceFill(['last_message_at' => now()])->save();

            // Sender automatically has read their own message
            ConversationParticipant::query()
                ->where('conversation_id', $conversation->id)
                ->where('user_id', $user->id)
                ->update([
                    'last_read_message_id' => $msg->id,
                    'last_read_at' => now(),
                ]);

            return $msg->load([
                'sender:id,name,role,last_seen_at',
                'replyTo:id,conversation_id,sender_id,body,message_type',
                'replyTo.sender:id,name',
                'attachments:id,message_id,original_name,mime_type,file_size',
                'reads:id,message_id,user_id,read_at',
            ]);
        });

        // In-app notifications ONLY (avoid spamming real Gmail SMTP on every chat message!)
        $recipients = ConversationParticipant::query()
            ->where('conversation_id', $conversation->id)
            ->where('user_id', '!=', $user->id)
            ->where('is_active', true)
            ->pluck('user_id');

        $snippet = $body !== '' ? mb_strimwidth($body, 0, 80, '...') : 'Sent an attachment';
        foreach ($recipients as $rid) {
            $recUser = User::query()->select(['id', 'role'])->find($rid);
            if (! $recUser) {
                continue;
            }
            $actionUrl = $recUser->role === UserRole::SUPER_ADMIN
                ? ($conversation->type === 'GROUP' ? '/admin/chat/group' : '/admin/chat/direct')
                : ($conversation->type === 'GROUP' ? '/technician/chat/group' : '/technician/chat/direct');
            NotificationService::notifyUser(
                userId: (int) $rid,
                eventType: 'CHAT_MESSAGE',
                title: $conversation->type === 'GROUP' ? 'New Group Message (All Technicians)' : "Message from {$user->name}",
                message: "{$user->name}: {$snippet}",
                severity: 'info',
                actionUrl: $actionUrl,
                sendEmail: false,
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Message sent.',
            'data' => $this->formatMessage($message, $user),
        ], 201);
    }

    public function markRead(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        abort_unless($this->chatService->userCanAccessConversation($user, $conversation), 403);

        $lastMsgId = $request->integer('message_id');
        if ($lastMsgId <= 0) {
            $lastMsgId = (int) Message::query()
                ->where('conversation_id', $conversation->id)
                ->max('id');
        }

        if ($lastMsgId > 0) {
            ConversationParticipant::query()
                ->where('conversation_id', $conversation->id)
                ->where('user_id', $user->id)
                ->update([
                    'last_read_message_id' => $lastMsgId,
                    'last_read_at' => now(),
                ]);

            $unreadIds = Message::query()
                ->where('conversation_id', $conversation->id)
                ->where('sender_id', '!=', $user->id)
                ->where('id', '<=', $lastMsgId)
                ->orderByDesc('id')
                ->limit(40)
                ->pluck('id');

            foreach ($unreadIds as $mid) {
                MessageRead::query()->firstOrCreate(
                    ['message_id' => $mid, 'user_id' => $user->id],
                    ['read_at' => now()],
                );
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Conversation marked as read.',
            'data' => $this->chatService->unreadSummary($user),
        ]);
    }

    public function typing(Request $request, Conversation $conversation): JsonResponse
    {
        $user = $request->user();
        abort_unless($this->chatService->userCanAccessConversation($user, $conversation), 403);

        $this->chatService->setTyping($conversation, $user);

        return response()->json(['success' => true]);
    }

    public function togglePin(Request $request, Message $message): JsonResponse
    {
        $user = $request->user();
        abort_unless($user->isSuperAdmin(), 403);

        $conv = $message->conversation;
        if (! $conv || $conv->type !== 'GROUP') {
            return response()->json([
                'success' => false,
                'message' => 'Announcements can only be pinned inside Group Chat.',
            ], 422);
        }

        $nextPin = ! $message->is_pinned;
        $message->forceFill([
            'is_pinned' => $nextPin,
            'pinned_by' => $nextPin ? $user->id : null,
            'pinned_at' => $nextPin ? now() : null,
        ])->save();

        AuditLogger::log(
            $nextPin ? 'CHAT_MESSAGE_PINNED' : 'CHAT_MESSAGE_UNPINNED',
            'communication',
            ($nextPin ? 'Pinned' : 'Unpinned')." announcement message #{$message->id} in All Technicians.",
            $user,
            Message::class,
            $message->id,
            null,
            $request,
        );

        return response()->json([
            'success' => true,
            'message' => $nextPin ? 'Announcement pinned.' : 'Announcement unpinned.',
            'data' => ['id' => $message->id, 'is_pinned' => $nextPin],
        ]);
    }

    public function streamAttachment(Request $request, MessageAttachment $attachment): StreamedResponse
    {
        $user = $request->user();
        $message = $attachment->message;
        abort_unless($message && $message->conversation, 404);
        abort_unless($this->chatService->userCanAccessConversation($user, $message->conversation), 403);

        return $this->mediaService->stream(
            $attachment->file_path,
            $attachment->original_name,
            $attachment->mime_type,
            $request->boolean('download'),
        );
    }

    private function formatMessage(Message $m, User $viewer): array
    {
        $readByOthers = $m->relationLoaded('reads')
            ? $m->reads->where('user_id', '!=', $viewer->id)->count()
            : 0;

        return [
            'id' => $m->id,
            'conversation_id' => $m->conversation_id,
            'sender_id' => $m->sender_id,
            'sender_name' => $m->sender?->name ?? 'Unknown',
            'sender_role' => $m->sender?->role?->value ?? 'TECHNICIAN',
            'is_mine' => $m->sender_id === $viewer->id,
            'body' => $m->body,
            'message_type' => $m->message_type,
            'is_pinned' => (bool) $m->is_pinned,
            'pinned_at' => $m->pinned_at?->toIso8601String(),
            'reply_to' => $m->replyTo ? [
                'id' => $m->replyTo->id,
                'sender_name' => $m->replyTo->sender?->name ?? 'User',
                'body' => $m->replyTo->body ? mb_strimwidth($m->replyTo->body, 0, 80, '...') : 'Attachment',
            ] : null,
            'attachments' => $m->attachments->map(fn (MessageAttachment $a) => [
                'id' => $a->id,
                'original_name' => $a->original_name,
                'mime_type' => $a->mime_type,
                'file_size' => $a->file_size,
                'is_image' => str_starts_with(strtolower($a->mime_type), 'image/'),
                'is_audio' => str_starts_with(strtolower($a->mime_type), 'audio/')
                    || (bool) preg_match('/\.(webm|ogg|mp3|wav|m4a|aac)$/i', $a->original_name),
            ])->values(),
            'read_by_others_count' => $readByOthers,
            'created_at' => $m->created_at?->toIso8601String(),
        ];
    }
}
