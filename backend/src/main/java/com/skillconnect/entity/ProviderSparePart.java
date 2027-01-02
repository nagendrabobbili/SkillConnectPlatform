package com.skillconnect.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "provider_spare_parts",
        indexes = @Index(name = "idx_spare_parts_mechanic", columnList = "mechanic_id"))
public class ProviderSparePart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mechanic_id", nullable = false, foreignKey = @ForeignKey(name = "fk_spare_part_mechanic"))
    private MechanicProfile mechanic;

    @Column(name = "part_name", nullable = false, length = 120)
    private String partName;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_type", length = 40)
    private ServiceType serviceType;

    @Column(name = "in_stock", nullable = false)
    private boolean inStock = true;

    @Column(name = "estimated_price")
    private Double estimatedPrice;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public ProviderSparePart() {
    }

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public MechanicProfile getMechanic() {
        return mechanic;
    }

    public void setMechanic(MechanicProfile mechanic) {
        this.mechanic = mechanic;
    }

    public String getPartName() {
        return partName;
    }

    public void setPartName(String partName) {
        this.partName = partName;
    }

    public ServiceType getServiceType() {
        return serviceType;
    }

    public void setServiceType(ServiceType serviceType) {
        this.serviceType = serviceType;
    }

    public boolean isInStock() {
        return inStock;
    }

    public void setInStock(boolean inStock) {
        this.inStock = inStock;
    }

    public Double getEstimatedPrice() {
        return estimatedPrice;
    }

    public void setEstimatedPrice(Double estimatedPrice) {
        this.estimatedPrice = estimatedPrice;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
