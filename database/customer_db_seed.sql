SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS customer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE customer_db;

CREATE TABLE IF NOT EXISTS customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    email VARCHAR(120),
    points INT NOT NULL DEFAULT 0,
    tier VARCHAR(30) NOT NULL DEFAULT 'Bronze',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO customers (id, name, phone, email, points, tier) VALUES
(1, 'Lê Duy Kha', '0901234567', 'lekha@moctea.vn', 165, 'Gold'),
(2, 'Nguyễn Văn An', '0912345678', 'an.nguyen@gmail.com', 68, 'Silver'),
(3, 'Trần Thị Mai', '0988776655', 'mai.tran@gmail.com', 35, 'Bronze'),
(4, 'Phạm Hoàng Nam', '0933221100', 'nam.pham@gmail.com', 12, 'Bronze'),
(5, 'Võ Mỹ Linh', '0977889900', 'linh.vo@gmail.com', 90, 'Silver')
ON DUPLICATE KEY UPDATE name=VALUES(name), points=VALUES(points), tier=VALUES(tier);
