-- =======================================================
-- Roxiler System Database Schema
-- Database Target: MySQL / MariaDB
-- =======================================================

CREATE DATABASE IF NOT EXISTS roxiler_system;
USE roxiler_system;

-- 1. Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(400),
    role ENUM('admin', 'user', 'owner') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Stores Table
CREATE TABLE stores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    address VARCHAR(400) NOT NULL,
    owner_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Ratings Table
CREATE TABLE ratings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    store_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_rating (store_id, user_id)
);

-- =======================================================
-- Seed Data Injection
-- =======================================================

-- Clear existing administrator seed to prevent duplicate keys
DELETE FROM users WHERE email = 'admin@roxiler.com';

-- Insert system administrator seed entry
INSERT INTO users (name, email, password, address, role) 
VALUES (
    'Admin User', 
    'admin@roxiler.com', 
    '$2a$10$tXqW.12uegrmASCwuwOy7e7pGYYdt32ihxUFvp3sdq.otrHMyWmUW', 
    'Admin Address', 
    'admin'
);