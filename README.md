# Neighborhood Library Service

A full-stack web application for managing a neighborhood library's books, members, and borrowing operations.

## Overview

The Neighborhood Library Service provides a complete solution for small community libraries to:

- Catalog books with metadata (title, author, ISBN, genre, copies)
- Register and manage library members
- Track book loans, due dates, and returns
- Automatically calculate overdue fines
- View overdue loans at a glance

---

## Tech Stack

| Layer          | Technology                              |
|----------------|-----------------------------------------|
| Backend API    | Python 3.12, FastAPI 0.115, Uvicorn     |
| Database       | PostgreSQL 16                           |
| ORM            | SQLAlchemy 2.0                          |
| Validation     | Pydantic v2, pydantic-settings          |
| Frontend       | Next.js 14 (App Router), TypeScript     |
| Styling        | Tailwind CSS 3                          |
| HTTP Client    | Axios                                   |
| Notifications  | react-hot-toast                         |
| Icons          | lucide-react                            |
| Containerized  | Docker + Docker Compose                 |
| Schema (gRPC)  | Protocol Buffers 3 (proto file included)|

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                               │
│              http://localhost:3000                            │
└─────────────────────┬───────────────────────────────────────┘
                       │  HTTP/REST
                       ▼
┌─────────────────────────────────────────────────────────────┐
│               Next.js 14 Frontend                            │
│  ┌──────────┐  ┌─────────┐  ┌────────┐  ┌───────────────┐  │
│  │ /books   │  │/members │  │/loans  │  │  Components   │  │
│  └──────────┘  └─────────┘  └────────┘  └───────────────┘  │
│                  src/lib/api.ts (Axios)                       │
└─────────────────────┬───────────────────────────────────────┘
                       │  HTTP/REST  (port 8000)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                  FastAPI Backend                              │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │ /books       │  │ /members    │  │ /loans           │   │
│  │ router       │  │ router      │  │ router           │   │
│  └──────────────┘  └─────────────┘  └──────────────────┘   │
│                  SQLAlchemy ORM                               │
└─────────────────────┬───────────────────────────────────────┘
                       │  TCP  (port 5432)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│               PostgreSQL 16 Database                         │
│  ┌──────────┐  ┌─────────┐  ┌──────────────────────────┐   │
│  │  books   │  │ members │  │         loans            │   │
│  └──────────┘  └─────────┘  └──────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
assignment/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI app, CORS, lifespan
│   │   ├── config.py        # Settings via pydantic-settings
│   │   ├── database.py      # SQLAlchemy engine + session
│   │   ├── models.py        # ORM models: Book, Member, Loan
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   └── routers/
│   │       ├── __init__.py
│   │       ├── books.py     # CRUD endpoints for books
│   │       ├── members.py   # CRUD endpoints for members
│   │       └── loans.py     # Borrow/return/list loan endpoints
│   ├── proto/
│   │   └── library.proto    # gRPC service definition
│   ├── migrations/
│   │   └── init.sql         # DDL + seed data
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx         # Dashboard home
│   │   │   ├── globals.css
│   │   │   ├── books/page.tsx
│   │   │   ├── members/page.tsx
│   │   │   └── loans/page.tsx
│   │   ├── components/
│   │   │   ├── Navbar.tsx
│   │   │   ├── BookForm.tsx
│   │   │   ├── MemberForm.tsx
│   │   │   ├── LoanForm.tsx
│   │   │   └── Modal.tsx
│   │   ├── lib/
│   │   │   └── api.ts           # Axios API client
│   │   └── types/
│   │       └── index.ts         # TypeScript interfaces
│   ├── package.json
│   ├── next.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── postcss.config.mjs
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) >= 24.x
- [Docker Compose](https://docs.docker.com/compose/) >= 2.x

For manual (non-Docker) setup:
- Python 3.12+
- Node.js 20+
- PostgreSQL 16+

---

## Quick Start with Docker

### 1. Clone / enter the project directory

```bash
cd /Users/shrikant.aher/assignment
```

### 2. Create your environment file

```bash
cp .env.example .env
```

Edit `.env` if you want custom credentials. The defaults work out of the box.

### 3. Build and start all services

```bash
docker compose up --build
```

This will:
- Start PostgreSQL and run `init.sql` (schema + seed data)
- Build and start the FastAPI backend (with hot-reload)
- Build and start the Next.js frontend

### 4. Access the application

| Service          | URL                              |
|------------------|----------------------------------|
| Frontend UI      | http://localhost:3000            |
| Backend API      | http://localhost:8000            |
| API Docs (Swagger)| http://localhost:8000/docs      |
| API Docs (ReDoc) | http://localhost:8000/redoc      |
| Health Check     | http://localhost:8000/health     |

### 5. Stop the application

```bash
docker compose down
```

To also remove the database volume:

```bash
docker compose down -v
```

---

## Manual Setup (Without Docker)

### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate      # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env: set DATABASE_URL to point to your local PostgreSQL

# Create the database
createdb library_db
psql library_db < migrations/init.sql

# Start the server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start development server
npm run dev
```

---

## API Endpoints Reference

### Health

| Method | Endpoint  | Description        |
|--------|-----------|--------------------|
| GET    | /health   | Service health check |

### Books

| Method | Endpoint         | Description                            |
|--------|------------------|----------------------------------------|
| POST   | /books/          | Create a new book                      |
| GET    | /books/          | List books (search, genre, available_only filters) |
| GET    | /books/{id}      | Get a single book by ID                |
| PATCH  | /books/{id}      | Update book fields                     |
| DELETE | /books/{id}      | Delete book (blocked if active loans)  |

**Query parameters for GET /books/:**
- `skip` (int, default 0) — pagination offset
- `limit` (int, default 20, max 100) — page size
- `search` (string) — search by title or author
- `genre` (string) — filter by genre
- `available_only` (bool, default false) — only show books with available copies

### Members

| Method | Endpoint           | Description                             |
|--------|--------------------|-----------------------------------------|
| POST   | /members/          | Register a new member                   |
| GET    | /members/          | List members (search, active_only filters) |
| GET    | /members/{id}      | Get a single member by ID               |
| PATCH  | /members/{id}      | Update member fields                    |
| DELETE | /members/{id}      | Deactivate member (soft delete)         |

**Query parameters for GET /members/:**
- `skip`, `limit` — pagination
- `search` — search by name or email
- `active_only` (bool, default true) — only active members

### Loans

| Method | Endpoint                    | Description                             |
|--------|-----------------------------|-----------------------------------------|
| POST   | /loans/borrow               | Create a new loan (borrow a book)       |
| POST   | /loans/{id}/return          | Return a borrowed book, calculate fine  |
| GET    | /loans/                     | List all loans (status filter)          |
| GET    | /loans/{id}                 | Get a single loan by ID                 |
| GET    | /loans/member/{member_id}   | Get all loans for a specific member     |
| GET    | /loans/book/{book_id}       | Get loan history for a specific book    |
| GET    | /loans/overdue              | Get all currently overdue loans         |

**Query parameters for GET /loans/:**
- `skip`, `limit` — pagination
- `status` — filter by `active`, `returned`, or `overdue`

---

## Proto File

The file `backend/proto/library.proto` defines the complete gRPC service contract for the library, mirroring the REST API. It includes:

- **Message types**: `Book`, `Member`, `Loan` with full field definitions
- **Request/response messages** for all CRUD operations
- **`LibraryService`** with 17 RPC methods covering books, members, and loans

To compile the proto file (Python):

```bash
cd backend
python -m grpc_tools.protoc \
  -I./proto \
  --python_out=./app/grpc \
  --grpc_python_out=./app/grpc \
  proto/library.proto
```

---

## Environment Variables

### Root `.env` / Docker Compose

| Variable             | Default                        | Description                    |
|----------------------|--------------------------------|--------------------------------|
| `POSTGRES_USER`      | `library_user`                 | PostgreSQL username            |
| `POSTGRES_PASSWORD`  | `library_pass`                 | PostgreSQL password            |
| `POSTGRES_DB`        | `library_db`                   | PostgreSQL database name       |
| `DATABASE_URL`       | (constructed from above)       | Full SQLAlchemy connection URL |
| `FINE_PER_DAY`       | `0.50`                         | Fine amount per overdue day ($)|
| `LOAN_PERIOD_DAYS`   | `14`                           | Default loan period in days    |
| `NEXT_PUBLIC_API_URL`| `http://localhost:8000`        | Backend URL for the frontend   |

---

## Sample API Calls (curl)

### Add a book

```bash
curl -X POST http://localhost:8000/books/ \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Pragmatic Programmer",
    "author": "David Thomas",
    "isbn": "9780135957059",
    "genre": "Technology",
    "published_year": 2019,
    "total_copies": 2
  }'
```

### List available books

```bash
curl "http://localhost:8000/books/?available_only=true&limit=10"
```

### Register a member

```bash
curl -X POST http://localhost:8000/members/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "555-9999"
  }'
```

### Borrow a book

```bash
curl -X POST http://localhost:8000/loans/borrow \
  -H "Content-Type: application/json" \
  -d '{
    "book_id": 1,
    "member_id": 1,
    "loan_period_days": 14
  }'
```

### Return a book

```bash
curl -X POST http://localhost:8000/loans/1/return
```

### Get overdue loans

```bash
curl http://localhost:8000/loans/overdue
```

### Search books by title

```bash
curl "http://localhost:8000/books/?search=gatsby"
```

---

## Database Schema

### books
| Column           | Type          | Notes                              |
|------------------|---------------|------------------------------------|
| id               | SERIAL PK     |                                    |
| title            | VARCHAR(500)  | Required                           |
| author           | VARCHAR(255)  | Required                           |
| isbn             | VARCHAR(13)   | Unique, optional                   |
| genre            | VARCHAR(100)  | Optional                           |
| published_year   | INTEGER       | Optional, 1000–current year        |
| description      | TEXT          | Optional                           |
| total_copies     | INTEGER       | Default 1                          |
| available_copies | INTEGER       | Decrements on borrow               |
| created_at       | TIMESTAMPTZ   | Auto-set                           |
| updated_at       | TIMESTAMPTZ   | Auto-updated via trigger           |

### members
| Column          | Type          | Notes                               |
|-----------------|---------------|-------------------------------------|
| id              | SERIAL PK     |                                     |
| name            | VARCHAR(255)  | Required                            |
| email           | VARCHAR(255)  | Unique, required                    |
| phone           | VARCHAR(20)   | Optional                            |
| address         | TEXT          | Optional                            |
| membership_date | DATE          | Default today                       |
| is_active       | BOOLEAN       | Default true; soft-delete sets false|
| created_at      | TIMESTAMPTZ   | Auto-set                            |
| updated_at      | TIMESTAMPTZ   | Auto-updated via trigger            |

### loans
| Column      | Type           | Notes                                   |
|-------------|----------------|-----------------------------------------|
| id          | SERIAL PK      |                                         |
| book_id     | INTEGER FK     | References books(id)                    |
| member_id   | INTEGER FK     | References members(id)                  |
| borrowed_at | TIMESTAMPTZ    | Auto-set to now                         |
| due_date    | TIMESTAMPTZ    | borrowed_at + loan_period_days          |
| returned_at | TIMESTAMPTZ    | Null until returned                     |
| fine_amount | NUMERIC(10,2)  | Calculated on return if overdue         |
| status      | VARCHAR(20)    | `active`, `returned`, or `overdue`      |

---

## Business Rules

- A member must be **active** to borrow books.
- A member cannot borrow the **same book twice** simultaneously.
- Borrowing is blocked if **no copies are available**.
- Deleting a book is blocked if it has **active or overdue loans**.
- Overdue status is synced automatically on each list/query.
- Fine = `(days overdue) × FINE_PER_DAY` (default $0.50/day).
- Returning a book increments `available_copies` on the book.

---

## Development Notes

- The backend runs with `--reload` in Docker, so file changes in `./backend` are reflected immediately.
- The frontend Dockerfile uses a multi-stage build; for development you may prefer `npm run dev` locally.
- The `init.sql` seed inserts 5 sample books and 3 sample members using `ON CONFLICT DO NOTHING`, so it is safe to re-run.
- The `loans` router uses `_sync_overdue_loans()` before listing to keep statuses accurate without a background task.
- All timestamps are stored in UTC with timezone awareness.
