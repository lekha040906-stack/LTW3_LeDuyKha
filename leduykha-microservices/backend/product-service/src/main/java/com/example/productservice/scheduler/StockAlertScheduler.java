package com.example.productservice.scheduler;

import com.example.productservice.dto.ProductResponse;
import com.example.productservice.service.ProductService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class StockAlertScheduler {

    private static final Logger log = LoggerFactory.getLogger(StockAlertScheduler.class);
    private final ProductService productService;

    public StockAlertScheduler(ProductService productService) {
        this.productService = productService;
    }

    // Lab 05 - Câu C.4: Tác vụ định kỳ kiểm tra món sắp hết hàng mỗi 5 phút
    @Scheduled(fixedRate = 300000, initialDelay = 30000)
    public void checkLowStockProducts() {
        List<ProductResponse> lowStock = productService.getAll().stream()
            .filter(p -> p.quantity() != null && p.quantity() <= 10)
            .toList();
        if (!lowStock.isEmpty()) {
            lowStock.forEach(p ->
                log.warn("[Cảnh báo tồn kho] Món '{}' (ID: {}) chỉ còn {} ly!", p.name(), p.id(), p.quantity())
            );
        } else {
            log.debug("[Scheduler] Tất cả đồ uống đều đủ tồn kho (> 10 ly).");
        }
    }
}
