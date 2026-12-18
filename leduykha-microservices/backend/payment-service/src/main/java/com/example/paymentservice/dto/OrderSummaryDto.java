package com.example.paymentservice.dto;

import java.math.BigDecimal;

public record OrderSummaryDto(
    Long id,
    String orderCode,
    String customerName,
    String phone,
    BigDecimal totalAmount,
    String status
) {}
