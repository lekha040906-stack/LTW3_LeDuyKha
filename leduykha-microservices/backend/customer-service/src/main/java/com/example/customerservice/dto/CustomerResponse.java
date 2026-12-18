package com.example.customerservice.dto;

import java.time.LocalDateTime;

public record CustomerResponse(
    Long id,
    String name,
    String phone,
    String email,
    Integer points,
    String tier,
    LocalDateTime createdAt
) {}
