# Architecture & Database Policy

## CRITICAL RULE: NEVER CHANGE THE DATABASE

> [!CAUTION]
> **DO NOT CHANGE THE DATABASE.**
> Under no circumstances should the database schema, migrations, or seeders be altered.

Specifically:
1. **Do NOT modify or delete** any existing migration files in `database/migrations/`.
2. **Do NOT add** new migrations that alter existing tables, columns, data types, nullability, or foreign key constraints.
3. **Do NOT modify** `database/seeds/TypesTableSeeder.php`, `database/seeds/TypeTransactionsTableSeeder.php`, `database/seeds/UsersTableSeeder.php`, or `database/seeds/DatabaseSeeder.php`.
4. **Do NOT change** database connection settings or table/column names in `simple_bank`.
5. **Preserve seeded reference IDs**: Application services hardcode IDs from `types` and `type_transactions` (for example, `type_id = 1` / `2` and `type_transaction_id = 2` for deposits). Changing seed order or IDs will break business logic.

All new features, bug fixes, and refactors **must** be implemented in the application layer (`app/Http/Controllers`, `app/Modules`, `app/Libraries`) while keeping the existing PostgreSQL schema intact.

---

## Architecture Overview

The application is a **Laravel 7** REST API using **Laravel Passport** (`auth:api`) and a **Controller → Service → Repository** pattern.

### Layers

1. **Routes (`routes/api.php`)**
   - Public route: `POST /api/login`
   - Authenticated group (`middleware => 'auth:api'`): `/account`, `/card`, `/card/card_transaction`, `/transaction`, `/users`, `/logout`.
2. **Controllers (`app/Http/Controllers/`)**
   - Receive `Request` objects and delegate directly to a domain Service's `handler(...)` method.
3. **Modules (`app/Modules/<Domain>/`)**
   - **Services (`Services/` & `Services/Contracts/`)**: Contain validation, authorization checks (`auth()->user()`), balance calculations, and business rules.
   - **Repositories (`Repositories/` & `Repositories/Contracts/`)**: Encapsulate Eloquent queries. Interfaces are bound to concrete implementations in `app/Providers/AppServiceProvider.php`.
4. **Models (`app/*.php`)**
   - Eloquent models: `User`, `Account`, `Person`, `Company`, `Type`, `Transaction`, `TypeTransaction`, `Card`, `CardTransaction`.
5. **Libraries (`app/Libraries/`)**
   - `Document`: CPF/CNPJ formatting and validation.
   - `GenerateAccount`: Account number and check-digit generation.
   - `GenerateCard`: Card number generation.
   - `Phone`: Phone helper utilities.
6. **React Web Frontend (`resources/js/`, `resources/sass/`, `resources/views/welcome.blade.php`)**
   - Styled as **PortBank Web Manager** (`#CC092F` crimson & `#8A0538` magenta theme).
   - `resources/js/services/api.js`: Axios HTTP client with Passport Bearer token interceptor.
   - `resources/js/components/`: `LoginView`, `RegisterUserView`, `DashboardLayout`, `OverviewPanel`, `AccountPanel`, `TransactionsPanel`, `CardsPanel`, `UsersPanel`, and `PortBankLogo`.
   - `routes/web.php` serves the SPA entry view (`welcome.blade.php`).
7. **Unit Tests (`tests/Unit/`)**
   - `DocumentTest`, `LibrariesTest`, `DepositTransactionServiceTest`, `TransferTransactionServiceTest`, `CardServiceTest`.
   - All service tests mock repository interfaces and `Auth` using `Mockery` — **never** using `RefreshDatabase`, `DatabaseMigrations`, or running `migrate:refresh` / `migrate:fresh`.

---

## Database Schema Reference (Read-Only)

Database engine: **PostgreSQL 12** (`simple_bank`).

### `users`
- `id` (bigIncrements / PK)
- `name` (string)
- `phone` (string, nullable)
- `cpf` (string, unique)
- `level_access_id` (unsignedBigInteger, default `2`: `1` = Admin/Manager, `2` = Regular User; user `id = 1` updated to `1` via `UserLevelAccessSeeder`)
- `email` (string, unique)
- `email_verified_at` (timestamp, nullable)
- `password` (string)
- `remember_token` (string, nullable)
- `created_at`, `updated_at` (timestamps)

### `types`
- `id` (bigIncrements / PK)
- `description` (string, nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

Seeded values (`TypesTableSeeder`):
- `1`: `Company`
- `2`: `Person`

### `accounts`
- `id` (bigIncrements / PK)
- `user_id` (unsignedBigInteger, FK -> `users.id`, `onDelete('set null')`, nullable)
- `cpf_cnpj` (string(14), nullable)
- `agency` (string, nullable)
- `type_id` (unsignedBigInteger, FK -> `types.id`, `onDelete('set null')`, nullable)
- `number_account` (string, nullable)
- `digit` (string(5), nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

### `people`
- `id` (bigIncrements / PK)
- `account_id` (unsignedBigInteger, FK -> `accounts.id`, `onDelete('set null')`, nullable)
- `user_id` (unsignedBigInteger, FK -> `users.id`, `onDelete('set null')`, nullable)
- `name` (string(255), nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

### `companies`
- `id` (bigIncrements / PK)
- `account_id` (unsignedBigInteger, FK -> `accounts.id`, `onDelete('set null')`, nullable)
- `user_id` (unsignedBigInteger, FK -> `users.id`, `onDelete('set null')`, nullable)
- `social_reason` (string(255), nullable)
- `fantasy_name` (string(255), nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

### `type_transactions`
- `id` (bigIncrements / PK)
- `description` (text, nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

Seeded values (`TypeTransactionsTableSeeder`):
- `1`: `Pagamento de Conta`
- `2`: `Depósito`
- `3`: `Transferência`
- `4`: `Compra (Crédito)`
- `5`: `Recarga de Celular`

### `transactions`
- `id` (bigIncrements / PK)
- `account_id` (unsignedBigInteger, FK -> `accounts.id`, `onDelete('set null')`, nullable)
- `user_id` (unsignedBigInteger, FK -> `users.id`, `onDelete('set null')`, nullable)
- `type_transaction_id` (unsignedBigInteger, FK -> `type_transactions.id`, `onDelete('set null')`, nullable)
- `value` (float, nullable)
- `balance` (float, nullable)
- `document` (string, nullable)
- `number_card` (string, nullable)
- `number_phone` (string, nullable)
- `description` (string, nullable)
- `date` (datetime, nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

### `cards`
- `id` (bigIncrements / PK)
- `user_id` (unsignedBigInteger, FK -> `users.id`, `onDelete('set null')`, nullable)
- `account_id` (unsignedBigInteger, FK -> `accounts.id`, `onDelete('set null')`, nullable)
- `number_card` (string, nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)

### `card_transactions`
- `id` (bigIncrements / PK)
- `account_id` (unsignedBigInteger, FK -> `accounts.id`, `onDelete('set null')`, nullable)
- `user_id` (unsignedBigInteger, FK -> `users.id`, `onDelete('set null')`, nullable)
- `card_id` (unsignedBigInteger, FK -> `cards.id`, `onDelete('set null')`, nullable)
- `value` (float, nullable)
- `balance` (float, nullable)
- `store` (string, nullable)
- `date` (datetime, nullable)
- `created_at`, `updated_at` (timestamps)
- `deleted_at` (datetime, nullable)
