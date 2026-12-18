package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.OrderItemRequest;
import com.example.orderservice.dto.OrderItemResponse;
import com.example.orderservice.dto.OrderRequest;
import com.example.orderservice.dto.OrderResponse;
import com.example.orderservice.dto.ProductResponse;
import com.example.orderservice.dto.StockReduceMessage;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.exception.ProductUnavailableException;
import com.example.orderservice.exception.ResourceNotFoundException;
import com.example.orderservice.messaging.OrderStockProducer;
import com.example.orderservice.repository.OrderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final Map<String, BigDecimal> TOPPING_PRICES = Map.of(
        "trân châu đen", BigDecimal.valueOf(7000),
        "trân châu đường đen", BigDecimal.valueOf(7000),
        "pudding trứng", BigDecimal.valueOf(8000),
        "thạch trái cây", BigDecimal.valueOf(7000),
        "thạch phô mai viên", BigDecimal.valueOf(8000),
        "kem phô mai (macchiato)", BigDecimal.valueOf(10000),
        "trân châu trắng", BigDecimal.valueOf(6000)
    );
    private final OrderRepository repository;
    private final ProductClient productClient;
    private final OrderStockProducer orderStockProducer;

    public OrderService(
        OrderRepository repository,
        ProductClient productClient,
        OrderStockProducer orderStockProducer
    ) {
        this.repository = repository;
        this.productClient = productClient;
        this.orderStockProducer = orderStockProducer;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    public List<Order> getAll() {
        return repository.findAll();
    }

    public Order getById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có ID: " + id));
    }

    public Order getByOrderCode(String orderCode) {
        return repository.findByOrderCode(orderCode)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn hàng có mã: " + orderCode));
    }

    public Order create(Order order) {
        if (order.getOrderCode() == null || order.getOrderCode().trim().isEmpty()) {
            order.setOrderCode("ORDER-" + System.currentTimeMillis());
        }
        if (order.getItems() != null) {
            for (OrderItem item : order.getItems()) {
                item.setOrder(order);
            }
        }
        return repository.save(order);
    }

    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {
        Order order = new Order();
        order.setOrderCode("ORDER-" + System.currentTimeMillis());
        order.setCustomerName(request.getCustomerName().trim());
        order.setPhone(request.getPhone().trim());
        order.setOrderType(request.getOrderType().trim());
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "Tiền mặt");
        order.setNote(request.getNote());
        order.setStatus("Đang pha chế (Preparing)");
        order.setCreatedAt(LocalDateTime.now());

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderItemRequest itemReq : request.getItems()) {
            ProductResponse product = productClient.getById(itemReq.getProductId());

            if (product.isAvailable() != null && !product.isAvailable()) {
                throw new ProductUnavailableException("Món '" + product.name() + "' hiện đang tạm ngưng phục vụ.");
            }
            if (product.quantity() != null && product.quantity() < itemReq.getQuantity()) {
                throw new ProductUnavailableException("Món '" + product.name() + "' không đủ số lượng (còn: " + product.quantity() + ", yêu cầu: " + itemReq.getQuantity() + ")");
            }

            BigDecimal unitPrice = product.price();
            BigDecimal sizeExtra = "L".equalsIgnoreCase(itemReq.getSize()) ? BigDecimal.valueOf(5000) : BigDecimal.ZERO;
            BigDecimal toppingExtra = calculateToppingExtra(itemReq.getToppings());
            BigDecimal finalItemPrice = unitPrice.add(sizeExtra).add(toppingExtra);
            BigDecimal subtotal = finalItemPrice.multiply(BigDecimal.valueOf(itemReq.getQuantity()));

            totalAmount = totalAmount.add(subtotal);

            OrderItem orderItem = new OrderItem(
                product.id(),
                product.name(),
                itemReq.getQuantity(),
                finalItemPrice,
                subtotal,
                itemReq.getSize().toUpperCase(),
                itemReq.getSugar(),
                itemReq.getIce(),
                itemReq.getToppings(),
                itemReq.getNote()
            );
            orderItem.setOrder(order);
            orderItems.add(orderItem);

            reduceStockAsyncOrFallback(product.id(), itemReq.getQuantity(), order.getOrderCode());
        }

        if (request.getPromoCode() != null && "MOC10".equalsIgnoreCase(request.getPromoCode().trim())) {
            BigDecimal discount = totalAmount.multiply(BigDecimal.valueOf(0.10)).setScale(0, RoundingMode.HALF_UP);
            totalAmount = totalAmount.subtract(discount).max(BigDecimal.ZERO);
        }

        order.setTotalAmount(totalAmount);
        order.setItems(orderItems);

        Order savedOrder = repository.save(order);
        return toResponseDto(savedOrder);
    }

    private BigDecimal calculateToppingExtra(String toppings) {
        if (toppings == null || toppings.isBlank()) {
            return BigDecimal.ZERO;
        }
        BigDecimal total = BigDecimal.ZERO;
        for (String part : toppings.split(",")) {
            String key = part.trim().toLowerCase();
            total = total.add(TOPPING_PRICES.getOrDefault(key, BigDecimal.ZERO));
        }
        return total;
    }

    private void reduceStockAsyncOrFallback(Long productId, Integer quantity, String orderCode) {
        try {
            orderStockProducer.sendStockReduce(new StockReduceMessage(productId, quantity, orderCode));
        } catch (Exception rabbitEx) {
            log.warn("RabbitMQ chưa sẵn sàng ({}), chuyển sang gọi đồng bộ RestClient.", rabbitEx.getMessage());
            try {
                productClient.reduceStock(productId, quantity);
            } catch (Exception httpEx) {
                log.error("Không thể giảm tồn kho sản phẩm {}: {}", productId, httpEx.getMessage());
            }
        }
    }

    @Transactional
    public OrderResponse cancelOrder(Long id) {
        Order order = getById(id);
        if (order.getStatus() != null && order.getStatus().contains("Đã hủy")) {
            throw new IllegalArgumentException("Đơn hàng " + order.getOrderCode() + " đã bị hủy trước đó.");
        }
        if (order.getStatus() != null && order.getStatus().contains("Hoàn thành")) {
            throw new IllegalArgumentException("Không thể hủy đơn hàng đã hoàn thành.");
        }
        order.setStatus("Đã hủy (Cancelled)");
        Order saved = repository.save(order);
        log.info("Đã hủy đơn hàng {}, gửi sự kiện hoàn tồn kho qua RabbitMQ", saved.getOrderCode());

        if (saved.getItems() != null) {
            for (OrderItem item : saved.getItems()) {
                try {
                    orderStockProducer.sendStockRestore(
                        new StockReduceMessage(item.getProductId(), item.getQuantity(), saved.getOrderCode())
                    );
                } catch (Exception ex) {
                    log.warn("Không thể gửi hoàn kho qua RabbitMQ cho sản phẩm {}: {}", item.getProductId(), ex.getMessage());
                }
            }
        }
        return toResponseDto(saved);
    }

    public Order update(Long id, Order details) {
        Order order = getById(id);
        if (details.getCustomerName() != null) order.setCustomerName(details.getCustomerName());
        if (details.getPhone() != null) order.setPhone(details.getPhone());
        if (details.getOrderType() != null) order.setOrderType(details.getOrderType());
        if (details.getTotalAmount() != null) order.setTotalAmount(details.getTotalAmount());
        if (details.getPaymentMethod() != null) order.setPaymentMethod(details.getPaymentMethod());
        if (details.getStatus() != null) order.setStatus(details.getStatus());
        if (details.getNote() != null) order.setNote(details.getNote());
        return repository.save(order);
    }

    public void delete(Long id) {
        Order order = getById(id);
        repository.delete(order);
    }

    public OrderResponse toResponseDto(Order order) {
        OrderResponse resp = new OrderResponse();
        resp.setId(order.getId());
        resp.setOrderCode(order.getOrderCode());
        resp.setCustomerName(order.getCustomerName());
        resp.setPhone(order.getPhone());
        resp.setOrderType(order.getOrderType());
        resp.setTotalAmount(order.getTotalAmount());
        resp.setPaymentMethod(order.getPaymentMethod());
        resp.setStatus(order.getStatus());
        resp.setNote(order.getNote());
        resp.setCreatedAt(order.getCreatedAt());

        if (order.getItems() != null) {
            List<OrderItemResponse> itemResponses = order.getItems().stream().map(i -> {
                OrderItemResponse itemResp = new OrderItemResponse();
                itemResp.setId(i.getId());
                itemResp.setProductId(i.getProductId());
                itemResp.setProductName(i.getProductName());
                itemResp.setQuantity(i.getQuantity());
                itemResp.setPrice(i.getPrice());
                itemResp.setSubtotal(i.getSubtotal());
                itemResp.setSize(i.getSize());
                itemResp.setSugar(i.getSugar());
                itemResp.setIce(i.getIce());
                itemResp.setToppings(i.getToppings());
                itemResp.setNote(i.getNote());
                return itemResp;
            }).collect(Collectors.toList());
            resp.setItems(itemResponses);
        }
        return resp;
    }

    public List<OrderResponse> getAllResponses() {
        return repository.findAll().stream()
            .map(this::toResponseDto)
            .collect(Collectors.toList());
    }
}
