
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
    public UUID getCurrentOrganizationId() {

        UUID userId = currentUserService.getCurrentUserId();

        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        return user.getOrganization().getId();
    }

    public Organization getOrganizationReference(UUID organizationId) {
        return organizationRepository.getReferenceById(organizationId);
    }

}
