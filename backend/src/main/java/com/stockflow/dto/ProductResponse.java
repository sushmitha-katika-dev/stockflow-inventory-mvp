package com.stockflow.dto;

import com.stockflow.entity.Product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ProductResponse(
        UUID id,
        String name,
        String sku,
        String description,
        int quantity,
        BigDecimal costPrice,
        BigDecimal sellingPrice,
        BigDecimal unitPrice,
        Integer lowStockThreshold,
        int effectiveLowStockThreshold,
        String lastUpdatedBy,
        String lastStockNote,
        Instant createdAt,
        Instant updatedAt) {

    public static ProductResponse from(Product product, int defaultLowStockThreshold) {
        // Keep legacy unitPrice rows working while preserving null when sellingPrice is intentionally omitted.
        BigDecimal resolvedSellingPrice = product.getSellingPrice();
        if (resolvedSellingPrice == null
                && product.getCostPrice() == null
                && product.getUnitPrice() != null
                && product.getUnitPrice().compareTo(BigDecimal.ZERO) > 0) {
            resolvedSellingPrice = product.getUnitPrice();
        }
        int effectiveThreshold = product.getLowStockThreshold() != null
                ? product.getLowStockThreshold()
                : defaultLowStockThreshold;

        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getDescription(),
                product.getQuantity(),
                product.getCostPrice(),
                resolvedSellingPrice,
                product.getUnitPrice(),
                product.getLowStockThreshold(),
                effectiveThreshold,
                product.getLastUpdatedBy(),
                product.getLastStockNote(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}
