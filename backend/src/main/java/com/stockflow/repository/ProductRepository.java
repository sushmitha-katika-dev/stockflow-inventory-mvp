
package com.stockflow.repository;

import com.stockflow.entity.Product;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID> {

    // Fetch products belonging to a particular organization
    List<Product> findAllByOrganization_Id(UUID organizationId);

    // Fetch a product only if it belongs to that organization
    Optional<Product> findByIdAndOrganization_Id(
            UUID productId,
            UUID organizationId);

    // Check SKU uniqueness within an organization
    boolean existsBySkuAndOrganization_Id(
            String sku,
            UUID organizationId);

    // Count products belonging to an organization
    long countByOrganization_Id(UUID organizationId);
}
