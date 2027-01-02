package com.skillconnect.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "provider_service_categories",
        uniqueConstraints = @UniqueConstraint(name = "uk_provider_service_type",
                columnNames = {"mechanic_id", "service_type"}))
public class ProviderServiceCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mechanic_id", nullable = false, foreignKey = @ForeignKey(name = "fk_psc_mechanic"))
    private MechanicProfile mechanic;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_type", nullable = false, length = 40)
    private ServiceType serviceType;

    public ProviderServiceCategory() {
    }

    public ProviderServiceCategory(MechanicProfile mechanic, ServiceType serviceType) {
        this.mechanic = mechanic;
        this.serviceType = serviceType;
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

    public ServiceType getServiceType() {
        return serviceType;
    }

    public void setServiceType(ServiceType serviceType) {
        this.serviceType = serviceType;
    }
}
