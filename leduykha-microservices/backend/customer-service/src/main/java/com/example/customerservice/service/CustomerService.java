package com.example.customerservice.service;

import com.example.customerservice.dto.CustomerRequest;
import com.example.customerservice.dto.CustomerResponse;
import com.example.customerservice.dto.LoyaltyPointsMessage;
import com.example.customerservice.entity.Customer;
import com.example.customerservice.exception.ResourceNotFoundException;
import com.example.customerservice.repository.CustomerRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class CustomerService {

    private static final Logger log = LoggerFactory.getLogger(CustomerService.class);
    private final CustomerRepository repository;
    private final Set<String> processedOrderCodes = ConcurrentHashMap.newKeySet();

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    private CustomerResponse toResponse(Customer c) {
        return new CustomerResponse(
            c.getId(), c.getName(), c.getPhone(), c.getEmail(),
            c.getPoints(), c.getTier(), c.getCreatedAt()
        );
    }

    public List<CustomerResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public CustomerResponse getById(Long id) {
        Customer c = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        return toResponse(c);
    }

    public CustomerResponse getByPhone(String phone) {
        Customer c = repository.findByPhone(phone)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng với SĐT: " + phone));
        return toResponse(c);
    }

    public List<CustomerResponse> search(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return getAll();
        }
        String k = keyword.trim();
        return repository.findByNameContainingIgnoreCaseOrPhoneContaining(k, k)
            .stream().map(this::toResponse).toList();
    }

    public CustomerResponse create(CustomerRequest req) {
        if (repository.findByPhone(req.phone().trim()).isPresent()) {
            throw new IllegalArgumentException("Số điện thoại đã được đăng ký: " + req.phone());
        }
        Customer c = new Customer(req.name().trim(), req.phone().trim(), req.email());
        return toResponse(repository.save(c));
    }

    public CustomerResponse update(Long id, CustomerRequest req) {
        Customer c = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        c.setName(req.name().trim());
        c.setPhone(req.phone().trim());
        c.setEmail(req.email());
        return toResponse(repository.save(c));
    }

    public void delete(Long id) {
        Customer c = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
        repository.delete(c);
    }

    public void addLoyaltyPoints(LoyaltyPointsMessage msg) {
        if (msg == null || msg.orderCode() == null || msg.phone() == null || msg.amount() == null) {
            log.warn("Bỏ qua thông điệp tích điểm không hợp lệ: {}", msg);
            return;
        }
        if (!processedOrderCodes.add(msg.orderCode())) {
            log.info("Bỏ qua tích điểm trùng lặp cho đơn hàng: {}", msg.orderCode());
            return;
        }
        int earned = msg.amount().divide(BigDecimal.valueOf(10000), 0, RoundingMode.DOWN).intValue();
        if (earned <= 0) {
            return;
        }
        Customer customer = repository.findByPhone(msg.phone().trim())
            .orElseGet(() -> new Customer(
                msg.customerName() != null && !msg.customerName().isBlank() ? msg.customerName().trim() : "Khách hàng mới",
                msg.phone().trim(),
                null
            ));
        int nextPoints = customer.getPoints() + earned;
        customer.setPoints(nextPoints);
        customer.setTier(resolveTier(nextPoints));
        repository.save(customer);
        log.info("Đã cộng {} điểm cho khách {} (tổng: {} điểm, hạng: {}) từ đơn {}",
            earned, customer.getPhone(), nextPoints, customer.getTier(), msg.orderCode());
    }

    private String resolveTier(int points) {
        if (points >= 150) return "Gold";
        if (points >= 50) return "Silver";
        return "Bronze";
    }
}
