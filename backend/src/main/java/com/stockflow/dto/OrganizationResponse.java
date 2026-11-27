package com.stockflow.dto;

import java.time.Instant;
import java.util.UUID;

public record OrganizationResponse(UUID id, String name, Instant createdAt) {// public OrganisationResponse {} //No need
                                                                             // for setters for records

}
