
package com.stockflow.service;

import com.stockflow.dto.CreateProductRequest;
import com.stockflow.dto.ProductResponse;
import com.stockflow.dto.UpdateProductRequest;
import com.stockflow.entity.Product;
import com.stockflow.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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

        UUID organizationId = organizationContextService.getCurrentOrganizationId();

        String sku = request.sku().trim();

        if (productRepository.existsBySkuAndOrganization_Id(
                sku, organizationId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "SKU already exists");
        }

        Product product = new Product();
        product.setName(request.name().trim());
        product.setSku(sku);
        product.setDescription(request.description());
        product.setQuantity(request.quantity());
        product.setUnitPrice(request.unitPrice());

        // Organization is always derived from the authenticated user.
        product.setOrganization(
                organizationContextService.getOrganizationReference(organizationId));

        return toResponse(productRepository.save(product));
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {

        UUID organizationId = organizationContextService.getCurrentOrganizationId();

        return productRepository.findAllByOrganization_Id(organizationId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProduct(UUID productId) {

        UUID organizationId = organizationContextService.getCurrentOrganizationId();

        Product product = findOwnedProduct(productId, organizationId);

        return toResponse(product);
    }

    @Transactional
    public ProductResponse updateProduct(
            UUID productId,
            UpdateProductRequest request) {

        UUID organizationId = organizationContextService.getCurrentOrganizationId();

        Product product = findOwnedProduct(productId, organizationId);

        String sku = request.sku().trim();

        boolean skuUsed = productRepository
                .existsBySkuAndOrganization_Id(sku, organizationId);

        if (skuUsed && !product.getSku().equals(sku)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "SKU already exists");
        }

        product.setName(request.name().trim());
        product.setSku(sku);
        product.setDescription(request.description());
        product.setQuantity(request.quantity());
        product.setUnitPrice(request.unitPrice());

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(UUID productId) {

        UUID organizationId = organizationContextService.getCurrentOrganizationId();

        Product product = findOwnedProduct(productId, organizationId);

        productRepository.delete(product);
    }

    private Product findOwnedProduct(UUID productId, UUID organizationId) {

        return productRepository
                .findByIdAndOrganization_Id(productId, organizationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    private ProductResponse toResponse(Product product) {

        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getDescription(),
                product.getQuantity(),
                product.getUnitPrice(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}
