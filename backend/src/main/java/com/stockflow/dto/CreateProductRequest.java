
package com.stockflow.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record CreateProductRequest(

                @NotBlank @Size(max = 120) String name,

                @NotBlank @Size(max = 50) String sku,

                @Size(max = 500) String description,

                @Min(0) int quantity,

                @NotNull @DecimalMin("0.0") BigDecimal unitPrice) {
}
