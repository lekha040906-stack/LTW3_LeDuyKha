package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.StockReduceMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class OrderStockProducer {

    private final RabbitTemplate rabbitTemplate;

    public OrderStockProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendStockReduce(StockReduceMessage message) {
        rabbitTemplate.convertAndSend(
            RabbitMQConfig.ORDER_EXCHANGE,
            RabbitMQConfig.STOCK_ROUTING_KEY,
            message
        );
        System.out.println("OrderStockProducer - Đã gửi yêu cầu trừ kho qua RabbitMQ: " + message);
    }
}
