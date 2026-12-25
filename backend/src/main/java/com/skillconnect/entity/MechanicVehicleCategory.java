package com.skillconnect.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "mechanic_vehicle_categories",
        uniqueConstraints = @UniqueConstraint(name = "uk_mechanic_category",
                columnNames = {"mechanic_id", "vehicle_category"}))
public class MechanicVehicleCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mechanic_id", nullable = false, foreignKey = @ForeignKey(name = "fk_mvc_mechanic"))
    private MechanicProfile mechanic;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_category", nullable = false, length = 20)
    private VehicleCategory vehicleCategory;

    public MechanicVehicleCategory() {
    }

    public MechanicVehicleCategory(MechanicProfile mechanic, VehicleCategory vehicleCategory) {
        this.mechanic = mechanic;
        this.vehicleCategory = vehicleCategory;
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

    public VehicleCategory getVehicleCategory() {
        return vehicleCategory;
    }

    public void setVehicleCategory(VehicleCategory vehicleCategory) {
        this.vehicleCategory = vehicleCategory;
    }
}
