<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Part;
use App\Models\PartCategory;
use App\Models\User;
use App\Services\PrivateMediaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class BulkImageUploadTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake(PrivateMediaService::DISK);
    }

    private function makeAdmin(): array
    {
        $u = User::query()->create([
            'name' => 'Bulk Img Admin',
            'email' => 'bulk-img-admin@example.com',
            'mobile' => '9999001122',
            'role' => UserRole::SUPER_ADMIN,
            'is_active' => true,
            'password' => Hash::make('AdminPass@123'),
        ]);

        return [$u, $u->createToken('adm', ['admin:*'])->plainTextToken];
    }

    private function makePart(PartCategory $cat, string $name, ?array $images = null): Part
    {
        return Part::query()->create([
            'part_category_id' => $cat->id,
            'category_name' => $cat->name,
            'name' => $name,
            'condition_type' => 'NEW',
            'unit' => 'Nos',
            'selling_price' => 500,
            'part_source' => 'OUR_STOCK',
            'stock_status' => 'OUT_OF_STOCK',
            'is_active' => true,
            'images' => $images,
        ]);
    }

    private function asToken(string $token): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withHeaders(['Authorization' => "Bearer {$token}"]);
    }

    public function test_bulk_image_upload_matches_exact_names_rejects_invalid_and_preserves_existing(): void
    {
        [, $adminToken] = $this->makeAdmin();
        $tech = User::query()->create([
            'name' => 'Tech',
            'email' => 'bulk-img-tech@example.com',
            'mobile' => '9800001122',
            'role' => UserRole::TECHNICIAN,
            'is_active' => true,
            'password' => Hash::make('TechPass@123'),
        ]);
        $techToken = $tech->createToken('t', ['technician:*'])->plainTextToken;

        // RBAC enforcement
        $this->postJson('/api/v1/admin/sphere-parts/bulk-images/preview', ['filenames' => ['Drain Pump.jpg']])->assertStatus(401);
        $this->asToken($techToken)->postJson('/api/v1/admin/sphere-parts/bulk-images/preview', ['filenames' => ['Drain Pump.jpg']])->assertStatus(403);
        $this->asToken($techToken)->post('/api/v1/admin/sphere-parts/bulk-images/upload', [])->assertStatus(403);

        $cat = PartCategory::query()->create(['name' => 'Washing Machine', 'slug' => 'washing-machine', 'is_active' => true]);

        // Pre-seed Drain Pump with an existing image to confirm preservation (append, never overwrite)
        $existingId = Str::uuid()->toString();
        $drainPump = $this->makePart($cat, 'Drain Pump', [[
            'id' => $existingId,
            'file_path' => 'sphere-parts/existing.jpg',
            'original_name' => 'existing.jpg',
            'mime_type' => 'image/jpeg',
            'file_size' => 123,
            'is_primary' => true,
        ]]);
        $valve = $this->makePart($cat, 'Inlet Water Valve');
        $lock = $this->makePart($cat, 'Door Lock Switch');
        $belt = $this->makePart($cat, 'Drive Belt');
        $rods = $this->makePart($cat, 'Suspension Rod Set');
        $dup1 = $this->makePart($cat, 'Duplicate Bolt');
        $dup2 = $this->makePart($cat, 'duplicate bolt');

        // Preview matching rules (exact case-insensitive trimmed; NO partial match)
        $preview = $this->asToken($adminToken)->postJson('/api/v1/admin/sphere-parts/bulk-images/preview', [
            'filenames' => [
                'drain pump.jpg',
                '  Inlet Water Valve.png',
                'DOOR LOCK SWITCH.webp',
                'Drive Belt.JPG',
                'Suspension Rod Set.png',
                'Drain.jpg',
                'Unknown Part.jpg',
                'Duplicate Bolt.png',
            ],
        ])->assertOk()
            ->assertJsonPath('data.total_selected', 8)
            ->assertJsonPath('data.matched_count', 5)
            ->assertJsonPath('data.unmatched_count', 2)
            ->assertJsonPath('data.ambiguous_count', 1);

        $rows = collect($preview->json('data.rows'))->keyBy('filename');
        $this->assertSame('MATCHED', $rows['drain pump.jpg']['status']);
        $this->assertSame('NOT_MATCHED', $rows['Drain.jpg']['status']);
        $this->assertSame('No matching part found for this image.', $rows['Unknown Part.jpg']['reason']);
        $this->assertSame('AMBIGUOUS', $rows['Duplicate Bolt.png']['status']);

        // Upload valid 5 washing machine images + invalid/unmatched/ambiguous/oversized files
        $uploadRes = $this->asToken($adminToken)->post('/api/v1/admin/sphere-parts/bulk-images/upload', [
            'images' => [
                UploadedFile::fake()->image('drain pump.jpg', 300, 300),
                UploadedFile::fake()->image('  Inlet Water Valve.png', 300, 300),
                UploadedFile::fake()->createWithContent('DOOR LOCK SWITCH.webp', base64_decode('UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=')),
                UploadedFile::fake()->image('Drive Belt.JPG', 300, 300),
                UploadedFile::fake()->image('Suspension Rod Set.png', 300, 300),
                UploadedFile::fake()->image('Unknown Part.jpg', 200, 200),
                UploadedFile::fake()->image('Duplicate Bolt.png', 200, 200),
                UploadedFile::fake()->create('Drain Pump.txt', 10, 'text/plain'),
                UploadedFile::fake()->create('Drive Belt.jpg', 6000, 'image/jpeg'),
            ],
        ])->assertOk()
            ->assertJsonPath('data.total_selected', 9)
            ->assertJsonPath('data.uploaded_count', 5);

        $data = $uploadRes->json('data');
        $this->assertCount(1, $data['unmatched']);
        $this->assertCount(1, $data['ambiguous']);
        $this->assertCount(2, $data['failed']);
        $this->assertStringNotContainsString('file_path', $uploadRes->getContent());

        // Drain Pump kept its existing image AND appended the new one (total = 2)
        $drainFresh = $drainPump->fresh();
        $this->assertCount(2, $drainFresh->images);
        $this->assertSame($existingId, $drainFresh->images[0]['id']);

        // Each other matched part received exactly 1 image; duplicate bolts untouched
        foreach ([$valve, $lock, $belt, $rods] as $p) {
            $fresh = $p->fresh();
            $this->assertCount(1, $fresh->images);
            $imgId = $fresh->images[0]['id'];
            $this->asToken($adminToken)->get("/api/v1/admin/sphere-parts/{$fresh->id}/images/{$imgId}")->assertOk();
        }
        $this->assertEmpty($dup1->fresh()->images);
        $this->assertEmpty($dup2->fresh()->images);
    }
}
