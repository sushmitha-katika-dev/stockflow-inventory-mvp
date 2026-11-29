package com.stockflow.service;

import com.stockflow.dto.AdjustStockRequest;
import com.stockflow.dto.CreateProductRequest;
import com.stockflow.dto.ProductResponse;
import com.stockflow.dto.UpdateProductRequest;
import com.stockflow.entity.AppUser;
import com.stockflow.entity.Organization;
import com.stockflow.entity.Product;
import com.stockflow.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final OrganizationContextService organizationContextService;

    public ProductService(
            ProductRepository productRepository,
            OrganizationContextService organizationContextService) {
        this.productRepository = productRepository;
        this.organizationContextService = organizationContextService;
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        AppUser currentUser = organizationContextService.getCurrentUser();
        Organization organization = currentUser.getOrganization();
        UUID organizationId = organization.getId();
        String sku = request.sku().trim();

        if (productRepository.existsBySkuAndOrganization_Id(sku, organizationId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }

        Product product = new Product();
        // Organization is always derived from the authenticated user.
        product.setOrganization(organizationContextService.getOrganizationReference(organizationId));
        applyProductFields(
                product,
                request.name(),
                sku,
                request.description(),
                request.quantity(),
                request.costPrice(),
                request.sellingPrice(),
                request.unitPrice(),
                request.lowStockThreshold(),
                currentUser.getEmail());

        return ProductResponse.from(
                productRepository.save(product),
                organization.getEffectiveDefaultLowStockThreshold());
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        Organization organization = organizationContextService.getCurrentOrganization();
        int defaultThreshold = organization.getEffectiveDefaultLowStockThreshold();

        return productRepository.findAllByOrganization_Id(organization.getId())
                .stream()
                .map(product -> ProductResponse.from(product, defaultThreshold))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProduct(UUID productId) {
        Organization organization = organizationContextService.getCurrentOrganization();
        Product product = findOwnedProduct(productId, organization.getId());

        return ProductResponse.from(product, organization.getEffectiveDefaultLowStockThreshold());
    }

    @Transactional
    public ProductResponse updateProduct(UUID productId, UpdateProductRequest request) {
        AppUser currentUser = organizationContextService.getCurrentUser();
        Organization organization = currentUser.getOrganization();
        UUID organizationId = organization.getId();
        Product product = findOwnedProduct(productId, organizationId);

        String sku = request.sku().trim();
        boolean skuUsed = productRepository.existsBySkuAndOrganization_Id(sku, organizationId);
        if (skuUsed && !product.getSku().equals(sku)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "SKU already exists");
        }

        applyProductFields(
                product,
                request.name(),
                sku,
                request.description(),
                request.quantity(),
                request.costPrice(),
                request.sellingPrice(),
                request.unitPrice(),
                request.lowStockThreshold(),
                currentUser.getEmail());

        return ProductResponse.from(
                productRepository.save(product),
                organization.getEffectiveDefaultLowStockThreshold());
    }

    @Transactional
    public ProductResponse adjustStock(UUID productId, AdjustStockRequest request) {
        if (request.delta() == 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Stock change must be non-zero");
        }

        AppUser currentUser = organizationContextService.getCurrentUser();
        Organization organization = currentUser.getOrganization();
        Product product = findOwnedProduct(productId, organization.getId());

        int updatedQuantity = product.getQuantity() + request.delta();
        if (updatedQuantity < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Stock quantity cannot drop below zero");
        }

        product.setQuantity(updatedQuantity);
        product.setLastUpdatedBy(currentUser.getEmail());
        product.setLastStockNote(
                request.note() != null && !request.note().trim().isEmpty()
                        ? request.note().trim()
                        : null);

        return ProductResponse.from(
                productRepository.save(product),
                organization.getEffectiveDefaultLowStockThreshold());
    }

    @Transactional
    public void deleteProduct(UUID productId) {
        UUID organizationId = organizationContextService.getCurrentOrganizationId();
        Product product = findOwnedProduct(productId, organizationId);
        productRepository.delete(product);
    }

    private void applyProductFields(
            Product product,
            String name,
            String sku,
            String description,
            int quantity,
            BigDecimal costPrice,
            BigDecimal sellingPrice,
            BigDecimal unitPrice,
            Integer lowStockThreshold,
            String updatedBy) {

        BigDecimal resolvedSellingPrice = sellingPrice != null ? sellingPrice : unitPrice;
        // Keep unitPrice populated because existing PostgreSQL column has NOT NULL constraint.
        BigDecimal resolvedUnitPrice = resolvedSellingPrice != null
                ? resolvedSellingPrice
                : (costPrice != null ? costPrice : BigDecimal.ZERO);

        product.setName(name.trim());
        product.setSku(sku);
        product.setDescription(description != null && !description.trim().isEmpty() ? description.trim() : null);
        product.setQuantity(quantity);
        product.setCostPrice(costPrice);
        product.setSellingPrice(resolvedSellingPrice);
        product.setUnitPrice(resolvedUnitPrice);
        product.setLowStockThreshold(lowStockThreshold);
        product.setLastUpdatedBy(updatedBy);
    }

    private Product findOwnedProduct(UUID productId, UUID organizationId) {
        return productRepository
                .findByIdAndOrganization_Id(productId, organizationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }
}
