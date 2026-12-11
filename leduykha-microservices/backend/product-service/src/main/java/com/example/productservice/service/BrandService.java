package com.example.productservice.service;

import com.example.productservice.dto.BrandRequest;
import com.example.productservice.dto.BrandResponse;
import com.example.productservice.entity.Brand;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.BrandRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BrandService {

    private final BrandRepository repository;

    public BrandService(BrandRepository repository) {
        this.repository = repository;
    }

    private BrandResponse toResponse(Brand b) {
        return new BrandResponse(b.getId(), b.getName(), b.getOrigin(), b.getDescription());
    }

    public List<BrandResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public BrandResponse getById(Long id) {
        Brand brand = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu có ID: " + id));
        return toResponse(brand);
    }

    public BrandResponse create(BrandRequest request) {
        Brand brand = new Brand(request.name().trim(), request.origin(), request.description());
        return toResponse(repository.save(brand));
    }

    public BrandResponse update(Long id, BrandRequest request) {
        Brand brand = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu có ID: " + id));
        brand.setName(request.name().trim());
        brand.setOrigin(request.origin());
        brand.setDescription(request.description());
        return toResponse(repository.save(brand));
    }

    public void delete(Long id) {
        Brand brand = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thương hiệu có ID: " + id));
        repository.delete(brand);
    }
}
