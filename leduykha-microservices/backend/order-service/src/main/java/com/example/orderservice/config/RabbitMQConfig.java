package com.example.orderservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfig {

    // Lab 04 - Câu C: Email Queue
    public static final String QUEUE_NAME = "email.queue";

    // Lab 04 - Câu D: Cross-service Stock Reduction (Order Service -> Product Service)
    public static final String ORDER_EXCHANGE = "order.exchange";
    public static final String STOCK_QUEUE = "order.stock.queue";
    public static final String STOCK_ROUTING_KEY = "order.stock.reduce";
    public static final String STOCK_RESTORE_QUEUE = "order.stock.restore.queue";
    public static final String STOCK_RESTORE_ROUTING_KEY = "order.stock.restore";

    @Bean
    public Queue emailQueue() {
        return new Queue(QUEUE_NAME, true);
    }

    @Bean
    public DirectExchange orderExchange() {
        return new DirectExchange(ORDER_EXCHANGE);
    }

    @Bean
    public Queue stockQueue() {
        return new Queue(STOCK_QUEUE, true);
    }

    @Bean
    public Queue stockRestoreQueue() {
        return new Queue(STOCK_RESTORE_QUEUE, true);
    }

    @Bean
    public Binding stockBinding(Queue stockQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(stockQueue).to(orderExchange).with(STOCK_ROUTING_KEY);
    }

    @Bean
    public Binding stockRestoreBinding(Queue stockRestoreQueue, DirectExchange orderExchange) {
        return BindingBuilder.bind(stockRestoreQueue).to(orderExchange).with(STOCK_RESTORE_ROUTING_KEY);
    }

    @Bean
    public MessageConverter jsonMessageConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean
    public RabbitTemplate rabbitTemplate(ConnectionFactory connectionFactory, MessageConverter jsonMessageConverter) {
        RabbitTemplate template = new RabbitTemplate(connectionFactory);
        template.setMessageConverter(jsonMessageConverter);
        return template;
    }
}
