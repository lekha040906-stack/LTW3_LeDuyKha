# HỆ THỐNG QUẢN LÝ QUÁN TRÀ SỮA (MỘC TEA MICROSERVICES)

**Sinh viên thực hiện:** Lê Duy Kha  
**MSSV:** 2124110074  
**Môn học:** Lập trình Web 3 – Spring Boot & Microservices (Lab 01 – Lab 05)

---

## 1. Danh Sách Microservices, Port & Database

| STT | Tên Service | Port | Database | Hệ Quản Trị CSDL | Chức năng phụ trách |
|:---:|---|:---:|---|---|---|
| 1 | `product-service` | `8081` | `product_db` | MySQL (XAMPP) | Quản lý danh mục, thương hiệu, đồ uống, tồn kho, `@Scheduled` cảnh báo hết hàng, Consumer RabbitMQ trừ/hoàn kho |
| 2 | `order-service` | `8082` | `order_db` | SQL Server | Quản lý đơn hàng, chi tiết món, đặt đơn liên service (`RestClient` + `RabbitMQ`), hủy đơn hoàn kho |
| 3 | `customer-service` | `8083` | `customer_db` | MySQL (XAMPP) | Quản lý khách hàng, tích điểm thưởng & xếp hạng thành viên (Bronze/Silver/Gold) qua RabbitMQ |
| 4 | `payment-service` | `8085` | `payment_db` | MySQL (XAMPP) | Xác nhận thanh toán đơn hàng (`RestClient` → `order-service`), phát sự kiện tích điểm (`RabbitMQ` → `customer-service`) |

---

## 2. Công Nghệ Sử Dụng
- **Backend:** Java 21, Spring Boot 3.4.2, Spring Web, Spring Data JPA, Jakarta Validation, `RestClient`, Spring AMQP (`RabbitMQ`), SLF4J Logger, `@Scheduled`, `spring-dotenv`.
- **Message Broker:** RabbitMQ (`email.queue`, `order.exchange` → `order.stock.queue`, `order.stock.restore.queue`, `order.loyalty.queue`).
- **Frontend:** ReactJS 19 (Vite), Axios, React Router DOM, Mock Authentication (`src/services/authService.js`), giao diện **Mộc Tea POS**.
- **Database:** MySQL (XAMPP) & Microsoft SQL Server.

---

## 3. Các Quy Trình Nghiệp Vụ Liên Microservices Đã Hoàn Thành
1. **Đặt món (`POST /api/orders`)**: `Order Service` gọi đồng bộ `RestClient` sang `Product Service` lấy giá/kiểm tra tồn kho → lưu đơn → gửi JSON Message bất đồng bộ qua `RabbitMQ` để `Product Service` trừ tồn kho (có chống trùng lặp message).
2. **Thanh toán & Tích điểm (`POST /api/payments/pay`)**: `Payment Service` gọi đồng bộ `RestClient` sang `Order Service` kiểm tra đơn và cập nhật trạng thái `Hoàn thành` → lưu giao dịch → gửi `RabbitMQ` sang `Customer Service` cộng điểm thưởng (`10.000đ = 1 điểm`).
3. **Hủy đơn & Hoàn tồn kho (`POST /api/orders/{id}/cancel`)**: `Order Service` cập nhật trạng thái `Đã hủy` → gửi `RabbitMQ` (`order.stock.restore`) sang `Product Service` để hoàn lại số lượng tồn kho.

---

## 4. Hướng Dẫn Khởi Chạy
1. Nạp dữ liệu mẫu trong `database/`: `product_db_seed.sql`, `customer_db_seed.sql`, `payment_db_seed.sql` (MySQL XAMPP) và `order_db_seed.sql` (SQL Server).
2. Chạy file `run-all.bat` để khởi động đồng thời 4 Backend Services và ReactJS (`http://localhost:5173`).
