package com.example.productservice.messaging;

import com.example.productservice.config.RabbitMQConfig;
import com.example.productservice.dto.StockReduceMessage;
import com.example.productservice.service.ProductService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class OrderStockConsumer {

    private static final Logger log = LoggerFactory.getLogger(OrderStockConsumer.class);
    private final ProductService productService;
    private final Set<String> processedReduceKeys = ConcurrentHashMap.newKeySet();
    private final Set<String> processedRestoreKeys = ConcurrentHashMap.newKeySet();

    public OrderStockConsumer(ProductService productService) {
        this.productService = productService;
    }

    @RabbitListener(queues = RabbitMQConfig.STOCK_QUEUE)
    public void handleStockReduce(StockReduceMessage message) {
        log.info("OrderStockConsumer - Nhận yêu cầu trừ kho: {}", message);
        if (!isValid(message)) {
            log.warn("OrderStockConsumer - Dữ liệu trừ kho không hợp lệ, bỏ qua: {}", message);
            return;
        }
        String key = buildKey(message);
        if (key != null && !processedReduceKeys.add(key)) {
            log.info("OrderStockConsumer - Bỏ qua thông điệp trừ kho trùng lặp: {}", key);
            return;
        }
        try {
            productService.reduceStock(message.productId(), message.quantity());
            log.info("OrderStockConsumer - Đã giảm tồn kho sản phẩm #{} (-{}) cho đơn {}",
                message.productId(), message.quantity(), message.orderCode());
        } catch (Exception ex) {
            if (key != null) processedReduceKeys.remove(key);
            log.error("OrderStockConsumer - Lỗi xử lý trừ kho: {}", ex.getMessage());
        }
    }

    @RabbitListener(queues = RabbitMQConfig.STOCK_RESTORE_QUEUE)
    public void handleStockRestore(StockReduceMessage message) {
        log.info("OrderStockConsumer - Nhận yêu cầu hoàn tồn kho: {}", message);
        if (!isValid(message)) {
            log.warn("OrderStockConsumer - Dữ liệu hoàn kho không hợp lệ, bỏ qua: {}", message);
            return;
        }
        String key = buildKey(message);
        if (key != null && !processedRestoreKeys.add(key)) {
            log.info("OrderStockConsumer - Bỏ qua thông điệp hoàn kho trùng lặp: {}", key);
            return;
        }
        try {
            productService.restoreStock(message.productId(), message.quantity());
            log.info("OrderStockConsumer - Đã hoàn tồn kho sản phẩm #{} (+{}) cho đơn {}",
                message.productId(), message.quantity(), message.orderCode());
        } catch (Exception ex) {
            if (key != null) processedRestoreKeys.remove(key);
            log.error("OrderStockConsumer - Lỗi xử lý hoàn kho: {}", ex.getMessage());
        }
    }

    private boolean isValid(StockReduceMessage message) {
        return message != null
            && message.productId() != null && message.productId() > 0
            && message.quantity() != null && message.quantity() > 0;
    }

    private String buildKey(StockReduceMessage message) {
        return message.orderCode() != null ? message.orderCode() + ":" + message.productId() : null;
    }
}
