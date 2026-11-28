package com.stockflow.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        long totalProducts,
        long totalUnits,
        BigDecimal totalInventoryValue,
        long lowStockCount,
        List<ProductResponse> lowStockProducts) {
}