package com.example.orderservice.messaging;

import com.example.orderservice.config.RabbitMQConfig;
import com.example.orderservice.dto.StockReduceMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class OrderStockProducer {

    private static final Logger log = LoggerFactory.getLogger(OrderStockProducer.class);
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
        log.info("OrderStockProducer - Đã gửi yêu cầu trừ kho qua RabbitMQ: {}", message);
    }

    public void sendStockRestore(StockReduceMessage message) {
        rabbitTemplate.convertAndSend(
            RabbitMQConfig.ORDER_EXCHANGE,
            RabbitMQConfig.STOCK_RESTORE_ROUTING_KEY,
            message
        );
        log.info("OrderStockProducer - Đã gửi yêu cầu hoàn tồn kho qua RabbitMQ: {}", message);
    }
}
