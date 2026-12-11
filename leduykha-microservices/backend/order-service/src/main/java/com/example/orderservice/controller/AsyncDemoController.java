package com.example.orderservice.controller;

import com.example.orderservice.dto.EmailMessage;
import com.example.orderservice.messaging.EmailProducer;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/demo")
public class AsyncDemoController {

    private final EmailProducer emailProducer;

    public AsyncDemoController(EmailProducer emailProducer) {
        this.emailProducer = emailProducer;
    }

    @PostMapping("/order")
    public String createOrder() throws InterruptedException {
        System.out.println("Bắt đầu đặt hàng");
        System.out.println("Request Thread: " + Thread.currentThread().getName());
        Thread.sleep(1000); // Mô phỏng xử lý đơn hàng
        System.out.println("Lưu đơn hàng thành công");
        // emailService.sendEmail(); // comment không được xóa
        emailProducer.sendEmailJson(new EmailMessage(
            "khachhang@moctea.vn",
            "Xác nhận đơn hàng Mộc Tea",
            "Đơn hàng của bạn đã được tiếp nhận và đang pha chế."
        ));
        System.out.println("Trả Response cho Client");
        return "Đặt hàng thành công";
    }

    // Lab 04 - Câu C.14: Gửi và nhận Message dạng JSON từ Postman
    @PostMapping("/email")
    public ResponseEntity<?> sendEmailJson(@Valid @RequestBody EmailMessage emailMessage) {
        emailProducer.sendEmailJson(emailMessage);
        return ResponseEntity.ok(Map.of(
            "status", "QUEUED",
            "message", "Đã đẩy yêu cầu gửi Email vào RabbitMQ (email.queue)",
            "data", emailMessage
        ));
    }
}
