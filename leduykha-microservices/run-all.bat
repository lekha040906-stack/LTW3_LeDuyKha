@echo off
chcp 65001 >nul
echo ======================================================================
echo   HỆ THỐNG QUẢN LÝ QUÁN TRÀ SỮA (MỘC TEA MICROSERVICES - LAB 05)
echo   Sinh viên: Lê Duy Kha - MSSV: 2124110074
echo ======================================================================

echo Khởi động Product Service (MySQL - Port 8081)...
start "Product Service (8081)" cmd /k "cd /d %~dp0backend\product-service && .\mvnw.cmd spring-boot:run"
timeout /t 4 /nobreak >nul

echo Khởi động Order Service (SQL Server - Port 8082)...
start "Order Service (8082)" cmd /k "cd /d %~dp0backend\order-service && .\mvnw.cmd spring-boot:run"
timeout /t 4 /nobreak >nul

echo Khởi động Customer Service (MySQL - Port 8083)...
start "Customer Service (8083)" cmd /k "cd /d %~dp0backend\customer-service && .\mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul

echo Khởi động Payment Service (MySQL - Port 8085)...
start "Payment Service (8085)" cmd /k "cd /d %~dp0backend\payment-service && .\mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul

echo Khởi động ReactJS Frontend (Port 5173)...
start "ReactJS Frontend (5173)" cmd /k "cd /d %~dp0frontend\react-app && npm run dev -- --port 5173"

echo.
echo ======================================================================
echo   TẤT CẢ 4 MICROSERVICES & REACTJS ĐANG KHỞI ĐỘNG!
echo   - Product Service:  http://localhost:8081/api/products
echo   - Order Service:    http://localhost:8082/api/orders
echo   - Customer Service: http://localhost:8083/api/customers
echo   - Payment Service:  http://localhost:8085/api/payments
echo   - Frontend ReactJS: http://localhost:5173
echo ======================================================================
pause
