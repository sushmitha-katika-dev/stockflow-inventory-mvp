package com.stockflow.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "organizations")
public class Organization {

    public static final int DEFAULT_LOW_STOCK_THRESHOLD = 5;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "default_low_stock_threshold", columnDefinition = "integer default 5")
    private Integer defaultLowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public Organization() {

    }

    public Organization(String name) {
        this.name = name;
        this.defaultLowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD;
    }

    @PrePersist
    public void onCreate() {
        this.createdAt = Instant.now();
        if (this.defaultLowStockThreshold == null) {
            this.defaultLowStockThreshold = DEFAULT_LOW_STOCK_THRESHOLD;
        }
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getEffectiveDefaultLowStockThreshold() {
        return defaultLowStockThreshold != null
                ? defaultLowStockThreshold
                : DEFAULT_LOW_STOCK_THRESHOLD;
    }

    public Integer getDefaultLowStockThreshold() {
        return defaultLowStockThreshold;
    }

    public void setDefaultLowStockThreshold(Integer defaultLowStockThreshold) {
        this.defaultLowStockThreshold = defaultLowStockThreshold;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

}
