-- ============================================================
--  Smart Plot Investment Platform (SPIP) - Database Schema
--  Generated to match Java entities exactly.
--  Run this FRESH after dropping the old database.
-- ============================================================

-- Step 1: Drop and recreate the database
DROP DATABASE IF EXISTS spip_db;
CREATE DATABASE spip_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE spip_db;

-- ===========================
-- 1. USERS
-- Maps to: User.java
-- Role stored as ENUM directly on the user (no separate roles table)
-- ===========================
CREATE TABLE users (
    id                BIGINT          AUTO_INCREMENT PRIMARY KEY,
    email             VARCHAR(255)    NOT NULL UNIQUE,
    password          VARCHAR(255)    NOT NULL,
    first_name        VARCHAR(100)    NOT NULL,
    last_name         VARCHAR(100)    NOT NULL,
    phone_number      VARCHAR(20),
    role              ENUM('ADMIN','BUILDER','CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
    is_email_verified BOOLEAN         NOT NULL DEFAULT FALSE,
    is_active         BOOLEAN         NOT NULL DEFAULT TRUE,
    profile_image     VARCHAR(500),
    created_at        DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at        DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role  (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 2. OTP VERIFICATION
-- Maps to: OtpVerification.java
-- Column: expires_at  (entity uses @Column(name = "expires_at"))
-- Column: is_used     (entity uses @Column(name = "is_used"))
-- Column: otp_type    (entity uses @Column(name = "otp_type"))
-- ===========================
CREATE TABLE otp_verification (
    id         BIGINT      AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT      NOT NULL,
    otp        VARCHAR(6)  NOT NULL,
    otp_type   ENUM('EMAIL_VERIFICATION','PASSWORD_RESET','LOGIN') NOT NULL,
    expires_at DATETIME    NOT NULL,
    is_used    BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at DATETIME    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_otp_user_type (user_id, otp_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 3. BUILDERS
-- Maps to: BuilderEntity.java
-- kyc_status ENUM matches KycStatus enum in entity
-- ===========================
CREATE TABLE builders (
    id                       BIGINT          AUTO_INCREMENT PRIMARY KEY,
    user_id                  BIGINT          NOT NULL UNIQUE,
    company_name             VARCHAR(255)    NOT NULL,
    registration_number      VARCHAR(100)    UNIQUE,
    gstin                    VARCHAR(20)     UNIQUE,
    pan_number               VARCHAR(10)     UNIQUE,
    rera_id                  VARCHAR(100)    UNIQUE,
    address                  TEXT,
    city                     VARCHAR(100),
    state                    VARCHAR(100),
    pincode                  VARCHAR(10),
    years_of_experience      INT             DEFAULT 0,
    total_projects_completed INT             DEFAULT 0,
    kyc_document_path        VARCHAR(500),
    kyc_status               ENUM('PENDING','UNDER_REVIEW','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
    rating                   DOUBLE          DEFAULT 0.0,
    is_verified              BOOLEAN         DEFAULT FALSE,
    created_at               DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at               DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 4. PROJECTS
-- Maps to: Project.java
-- status ENUM matches ProjectStatus enum in entity
-- ===========================
CREATE TABLE projects (
    id                       BIGINT          AUTO_INCREMENT PRIMARY KEY,
    builder_id               BIGINT          NOT NULL,
    project_name             VARCHAR(255)    NOT NULL,
    survey_no                VARCHAR(100),
    description              TEXT,
    location                 VARCHAR(500)    NOT NULL,
    area                     VARCHAR(200),
    city                     VARCHAR(100)    NOT NULL,
    state                    VARCHAR(100)    NOT NULL,
    pincode                  VARCHAR(10)     NOT NULL,
    total_area_sqft          DECIMAL(12,2),
    total_plots              INT             DEFAULT 0,
    available_plots          INT             DEFAULT 0,
    price_per_sqft           DECIMAL(10,2),
    rera_number              VARCHAR(100),
    layout_image_path        VARCHAR(500),
    brochure_path            VARCHAR(500),
    image_paths              TEXT,
    amenities                TEXT,
    builder_contact_name     VARCHAR(255),
    builder_contact_phone    VARCHAR(30),
    builder_office_address   TEXT,
    status                   ENUM('DRAFT','ACTIVE','SOLD_OUT','COMPLETED','CANCELLED') NOT NULL DEFAULT 'ACTIVE',
    launch_date              DATETIME,
    completion_date          DATETIME,
    latitude                 DOUBLE,
    longitude                DOUBLE,
    created_at               DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at               DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (builder_id) REFERENCES builders(id) ON DELETE CASCADE,
    INDEX idx_projects_city   (city),
    INDEX idx_projects_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 5. PLOTS
-- Maps to: Plot.java
-- status ENUM matches PlotStatus enum
-- facing_direction ENUM matches FacingDirection enum
-- ===========================
CREATE TABLE plots (
    id                 BIGINT          AUTO_INCREMENT PRIMARY KEY,
    project_id         BIGINT          NOT NULL,
    plot_number        VARCHAR(50)     NOT NULL,
    area_sqft          DECIMAL(10,2)   NOT NULL,
    length_ft          DECIMAL(8,2),
    breadth_ft         DECIMAL(8,2),
    facing_direction   ENUM('NORTH','SOUTH','EAST','WEST','NORTH_EAST','NORTH_WEST','SOUTH_EAST','SOUTH_WEST'),
    price_per_sqft     DECIMAL(10,2)   NOT NULL,
    total_price        DECIMAL(14,2)   NOT NULL,
    status             ENUM('AVAILABLE','BLOCKED','SOLD') NOT NULL DEFAULT 'AVAILABLE',
    plot_type          ENUM('REGULAR','CORNER','PARK_FACING','ROAD_FACING') DEFAULT 'REGULAR',
    corner_plot        BOOLEAN         DEFAULT FALSE,
    road_facing        BOOLEAN         DEFAULT FALSE,
    road_width_ft      DECIMAL(6,2),
    x_coordinate       DOUBLE,
    y_coordinate       DOUBLE,
    blocked_until      DATETIME,
    blocked_by_user_id BIGINT,
    created_at         DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at         DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    INDEX idx_plots_project (project_id),
    INDEX idx_plots_status  (status),
    INDEX idx_plots_price   (total_price),
    INDEX idx_plots_area    (area_sqft)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 6. BOOKINGS
-- Maps to: Booking.java
-- status ENUM matches BookingStatus enum
-- ===========================
CREATE TABLE bookings (
    id                  BIGINT          AUTO_INCREMENT PRIMARY KEY,
    plot_id             BIGINT          NOT NULL,
    customer_id         BIGINT          NOT NULL,
    booking_token       VARCHAR(255)    UNIQUE,
    token_amount        DECIMAL(12,2),
    total_amount        DECIMAL(14,2)   NOT NULL,
    status              ENUM('PENDING','CONFIRMED','CANCELLED','EXPIRED') NOT NULL DEFAULT 'PENDING',
    block_expires_at    DATETIME,
    confirmed_at        DATETIME,
    cancelled_at        DATETIME,
    cancellation_reason TEXT,
    reference_number    VARCHAR(100)    UNIQUE,
    created_at          DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (plot_id)     REFERENCES plots(id),
    FOREIGN KEY (customer_id) REFERENCES users(id),
    INDEX idx_bookings_customer  (customer_id),
    INDEX idx_bookings_plot      (plot_id),
    INDEX idx_bookings_status    (status),
    INDEX idx_bookings_reference (reference_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 7. PAYMENTS
-- Maps to: Payment.java
-- payment_method ENUM matches PaymentMethod enum
-- status ENUM matches PaymentStatus enum
-- escrow_status ENUM matches EscrowStatus enum
-- ===========================
CREATE TABLE payments (
    id                  BIGINT          AUTO_INCREMENT PRIMARY KEY,
    booking_id          BIGINT          NOT NULL UNIQUE,
    transaction_id      VARCHAR(255)    UNIQUE,
    upi_id              VARCHAR(255),
    amount              DECIMAL(14,2)   NOT NULL,
    payment_method      ENUM('UPI','NEFT','RTGS','IMPS','CHEQUE','BANK_TRANSFER'),
    status              ENUM('PENDING','SUCCESS','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    escrow_status       ENUM('HELD','RELEASED','REFUNDED')           DEFAULT 'HELD',
    escrow_release_date DATETIME,
    gateway_response    TEXT,
    failure_reason      VARCHAR(500),
    created_at          DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id),
    INDEX idx_payments_status (status),
    INDEX idx_payments_escrow (escrow_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===========================
-- 8. LEGAL DETAILS
-- Maps to: LegalDetails.java
-- katha_type ENUM matches KathaType enum
-- ===========================
CREATE TABLE legal_details (
    id                            BIGINT          AUTO_INCREMENT PRIMARY KEY,
    project_id                    BIGINT          NOT NULL UNIQUE,
    katha_type                    ENUM('A_KATHA','B_KATHA','GRAM_THANA','REVENUE','PATTA'),
    rera_status                   VARCHAR(100),
    rera_expiry_date              DATETIME,
    dc_conversion_status          VARCHAR(100),
    dc_conversion_number          VARCHAR(100),
    title_deed_path               VARCHAR(500),
    encumbrance_certificate_path  VARCHAR(500),
    tax_paid_receipt_path         VARCHAR(500),
    no_objection_certificate_path VARCHAR(500),
    risk_score                    INT             DEFAULT 0,
    risk_category                 VARCHAR(50),
    legal_summary                 TEXT,
    is_litigation_free            BOOLEAN         DEFAULT FALSE,
    is_bank_approved              BOOLEAN         DEFAULT FALSE,
    created_at                    DATETIME        DEFAULT CURRENT_TIMESTAMP,
    updated_at                    DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
--  SEED DATA
--  Passwords are BCrypt hashed (strength 10)
-- ============================================================

-- Admin user        | email: admin@spip.com    | password: Admin@1234
INSERT INTO users (email, password, first_name, last_name, role, is_email_verified, is_active)
VALUES ('admin@spip.com',
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LPVdQ3aBdLu',
        'Super', 'Admin', 'ADMIN', TRUE, TRUE);

-- Builder user      | email: builder@spip.com  | password: Builder@1234
INSERT INTO users (email, password, first_name, last_name, role, is_email_verified, is_active)
VALUES ('builder@spip.com',
        '$2a$10$TmGkBkj5n6RjJwJ7J8XZ5OqBd8LbT8XiB0OQFJ7nxZJHe3yCisMi',
        'Ravi', 'Kumar', 'BUILDER', TRUE, TRUE);

-- Customer user     | email: customer@spip.com | password: Customer@1234
INSERT INTO users (email, password, first_name, last_name, role, is_email_verified, is_active)
VALUES ('customer@spip.com',
        '$2a$10$g6m0qm.iyxsYN9JEy9kU7OW2jQYlH9zKXZ9.8UilrqXzUjN8CTYXC',
        'Priya', 'Sharma', 'CUSTOMER', TRUE, TRUE);

-- Builder profile for the builder user (user_id = 2)
INSERT INTO builders (user_id, company_name, registration_number, rera_id, city, state, kyc_status, is_verified, rating)
VALUES (2, 'Ravi Constructions Pvt Ltd', 'REG-2024-001', 'RERA-KA-2024-001',
        'Bangalore', 'Karnataka', 'APPROVED', TRUE, 4.5);
