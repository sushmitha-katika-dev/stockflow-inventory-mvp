
package com.stockflow.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ProductResponse(
                UUID id,
                String name,
                String sku,
                String description,
                int quantity,
                BigDecimal unitPrice,
                Instant createdAt,
                Instant updatedAt) {
}
