package com.example.productservice.service;

import com.example.productservice.dto.CategoryRequest;
import com.example.productservice.dto.CategoryResponse;
import com.example.productservice.entity.Category;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository repository;

    public CategoryService(CategoryRepository repository) {
        this.repository = repository;
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getDescription(), c.getIcon(), c.getActive());
    }

    public List<CategoryResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    public CategoryResponse getById(Long id) {
        Category category = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại sản phẩm có ID: " + id));
        return toResponse(category);
    }

    public CategoryResponse create(CategoryRequest request) {
        Category category = new Category(
            request.name().trim(),
            request.description(),
            request.icon() != null && !request.icon().isBlank() ? request.icon() : "🧋"
        );
        if (request.active() != null) {
            category.setActive(request.active());
        }
        return toResponse(repository.save(category));
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại sản phẩm có ID: " + id));
        category.setName(request.name().trim());
        category.setDescription(request.description());
        category.setIcon(request.icon() != null && !request.icon().isBlank() ? request.icon() : category.getIcon());
        if (request.active() != null) {
            category.setActive(request.active());
        }
        return toResponse(repository.save(category));
    }

    public void delete(Long id) {
        Category category = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy loại sản phẩm có ID: " + id));
        repository.delete(category);
    }
}
