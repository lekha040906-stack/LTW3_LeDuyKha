@echo off
chcp 65001 >nul
echo ======================================================================
echo   HỆ THỐNG QUẢN LÝ QUÁN TRÀ SỮA (MILK TEA STORE MICROSERVICES)
echo   Sinh viên: Lê Duy Kha - MSSV: 2124110074
echo ======================================================================

echo Khởi động Product Service (MySQL - Port 8081)...
start "Product Service (MySQL - 8081)" cmd /k "cd /d %~dp0backend\product-service && .\mvnw.cmd spring-boot:run"
timeout /t 5 /nobreak >nul

echo Khởi động Order Service (SQL Server - Port 8082)...
start "Order Service (SQL Server - 8082)" cmd /k "cd /d %~dp0backend\order-service && .\mvnw.cmd spring-boot:run"
timeout /t 3 /nobreak >nul

echo Khởi động ReactJS Frontend (Port 5173)...
start "ReactJS Frontend (5173)" cmd /k "cd /d %~dp0frontend\react-app && npm run dev -- --port 5173"

echo.
echo ======================================================================
echo   HỆ THỐNG ĐANG ĐƯỢC KHỞI ĐỘNG TRONG CÁC CỬA SỔ RIÊNG BIỆT!
echo   - Product Service (MySQL):         http://localhost:8081/api/products
echo   - Order Service   (SQL Server):    http://localhost:8082/api/orders
echo   - Frontend ReactJS (Client/Admin): http://localhost:5173
echo ======================================================================
pause
