package com.example.orderservice.dto;

import java.math.BigDecimal;

public record ProductResponse(
    Long id,
    String name,
    BigDecimal price,
    Integer quantity,
    Boolean isAvailable
) {
    public ProductResponse(Long id, String name, BigDecimal price) {
        this(id, name, price, 100, true);
    }
}
