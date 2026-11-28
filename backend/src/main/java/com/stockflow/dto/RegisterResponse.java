
package com.stockflow.dto;

import java.util.UUID;

public record RegisterResponse(
        UUID userId,
        String fullName,
        String email,
        String role,
        UUID organizationId,
        String organizationName) {
}
