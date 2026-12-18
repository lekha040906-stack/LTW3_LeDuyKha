SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS payment_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE payment_db;

CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    payment_code VARCHAR(60) NOT NULL UNIQUE,
    order_code VARCHAR(60) NOT NULL,
    customer_phone VARCHAR(20),
    amount DECIMAL(14, 2) NOT NULL,
    method VARCHAR(50) NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'PAID',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO payments (id, payment_code, order_code, customer_phone, amount, method, status) VALUES
(1, 'PAY-2026-001', 'ORDER-TRA-SUA-002', '0912345678', 32000.00, 'Chuyển khoản VietQR', 'PAID'),
(2, 'PAY-2026-002', 'ORDER-TRA-SUA-001', '0901234567', 90000.00, 'Tiền mặt', 'PAID')
ON DUPLICATE KEY UPDATE status=VALUES(status);
