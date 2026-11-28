package com.stockflow.service;

import com.stockflow.dto.DashboardResponse;
import com.stockflow.dto.ProductResponse;
import com.stockflow.entity.Product;
import com.stockflow.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class DashboardService {

    private static final int LOW_STOCK_THRESHOLD = 5;

    private final ProductRepository productRepository;
    private final OrganizationContextService organizationContextService;

    public DashboardService(
            ProductRepository productRepository,
            OrganizationContextService organizationContextService) {
        this.productRepository = productRepository;
        this.organizationContextService = organizationContextService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {

        UUID organizationId = organizationContextService.getCurrentOrganizationId();

        long totalProducts = productRepository.countByOrganization_Id(organizationId);

        Long totalUnits = productRepository.getTotalUnits(organizationId);

        var inventoryValue = productRepository.getTotalInventoryValue(organizationId);

        List<Product> lowStock = productRepository.findAllByOrganization_IdAndQuantityLessThanEqual(
                organizationId, LOW_STOCK_THRESHOLD);

        List<ProductResponse> lowStockProducts = lowStock.stream()
                .map(this::toResponse)
                .toList();

        return new DashboardResponse(
                totalProducts,
                totalUnits,
                inventoryValue,
                lowStockProducts.size(),
                lowStockProducts);
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getDescription(),
                product.getQuantity(),
                product.getUnitPrice(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}