package com.example.paymentservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PaymentResponse(
    Long id,
    String paymentCode,
    String orderCode,
    String customerPhone,
    BigDecimal amount,
    String method,
    String status,
    LocalDateTime createdAt
) {}
