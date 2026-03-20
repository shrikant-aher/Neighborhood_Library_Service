-- Neighborhood Library Database Schema
-- PostgreSQL

-- Enable UUID extension (optional, using SERIAL instead)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Books Table
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
    id              SERIAL PRIMARY KEY,
    title           VARCHAR(500) NOT NULL,
    author          VARCHAR(255) NOT NULL,
    isbn            VARCHAR(13)  UNIQUE,
    genre           VARCHAR(100),
    published_year  INTEGER CHECK (published_year >= 1000 AND published_year <= EXTRACT(YEAR FROM NOW())),
    description     TEXT,
    total_copies    INTEGER NOT NULL DEFAULT 1 CHECK (total_copies >= 0),
    available_copies INTEGER NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_books_copies_consistency CHECK (available_copies <= total_copies)
);

CREATE INDEX IF NOT EXISTS idx_books_title  ON books (title);
CREATE INDEX IF NOT EXISTS idx_books_author ON books (author);
CREATE INDEX IF NOT EXISTS idx_books_genre  ON books (genre);

-- ============================================================
-- Members Table
-- ============================================================
CREATE TABLE IF NOT EXISTS members (
    id               SERIAL PRIMARY KEY,
    name             VARCHAR(255) NOT NULL,
    email            VARCHAR(255) NOT NULL UNIQUE,
    phone            VARCHAR(20),
    address          TEXT,
    membership_date  DATE         NOT NULL DEFAULT CURRENT_DATE,
    is_active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_members_email     ON members (email);
CREATE INDEX IF NOT EXISTS idx_members_name      ON members (name);
CREATE INDEX IF NOT EXISTS idx_members_is_active ON members (is_active);

-- ============================================================
-- Loans Table
-- ============================================================
CREATE TABLE IF NOT EXISTS loans (
    id          SERIAL PRIMARY KEY,
    book_id     INTEGER     NOT NULL REFERENCES books(id)   ON DELETE RESTRICT,
    member_id   INTEGER     NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    borrowed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date    TIMESTAMPTZ NOT NULL,
    returned_at TIMESTAMPTZ,
    fine_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status      VARCHAR(20) NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'returned', 'overdue')),
    CONSTRAINT ck_loans_returned_after_borrowed
        CHECK (returned_at IS NULL OR returned_at >= borrowed_at)
);

CREATE INDEX IF NOT EXISTS idx_loans_book_id   ON loans (book_id);
CREATE INDEX IF NOT EXISTS idx_loans_member_id ON loans (member_id);
CREATE INDEX IF NOT EXISTS idx_loans_status    ON loans (status);
CREATE INDEX IF NOT EXISTS idx_loans_due_date  ON loans (due_date);

-- ============================================================
-- Auto-update updated_at trigger
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_books_updated_at
    BEFORE UPDATE ON books
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_members_updated_at
    BEFORE UPDATE ON members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================================
-- Seed data (optional sample data)
-- ============================================================
INSERT INTO books (title, author, isbn, genre, published_year, total_copies, available_copies)
VALUES
    ('The Great Gatsby',       'F. Scott Fitzgerald', '9780743273565', 'Fiction',     1925, 3, 3),
    ('To Kill a Mockingbird',  'Harper Lee',          '9780061935466', 'Fiction',     1960, 2, 2),
    ('1984',                   'George Orwell',       '9780451524935', 'Dystopian',   1949, 4, 4),
    ('Pride and Prejudice',    'Jane Austen',         '9780141439518', 'Romance',     1813, 2, 2),
    ('The Hobbit',             'J.R.R. Tolkien',      '9780547928227', 'Fantasy',     1937, 3, 3)
ON CONFLICT DO NOTHING;

INSERT INTO members (name, email, phone, address)
VALUES
    ('Alice Johnson',  'alice@example.com',  '555-0101', '123 Maple St'),
    ('Bob Smith',      'bob@example.com',    '555-0102', '456 Oak Ave'),
    ('Carol Williams', 'carol@example.com',  '555-0103', '789 Pine Rd')
ON CONFLICT DO NOTHING;
