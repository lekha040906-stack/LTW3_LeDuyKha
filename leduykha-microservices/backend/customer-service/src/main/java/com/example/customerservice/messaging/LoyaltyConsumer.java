package com.example.customerservice.messaging;

import com.example.customerservice.config.RabbitMQConfig;
import com.example.customerservice.dto.LoyaltyPointsMessage;
import com.example.customerservice.service.CustomerService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class LoyaltyConsumer {

    private static final Logger log = LoggerFactory.getLogger(LoyaltyConsumer.class);
    private final CustomerService customerService;

    public LoyaltyConsumer(CustomerService customerService) {
        this.customerService = customerService;
    }

    @RabbitListener(queues = RabbitMQConfig.LOYALTY_QUEUE)
    public void handleLoyaltyPoints(LoyaltyPointsMessage message) {
        log.info("LoyaltyConsumer - Nhận thông điệp tích điểm: {}", message);
        customerService.addLoyaltyPoints(message);
    }
}
