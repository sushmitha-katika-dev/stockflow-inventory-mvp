
package com.stockflow.repository;

import com.stockflow.entity.Product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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

    @Query("""
                SELECT COALESCE(SUM(p.quantity), 0)
                FROM Product p
                WHERE p.organization.id = :organizationId
            """)
    Long getTotalUnits(@Param("organizationId") UUID organizationId);

    @Query("""
                SELECT COALESCE(SUM(COALESCE(p.sellingPrice, p.unitPrice, 0) * p.quantity), 0)
                FROM Product p
                WHERE p.organization.id = :organizationId
            """)
    java.math.BigDecimal getTotalInventoryValue(
            @Param("organizationId") UUID organizationId);

    @Query("""
                SELECT p
                FROM Product p
                WHERE p.organization.id = :organizationId
                  AND p.quantity <= COALESCE(p.lowStockThreshold, :defaultThreshold)
                ORDER BY p.quantity ASC, p.name ASC
            """)
    List<Product> findLowStockProducts(
            @Param("organizationId") UUID organizationId,
            @Param("defaultThreshold") int defaultThreshold);

}
