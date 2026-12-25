-- ============================================================
-- SkillConnect - Vehicle Mechanic Discovery & Service Booking
-- Normalized MySQL 8 Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS skillconnect_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE skillconnect_db;

-- 1. Common user authentication & account table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NULL,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_phone UNIQUE (phone),
    CONSTRAINT chk_users_role CHECK (role IN ('CUSTOMER', 'MECHANIC', 'ADMIN'))
) ENGINE=InnoDB;

-- 2. Customer-specific profile
CREATE TABLE IF NOT EXISTS customer_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    address VARCHAR(255),
    city VARCHAR(100),
    latitude DOUBLE,
    longitude DOUBLE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_customer_profiles_user UNIQUE (user_id),
    CONSTRAINT fk_customer_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Mechanic-specific profile
CREATE TABLE IF NOT EXISTS mechanic_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    experience_years INT NOT NULL DEFAULT 0,
    specialization VARCHAR(160) NOT NULL,
    bio TEXT,
    workshop_name VARCHAR(160),
    workshop_address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    approval_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_APPROVAL',
    admin_remarks TEXT,
    average_rating DOUBLE NOT NULL DEFAULT 0.0,
    total_reviews INT NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_mechanic_profiles_user UNIQUE (user_id),
    CONSTRAINT fk_mechanic_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_mechanic_approval CHECK (approval_status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED')),
    CONSTRAINT chk_mechanic_exp CHECK (experience_years >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_mechanic_city ON mechanic_profiles (city);
CREATE INDEX idx_mechanic_approval_available ON mechanic_profiles (approval_status, available);

-- 4. Vehicle categories supported by each mechanic
CREATE TABLE IF NOT EXISTS mechanic_vehicle_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    mechanic_id BIGINT NOT NULL,
    vehicle_category VARCHAR(20) NOT NULL,
    CONSTRAINT uk_mechanic_category UNIQUE (mechanic_id, vehicle_category),
    CONSTRAINT fk_mvc_mechanic FOREIGN KEY (mechanic_id) REFERENCES mechanic_profiles (id) ON DELETE CASCADE,
    CONSTRAINT chk_mvc_category CHECK (vehicle_category IN ('TWO_WHEELER', 'FOUR_WHEELER'))
) ENGINE=InnoDB;

-- 5. Customer vehicles
CREATE TABLE IF NOT EXISTS vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    category VARCHAR(20) NOT NULL,
    brand VARCHAR(80) NOT NULL,
    model VARCHAR(80) NOT NULL,
    registration_number VARCHAR(40) NOT NULL,
    manufacture_year INT,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_vehicle_customer_reg UNIQUE (customer_id, registration_number),
    CONSTRAINT fk_vehicles_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles (id) ON DELETE CASCADE,
    CONSTRAINT chk_vehicles_category CHECK (category IN ('TWO_WHEELER', 'FOUR_WHEELER'))
) ENGINE=InnoDB;

-- 6. Service bookings
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(30) NOT NULL,
    customer_id BIGINT NOT NULL,
    mechanic_id BIGINT NOT NULL,
    vehicle_id BIGINT NOT NULL,
    vehicle_category VARCHAR(20) NOT NULL,
    service_mode VARCHAR(25) NOT NULL,
    problem_description TEXT NOT NULL,
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    service_address VARCHAR(255) NOT NULL,
    service_latitude DOUBLE,
    service_longitude DOUBLE,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    status_note TEXT,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_bookings_reference UNIQUE (booking_reference),
    CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles (id),
    CONSTRAINT fk_bookings_mechanic FOREIGN KEY (mechanic_id) REFERENCES mechanic_profiles (id),
    CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id),
    CONSTRAINT chk_bookings_category CHECK (vehicle_category IN ('TWO_WHEELER', 'FOUR_WHEELER')),
    CONSTRAINT chk_bookings_mode CHECK (service_mode IN ('HOME_SERVICE', 'WORKSHOP_SERVICE')),
    CONSTRAINT chk_bookings_status CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'))
) ENGINE=InnoDB;

CREATE INDEX idx_bookings_customer ON bookings (customer_id, status);
CREATE INDEX idx_bookings_mechanic ON bookings (mechanic_id, status);
CREATE INDEX idx_bookings_date ON bookings (scheduled_date);

-- 7. Reviews for completed bookings
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    mechanic_id BIGINT NOT NULL,
    rating INT NOT NULL,
    comment TEXT,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_reviews_booking UNIQUE (booking_id),
    CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
    CONSTRAINT fk_reviews_customer FOREIGN KEY (customer_id) REFERENCES customer_profiles (id),
    CONSTRAINT fk_reviews_mechanic FOREIGN KEY (mechanic_id) REFERENCES mechanic_profiles (id),
    CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

CREATE INDEX idx_reviews_mechanic ON reviews (mechanic_id);
