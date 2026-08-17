-- ============================================
-- Foodnest: Online Restaurant Ordering &
-- Table Management System
-- Database Schema (MySQL)
-- ============================================

CREATE DATABASE IF NOT EXISTS foodnest_db;
USE foodnest_db;

-- ---------------------------------------------
-- USERS (customers + admin, role-based access)
-- ---------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('customer', 'admin') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------
-- MENU CATEGORIES (starters, mains, desserts)
-- ---------------------------------------------
CREATE TABLE menu_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- ---------------------------------------------
-- MENU ITEMS (CRUD by admin)
-- ---------------------------------------------
CREATE TABLE menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(255),
    price DECIMAL(10,2) NOT NULL,
    image_url VARCHAR(255),
    is_available TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES menu_categories(id)
        ON DELETE CASCADE
);

-- ---------------------------------------------
-- ORDERS (cart checkout -> order, status tracking)
-- ---------------------------------------------
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    status ENUM('Pending', 'Preparing', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
    total_amount DECIMAL(10,2) NOT NULL,
    notes VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);

-- ---------------------------------------------
-- ORDER ITEMS (line items per order)
-- ---------------------------------------------
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_item_id INT NOT NULL,
    item_name VARCHAR(120) NOT NULL,   -- snapshot of name at order time
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,      -- snapshot of price at order time
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
);

-- ---------------------------------------------
-- RESERVATIONS (table booking by date/time slot)
-- ---------------------------------------------
CREATE TABLE reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    reservation_date DATE NOT NULL,
    reservation_time TIME NOT NULL,
    party_size INT NOT NULL,
    table_number INT,
    status ENUM('Confirmed', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);

-- ============================================
-- SAMPLE DATA
-- ============================================

INSERT INTO menu_categories (name) VALUES
('Starters'), ('Mains'), ('Desserts');

INSERT INTO menu_items (category_id, name, description, price, image_url, is_available) VALUES
(1, 'Crispy Spring Rolls', 'Vegetable stuffed rolls with sweet chili sauce', 180.00, '', 1),
(1, 'Chicken Wings', 'Spicy grilled wings, 6 pcs', 250.00, '', 1),
(2, 'Beef Tehari', 'Classic Dhaka-style beef tehari with fried potato', 320.00, '', 1),
(2, 'Chicken Alfredo Pasta', 'Creamy alfredo sauce with grilled chicken', 380.00, '', 1),
(2, 'Margherita Pizza', 'Fresh mozzarella, basil, tomato sauce', 450.00, '', 1),
(3, 'Chocolate Lava Cake', 'Warm cake with molten chocolate center', 220.00, '', 1),
(3, 'Firni', 'Traditional Bengali rice pudding', 120.00, '', 1);

-- Default admin account (password: Admin@123, hashed with bcrypt in seed script)
-- Run backend/seedAdmin.js to insert this safely with a real bcrypt hash.
