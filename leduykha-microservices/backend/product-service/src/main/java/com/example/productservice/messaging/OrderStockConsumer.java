package com.example.productservice.messaging;

import com.example.productservice.config.RabbitMQConfig;
import com.example.productservice.dto.StockReduceMessage;
import com.example.productservice.service.ProductService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class OrderStockConsumer {

    private final ProductService productService;

    public OrderStockConsumer(ProductService productService) {
        this.productService = productService;
    }

    @RabbitListener(queues = RabbitMQConfig.STOCK_QUEUE)
    public void handleStockReduce(StockReduceMessage message) {
        System.out.println("ProductService Consumer - Nhận yêu cầu trừ kho: " + message);
        if (message == null || message.productId() == null || message.productId() <= 0
            || message.quantity() == null || message.quantity() <= 0) {
            System.err.println("ProductService Consumer - Dữ liệu Message không hợp lệ, bỏ qua: " + message);
            return;
        }
        try {
            productService.reduceStock(message.productId(), message.quantity());
            System.out.println("ProductService Consumer - Đã giảm tồn kho sản phẩm #" + message.productId()
                + " (-" + message.quantity() + ") cho đơn " + message.orderCode());
        } catch (Exception ex) {
            System.err.println("ProductService Consumer - Lỗi xử lý trừ kho: " + ex.getMessage());
        }
    }
}
