package com.stockflow.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdjustStockRequest(
        @NotNull(message = "Stock change amount is required") Integer delta,
        @Size(max = 255) String note) {
}
