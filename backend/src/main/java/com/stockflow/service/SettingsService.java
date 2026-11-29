package com.stockflow.service;

import com.stockflow.dto.SettingsResponse;
import com.stockflow.dto.UpdateSettingsRequest;
import com.stockflow.entity.Organization;
import com.stockflow.repository.OrganizationRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages organization-scoped global inventory settings.
 */
@Service
public class SettingsService {

    private final OrganizationContextService organizationContextService;
    private final OrganizationRepository organizationRepository;

    public SettingsService(
            OrganizationContextService organizationContextService,
            OrganizationRepository organizationRepository) {
        this.organizationContextService = organizationContextService;
        this.organizationRepository = organizationRepository;
    }

    @Transactional(readOnly = true)
    public SettingsResponse getSettings() {
        return new SettingsResponse(organizationContextService.getDefaultLowStockThreshold());
    }

    @Transactional
    public SettingsResponse updateSettings(UpdateSettingsRequest request) {
        Organization organization = organizationContextService.getCurrentOrganization();
        organization.setDefaultLowStockThreshold(request.defaultLowStockThreshold());
        Organization saved = organizationRepository.save(organization);
        return new SettingsResponse(saved.getEffectiveDefaultLowStockThreshold());
    }
}
