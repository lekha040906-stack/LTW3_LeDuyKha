package com.example.paymentservice.messaging;

import com.example.paymentservice.config.RabbitMQConfig;
import com.example.paymentservice.dto.LoyaltyPointsMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class LoyaltyProducer {

    private static final Logger log = LoggerFactory.getLogger(LoyaltyProducer.class);
    private final RabbitTemplate rabbitTemplate;

    public LoyaltyProducer(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendLoyaltyPoints(LoyaltyPointsMessage message) {
        rabbitTemplate.convertAndSend(
            RabbitMQConfig.ORDER_EXCHANGE,
            RabbitMQConfig.LOYALTY_ROUTING_KEY,
            message
        );
        log.info("LoyaltyProducer - Đã gửi yêu cầu tích điểm qua RabbitMQ: {}", message);
    }
}
