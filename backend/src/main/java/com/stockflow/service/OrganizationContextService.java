
package com.stockflow.service;

import com.stockflow.entity.AppUser;
import com.stockflow.entity.Organization;
import com.stockflow.repository.OrganizationRepository;
import com.stockflow.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class OrganizationContextService {

    private final UserRepository userRepository;
    private final CurrentUserService currentUserService;
    private final OrganizationRepository organizationRepository;

    public OrganizationContextService(
            UserRepository userRepository,
            CurrentUserService currentUserService,
            OrganizationRepository organizationRepository) {
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
        this.organizationRepository = organizationRepository;
    }

    @Transactional(readOnly = true)
    public AppUser getCurrentUser() {
        UUID userId = currentUserService.getCurrentUserId();

        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("User not found"));
    }

    @Transactional(readOnly = true)
    public UUID getCurrentOrganizationId() {
        return getCurrentUser().getOrganization().getId();
    }

    @Transactional(readOnly = true)
    public Organization getCurrentOrganization() {
        return getCurrentUser().getOrganization();
    }

    @Transactional(readOnly = true)
    public int getDefaultLowStockThreshold() {
        return getCurrentOrganization().getEffectiveDefaultLowStockThreshold();
    }

    public Organization getOrganizationReference(UUID organizationId) {
        return organizationRepository.getReferenceById(organizationId);
    }

}
