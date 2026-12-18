package com.example.paymentservice.dto;

import jakarta.validation.constraints.NotBlank;

public record PaymentRequest(
    @NotBlank(message = "Mã đơn hàng không được để trống")
    String orderCode,

    @NotBlank(message = "Phương thức thanh toán không được để trống")
    String method
) {}
