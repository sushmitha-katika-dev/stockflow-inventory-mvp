package com.stockflow.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record UpdateSettingsRequest(
        @NotNull(message = "Default low stock threshold is required")
        @Min(value = 0, message = "Default low stock threshold must be 0 or greater")
        Integer defaultLowStockThreshold) {
}
