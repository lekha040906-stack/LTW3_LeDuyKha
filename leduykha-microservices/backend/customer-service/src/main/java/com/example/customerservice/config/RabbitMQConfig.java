package com.example.customerservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    public static final String ORDER_EXCHANGE = "order.exchange";
    public static final String LOYALTY_QUEUE = "order.loyalty.queue";
    public static final String LOYALTY_ROUTING_KEY = "order.loyalty.add";

    @Bean
    public DirectExchange orderExchange() {
        return new DirectExchange(ORDER_EXCHANGE);
    }

    @Bean
    public Queue loyaltyQueue() {
        return new Queue(LOYALTY_QUEUE, true);
    }

    @Bean
    public Binding loyaltyBinding(Queue loyaltyQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(loyaltyQueue).to(orderExchange).with(LOYALTY_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }
}
