-- =========================
-- DROP TABLE IF EXISTS
-- =========================
DROP TABLE IF EXISTS transaction_details CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

DROP TYPE IF EXISTS user_role_enum CASCADE;
DROP TYPE IF EXISTS product_category_enum CASCADE;
DROP TYPE IF EXISTS product_status_enum CASCADE;
DROP TYPE IF EXISTS payment_method_enum CASCADE;

-- =========================
-- ENUM TYPES
-- =========================
CREATE TYPE user_role_enum AS ENUM (
    'admin',
    'cashier'
);

CREATE TYPE product_category_enum AS ENUM (
    'food',
    'drink',
    'snack',
    'dessert'
);

CREATE TYPE product_status_enum AS ENUM (
    'unlimited',
    'limited'
);

CREATE TYPE payment_method_enum AS ENUM (
    'cash',
    'qris'
);

-- =========================
-- TABLE USERS
-- =========================
CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_name VARCHAR(100) NOT NULL,        -- hapus UNIQUE dari sini
    email VARCHAR(150) NOT NULL,            -- hapus UNIQUE dari sini
    password VARCHAR(255) NOT NULL,
    role user_role_enum NOT NULL,
    reset_password_token VARCHAR(10) NULL,
    reset_token_expires TIMESTAMP NULL,
    token_login VARCHAR(255) NULL,
    token_login_expires TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL               -- NULL = aktif, diisi = soft-deleted
);

-- Unique hanya untuk user yang BELUM dihapus (deleted_at IS NULL)
-- User yang sudah dihapus boleh pakai username / email yang sama lagi
CREATE UNIQUE INDEX idx_users_username_active
    ON users (user_name)
    WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX idx_users_email_active
    ON users (email)
    WHERE deleted_at IS NULL;

-- =========================
-- TABLE PRODUCTS
-- =========================
CREATE TABLE products (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sku VARCHAR(100) UNIQUE NOT NULL,
    product_name VARCHAR(150) NOT NULL,     -- hapus UNIQUE dari sini
    image VARCHAR(255),
    price NUMERIC(15,2) NOT NULL CHECK (price >= 0),
    category product_category_enum NOT NULL,
    status product_status_enum NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL               -- NULL = aktif, diisi = soft-deleted
);

-- Unique hanya untuk produk yang BELUM dihapus (deleted_at IS NULL)
CREATE UNIQUE INDEX idx_products_name_active
    ON products (product_name)
    WHERE deleted_at IS NULL;

-- =========================
-- TABLE TRANSACTIONS
-- =========================
CREATE TABLE transactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    sub_total NUMERIC(15,2) NOT NULL CHECK (sub_total >= 0),
    tax NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (tax >= 0),
    total NUMERIC(15,2) NOT NULL CHECK (total >= 0),
    pay NUMERIC(15,2) NOT NULL CHECK (pay >= 0),
    return NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (return >= 0),
    payment_method payment_method_enum NOT NULL,
    customer_name VARCHAR(150),
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transactions_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- =========================
-- TABLE TRANSACTION_DETAILS
-- =========================
CREATE TABLE transaction_details (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    transaction_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    qty INTEGER NOT NULL CHECK (qty > 0),
    price NUMERIC(15,2) NOT NULL CHECK (price >= 0),
    sub_total NUMERIC(15,2) NOT NULL CHECK (sub_total >= 0),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_details_transaction
        FOREIGN KEY (transaction_id)
        REFERENCES transactions(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_details_product
        FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- =========================
-- INDEXES
-- =========================
CREATE INDEX idx_transactions_user_id   ON transactions(user_id);
CREATE INDEX idx_details_transaction_id ON transaction_details(transaction_id);
CREATE INDEX idx_details_product_id     ON transaction_details(product_id);
CREATE INDEX idx_products_deleted_at    ON products(deleted_at);
CREATE INDEX idx_users_deleted_at       ON users(deleted_at);