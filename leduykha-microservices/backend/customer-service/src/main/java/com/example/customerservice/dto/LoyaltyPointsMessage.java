package com.example.customerservice.dto;

import java.math.BigDecimal;

public record LoyaltyPointsMessage(
    String orderCode,
    String phone,
    String customerName,
    BigDecimal amount
) {}
