SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS order_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE order_db;

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(100),
    phone VARCHAR(20),
    order_type VARCHAR(50),
    total_amount DECIMAL(14, 2) DEFAULT 0,
    payment_method VARCHAR(50),
    status VARCHAR(50),
    note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    subtotal DECIMAL(12, 2),
    size VARCHAR(10),
    sugar VARCHAR(20),
    ice VARCHAR(20),
    toppings VARCHAR(255),
    note VARCHAR(255),
    order_id BIGINT,
    CONSTRAINT fk_mysql_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO orders (id, order_code, customer_name, phone, order_type, total_amount, payment_method, status, note) VALUES
(1, 'ORDER-TRA-SUA-001', 'Lê Duy Kha', '0901234567', 'Mang đi (Takeaway)', 90000.00, 'Tiền mặt', 'Đang pha chế (Preparing)', 'Giao trước 14h, tách đá riêng'),
(2, 'ORDER-TRA-SUA-002', 'Nguyễn Văn An', '0912345678', 'Tại bàn 03 (Dine-in)', 32000.00, 'Chuyển khoản VietQR', 'Hoàn thành (Completed)', 'Cho nhiều sả thơm'),
(3, 'ORDER-TRA-SUA-003', 'Trần Thị Mai', '0988776655', 'Giao hàng (Delivery)', 118000.00, 'Tiền mặt', 'Đang giao (Delivering)', 'Giao hẻm 120 Kha Vạn Cân'),
(4, 'ORDER-TRA-SUA-004', 'Phạm Hoàng Nam', '0933221100', 'Mang đi (Takeaway)', 42000.00, 'MoMo', 'Đang pha chế (Preparing)', 'Ít đá 30%, ngọt 50%'),
(5, 'ORDER-TRA-SUA-005', 'Võ Mỹ Linh', '0977889900', 'Tại bàn 05 (Dine-in)', 65000.00, 'Tiền mặt', 'Đang pha chế (Preparing)', 'Uống tại chỗ')
ON DUPLICATE KEY UPDATE status=VALUES(status);

INSERT INTO order_items (id, product_id, product_name, quantity, price, subtotal, size, sugar, ice, toppings, note, order_id) VALUES
(1, 1, 'Trà sữa Trân châu đường đen', 2, 45000.00, 90000.00, 'L', '50%', '70%', 'Trân châu đen đường đen, Thạch phô mai', 'Tách đá riêng', 1),
(2, 2, 'Trà đào cam sả', 1, 32000.00, 32000.00, 'M', '70%', '100%', 'Đào miếng giòn', 'Cho nhiều sả thơm', 2),
(3, 3, 'Trà sữa Oolong nướng', 2, 38000.00, 76000.00, 'M', '30%', '50%', 'Trân châu hoàng kim', 'Giao nhanh', 3),
(4, 4, 'Matcha Macchiato', 1, 42000.00, 42000.00, 'M', '50%', '50%', 'Kem cheese thêm', 'Ít ngọt', 3),
(5, 4, 'Matcha Macchiato', 1, 42000.00, 42000.00, 'M', '30%', '30%', 'Kem phô mai', 'Ít đá', 4),
(6, 5, 'Trà lài đác thơm', 1, 35000.00, 35000.00, 'M', '50%', '50%', 'Hạt đác rim', 'Nhiều đác', 5),
(7, 12, 'Bạc xỉu ba tầng cốt dừa', 1, 30000.00, 30000.00, 'M', '100%', '70%', 'Không topping', 'Thơm béo', 5)
ON DUPLICATE KEY UPDATE product_name=VALUES(product_name);
