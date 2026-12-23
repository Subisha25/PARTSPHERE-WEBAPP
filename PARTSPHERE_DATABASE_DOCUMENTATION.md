# PARTSPHERE — Database Documentation

- **Database Name:** `partsphere`
- **Database Engine:** MySQL `8.4.7` (all 46 tables enforced as `InnoDB`)
- **Charset / Collation:** `utf8mb4` / `utf8mb4_unicode_ci`
- **Configuration File:** `backend/config/database.php` (`'engine' => 'InnoDB'` for `mysql` & `mariadb`)
- **Automated Test Database:** SQLite `:memory:` via `backend/phpunit.xml` (isolated from MySQL)

---

## Migration Files (`backend/database/migrations/`)

| # | Filename | Batch | Tables Created / Modified |
| --- | --- | --- | --- |
| 1 | `0001_01_01_000000_create_users_table.php` | 1 | `users`, `password_reset_tokens`, `sessions` |
| 2 | `0001_01_01_000001_create_cache_table.php` | 1 | `cache`, `cache_locks` |
| 3 | `0001_01_01_000002_create_jobs_table.php` | 1 | `jobs`, `job_batches`, `failed_jobs` |
| 4 | `2026_12_23_100707_create_personal_access_tokens_table.php` | 1 | `personal_access_tokens` (Sanctum) |
| 5 | `2026_12_23_110001_add_partsphere_columns_to_users_table.php` | 1 | Alters `users` (`mobile`, `role`, `is_active`, `mobile_verified_at`, `last_login_at`, `deleted_at`) |
| 6 | `2026_12_23_110002_create_technician_tables.php` | 1 | `technician_profiles`, `technician_documents`, `technician_verifications` |
| 7 | `2026_12_23_110003_create_vendor_tables.php` | 1 | `vendors`, `vendor_documents`, `vendor_visits` |
| 8 | `2026_12_23_110004_create_catalogue_tables.php` | 1 | `vehicle_brands`, `vehicle_models`, `vehicle_variants`, `part_categories`, `parts`, `part_compatibilities` |
| 9 | `2026_12_23_110005_create_inventory_tables.php` | 1 | `warehouse_stock`, `vendor_stock`, `stock_movements` |
| 10 | `2026_12_23_110006_create_request_and_quotation_tables.php` | 1 | `parts_requests`, `parts_request_items`, `quotations`, `quotation_items` |
| 11 | `2026_12_23_110007_create_procurement_tables.php` | 1 | `purchase_orders`, `purchase_order_items`, `vendor_payments` |
| 12 | `2026_12_23_110008_create_order_payment_invoice_tables.php` | 1 | `orders`, `order_items`, `payments`, `payment_verifications`, `invoices`, `invoice_items` |
| 13 | `2026_12_23_110009_create_fulfilment_and_dispute_tables.php` | 1 | `shipments`, `packing_evidence`, `delivery_evidence`, `disputes` |
| 14 | `2026_12_23_110010_create_system_tables.php` | 1 | `notifications`, `audit_logs`, `settings` |
| 15 | `2026_12_23_120001_create_otp_verifications_table.php` | 1 | `otp_verifications` (**Phase 2**) |

---

## Core Table Summary & Relationships

### Authentication & Phase 2 OTP / Technician Verification
- **`users`**: Authentication records for `SUPER_ADMIN` and `TECHNICIAN` only. Unique `email`, unique nullable `mobile`, indexed `role`, `is_active`, `mobile_verified_at`, `last_login_at`, soft deletes.
- **`otp_verifications`**: Mobile OTP records storing ONLY `otp_hash` and `verification_token_hash` (never plaintext). Indexed on `mobile`, `purpose`, `expires_at`, `verified_at`, and composite `(mobile, purpose, verified_at)`. Tracks `attempts`, `max_attempts`, `resend_available_at`, `consumed_at`, `provider`, `delivery_status`.
- **`technician_profiles`**: One-to-one with `users` (`user_id` unique FK). Stores workshop details, `city`/`district`/`state`/`pincode` (indexed), `verification_status` (indexed), `rejection_reason`, `admin_notes`, `submitted_at`, `verified_at`, `verified_by` (FK → `users`). Soft deletes.
- **`technician_documents`**: Belongs to `technician_profiles`. Stores `document_type` (indexed), `disk` (`private`), UUID `file_path` (hidden from JSON), `original_name`, `mime_type`, `file_size`, `sha256_hash`, `capture_source` (`UPLOAD`/`CAMERA`), `metadata` (JSON), `review_status`, `review_notes`, `reviewed_by` (FK → `users`).
- **`technician_verifications`**: Immutable status transition log linked to `technician_profiles` and `acted_by` (`users`).

### Vendors (No Login Access)
- **`vendors`**: Intentionally has **no** `user_id` or `password` column. Managed solely by Super Admin. Unique `vendor_code`, indexed `shop_name`, `mobile`, `city`, `state`, `gstin`, `status`.
- **`vendor_documents`**, **`vendor_visits`**: Private vendor docs and physical shop visit inspection logs.

### Catalogue & Dual Inventory (Strictly Separated)
- **`vehicle_brands`**, **`vehicle_models`**, **`vehicle_variants`**, **`part_categories`**, **`parts`**, **`part_compatibilities`**: Normalized automotive catalogue and verified fitment mappings.
- **`warehouse_stock`**: `SUPER_ADMIN_WAREHOUSE_STOCK` (unique `part_id`), tracks `quantity_on_hand`, `quantity_reserved`, `reorder_level`, costs.
- **`vendor_stock`**: `VENDOR_AVAILABLE_STOCK` (unique `(vendor_id, part_id)`), never merged into warehouse stock prior to procurement and receipt.
- **`stock_movements`**: Immutable ledger of inflows, reservations, releases, and adjustments.

### Workflow Tables (Provisioned for Phases 4–7)
- **Requests & Quotes:** `parts_requests`, `parts_request_items`, `quotations`, `quotation_items`
- **Procurement:** `purchase_orders`, `purchase_order_items`, `vendor_payments`
- **Orders, Payments & Invoices:** `orders`, `order_items`, `payments` (unique `(payment_method, transaction_reference)`), `payment_verifications`, `invoices` (unique `(order_id, invoice_type)`), `invoice_items`
- **Fulfilment & Disputes:** `shipments`, `packing_evidence`, `delivery_evidence`, `disputes`
- **System:** `notifications`, `audit_logs`, `settings`

---

## How to Migrate & Seed

```powershell
cd "D:\New Pcs\partsphere\backend"
php artisan migrate --seed
php artisan migrate:status
```

> **Important:** Never run `php artisan migrate:fresh` against a database containing real records. `DatabaseSeeder` is idempotent (`updateOrCreate` / `updateOrInsert`) and seeds **only** the Super Admin user, 11 settings, 8 part categories, and 10 vehicle brands.
