package com.example.productservice.dto;

public record StockReduceMessage(
    Long productId,
    Integer quantity,
    String orderCode
) {}
