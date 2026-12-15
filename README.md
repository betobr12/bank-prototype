# Bank Prototype (`simple-bank`)

A prototype banking REST API built with **Laravel 7** and **PostgreSQL**, using **Laravel Passport** for OAuth2 API authentication and **Docker Compose** for local development.

> [!CAUTION]
> **NEVER CHANGE THE DATABASE.**
> Existing database migrations, table schemas, columns, foreign keys, and seed data must **not** be modified. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full policy and schema reference.

---

## Tech Stack

- **PHP:** `^7.2.5` (Docker container uses `ambientum/php:7.4-nginx`)
- **Framework:** Laravel `^7.0`
- **Frontend:** React 17 + Sass (compiled via Laravel Mix) — *PortBank Web Manager* UI
- **Authentication:** Laravel Passport `~9.0` (`auth:api` guard)
- **Database:** PostgreSQL 12 (`postgres:12-alpine`, database `simple_bank`)
- **Containerization:** Docker & Docker Compose

---

## Getting Started

### 1. Start Docker containers

```bash
docker compose up -d --build
```

Services exposed by `docker-compose.yml`:
- **Web (Nginx + PHP 7.4):** `http://localhost:8753` (container: `simple-bank`)
- **PostgreSQL 12:** `localhost:5432` (container: `simple-bank-postgres`, db: `simple_bank`, user/pass: `root` / `root`)

### 2. Configure Laravel inside the container

Enter the application container:

```bash
docker exec -it simple-bank bash
```

Inside the container bash, run:

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan passport:install
composer dump-autoload
php artisan config:cache
php artisan cache:clear
```

> **Note:** Check `.env` to ensure `DB_HOST=simple-bank-postgres`, `DB_DATABASE=simple_bank`, `DB_USERNAME=root`, and `DB_PASSWORD=root` match `docker-compose.yml`.

### 3. Build the React Web Frontend (PortBank Web Manager)

Install Node dependencies and compile the React + Sass bundle via Laravel Mix:

```bash
npm install
npm run dev
# or for production:
npm run prod
```

Once built, access the web application at `http://localhost:8753`.

### 4. Run Unit Tests (No Database Modification)

Unit tests in `tests/Unit/` mock repositories and `Auth` with Mockery so they **never touch or alter the real database**. Never run `migrate:refresh`, `migrate:fresh`, or `migrate:reset`.

```bash
./vendor/bin/phpunit --testsuite Unit
```

---

## Project Structure

The codebase follows a **Controller → Service → Repository** modular architecture:

- `routes/api.php` — API route definitions (public `/login` and Passport-protected routes)
- `app/Http/Controllers/` — Thin HTTP controllers delegating to module services
- `app/Modules/` — Domain modules (`Account`, `Card`, `CardTransaction`, `Company`, `Login`, `Person`, `Transaction`, `User`), each organized into `Services/` and `Repositories/` with interfaces bound in `app/Providers/AppServiceProvider.php`
- `app/Libraries/` — Utility classes (`Document`, `GenerateAccount`, `GenerateCard`, `Phone`)
- `database/migrations/` & `database/seeds/` — Fixed database schema and initial seed data (**do not modify**)

---

## API Endpoints

All endpoints are prefixed with `/api` (via Laravel's `RouteServiceProvider`).

### Public
- `POST /api/login` — Authenticate with `cpf` and `password`, returns a Passport access token

### Protected (`auth:api` Bearer token required)
- `POST /api/logout` — Revoke current user session/token
- `POST /api/account/` — Create a new bank account (own CPF for regular users; any user for `level_access_id = 1`)
- `GET /api/account/{id}` — Retrieve account details, balance, and transactions (own account for regular users; any account for `level_access_id = 1`)
- `POST /api/card/new_card` — Issue a card for the authenticated user's account
- `POST /api/card/card_transaction/` — Create a card transaction
- `POST /api/transaction/deposit` — Deposit funds
- `POST /api/transaction/cell_recharge` — Cell phone recharge
- `POST /api/transaction/bill_payment` — Bill payment
- `POST /api/transaction/transfer` — Transfer funds
- `POST /api/transaction/card_pay` — Card payment

### Admin / Manager (`auth:api` + `level.access:1`)
- `GET /api/transaction/all` — View all transactions and account balances across the system
- `GET /api/users/` — List users
- `POST /api/users/register` — Register a new user

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — **Database immutability policy**, full database schema, seeded reference IDs, and module architecture details.
