package com.example.paymentservice.client;

import com.example.paymentservice.dto.OrderSummaryDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class OrderClient {

    private final RestClient restClient;

    public OrderClient(
        RestClient.Builder builder,
        @Value("${services.order.url}") String orderUrl
    ) {
        this.restClient = builder.baseUrl(orderUrl).build();
    }

    public OrderSummaryDto getByOrderCode(String orderCode) {
        return restClient.get()
            .uri("/api/orders/code/{code}", orderCode)
            .retrieve()
            .body(OrderSummaryDto.class);
    }

    public void updateOrderStatus(Long orderId, String status) {
        restClient.patch()
            .uri("/api/orders/{id}/status?status={status}", orderId, status)
            .retrieve()
            .toBodilessEntity();
    }
}
