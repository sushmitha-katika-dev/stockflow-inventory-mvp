package com.stockflow.service;

import com.stockflow.dto.DashboardResponse;
import com.stockflow.dto.ProductResponse;
import com.stockflow.entity.Organization;
import com.stockflow.repository.ProductRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class DashboardService {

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
        Organization organization = organizationContextService.getCurrentOrganization();
        UUID organizationId = organization.getId();
        int defaultThreshold = organization.getEffectiveDefaultLowStockThreshold();

        long totalProducts = productRepository.countByOrganization_Id(organizationId);
        Long totalUnits = productRepository.getTotalUnits(organizationId);
        BigDecimal inventoryValue = productRepository.getTotalInventoryValue(organizationId);

        List<ProductResponse> lowStockProducts = productRepository
                .findLowStockProducts(organizationId, defaultThreshold)
                .stream()
                .map(product -> ProductResponse.from(product, defaultThreshold))
                .toList();

        return new DashboardResponse(
                totalProducts,
                totalUnits != null ? totalUnits : 0L,
                inventoryValue != null ? inventoryValue : BigDecimal.ZERO,
                defaultThreshold,
                lowStockProducts.size(),
                lowStockProducts);
    }
}
