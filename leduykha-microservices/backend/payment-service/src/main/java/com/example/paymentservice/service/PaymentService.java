package com.example.paymentservice.service;

import com.example.paymentservice.client.OrderClient;
import com.example.paymentservice.dto.LoyaltyPointsMessage;
import com.example.paymentservice.dto.OrderSummaryDto;
import com.example.paymentservice.dto.PaymentRequest;
import com.example.paymentservice.dto.PaymentResponse;
import com.example.paymentservice.entity.Payment;
import com.example.paymentservice.exception.ResourceNotFoundException;
import com.example.paymentservice.messaging.LoyaltyProducer;
import com.example.paymentservice.repository.PaymentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private final PaymentRepository repository;
    private final OrderClient orderClient;
    private final LoyaltyProducer loyaltyProducer;

    public PaymentService(
        PaymentRepository repository,
        OrderClient orderClient,
        LoyaltyProducer loyaltyProducer
    ) {
        this.repository = repository;
        this.orderClient = orderClient;
        this.loyaltyProducer = loyaltyProducer;
    }

    private PaymentResponse toResponse(Payment p) {
        return new PaymentResponse(
            p.getId(), p.getPaymentCode(), p.getOrderCode(), p.getCustomerPhone(),
            p.getAmount(), p.getMethod(), p.getStatus(), p.getCreatedAt()
        );
    }

    public List<PaymentResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public PaymentResponse getById(Long id) {
        Payment p = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        return toResponse(p);
    }

    public PaymentResponse payOrder(PaymentRequest req) {
        String code = req.orderCode().trim();
        if (repository.findByOrderCode(code).isPresent()) {
            throw new IllegalArgumentException("Đơn hàng " + code + " đã được thanh toán trước đó.");
        }

        // 1. Gọi đồng bộ RestClient sang Order Service kiểm tra đơn hàng và số tiền
        OrderSummaryDto order = orderClient.getByOrderCode(code);
        if (order == null || order.totalAmount() == null) {
            throw new ResourceNotFoundException("Không tìm thấy thông tin đơn hàng: " + code);
        }
        if (order.status() != null && order.status().contains("Đã hủy")) {
            throw new IllegalArgumentException("Không thể thanh toán đơn hàng đã hủy: " + code);
        }

        Payment payment = new Payment(
            "PAY-" + System.currentTimeMillis(),
            order.orderCode(),
            order.phone(),
            order.totalAmount(),
            req.method().trim(),
            "PAID"
        );
        Payment saved = repository.save(payment);
        log.info("Đã thanh toán {} ({}) cho đơn {}", saved.getPaymentCode(), saved.getAmount(), saved.getOrderCode());

        // 2. Cập nhật trạng thái đơn hàng sang Hoàn thành
        try {
            orderClient.updateOrderStatus(order.id(), "Hoàn thành (Completed)");
        } catch (Exception ex) {
            log.warn("Không thể cập nhật trạng thái đơn {}: {}", code, ex.getMessage());
        }

        // 3. Gửi sự kiện bất đồng bộ qua RabbitMQ sang Customer Service để tích điểm
        try {
            loyaltyProducer.sendLoyaltyPoints(new LoyaltyPointsMessage(
                order.orderCode(),
                order.phone(),
                order.customerName(),
                order.totalAmount()
            ));
        } catch (Exception ex) {
            log.warn("RabbitMQ chưa sẵn sàng khi tích điểm cho đơn {}: {}", code, ex.getMessage());
        }

        return toResponse(saved);
    }

    public PaymentResponse refund(Long id) {
        Payment p = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy giao dịch: " + id));
        p.setStatus("REFUNDED");
        return toResponse(repository.save(p));
    }
}
