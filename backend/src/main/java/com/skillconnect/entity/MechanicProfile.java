package com.skillconnect.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "mechanic_profiles",
        uniqueConstraints = @UniqueConstraint(name = "uk_mechanic_profiles_user", columnNames = "user_id"),
        indexes = {
                @Index(name = "idx_mechanic_city", columnList = "city"),
                @Index(name = "idx_mechanic_approval_available", columnList = "approval_status, available")
        })
public class MechanicProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, foreignKey = @ForeignKey(name = "fk_mechanic_profiles_user"))
    private User user;

    @Column(name = "experience_years", nullable = false)
    private int experienceYears = 0;

    @Column(nullable = false, length = 160)
    private String specialization;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(name = "workshop_name", length = 160)
    private String workshopName;

    @Column(name = "workshop_address", nullable = false, length = 255)
    private String workshopAddress;

    @Column(nullable = false, length = 100)
    private String city;

    private Double latitude;

    private Double longitude;

    @Column(nullable = false)
    private boolean available = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "approval_status", nullable = false, length = 30)
    private MechanicApprovalStatus approvalStatus = MechanicApprovalStatus.PENDING_APPROVAL;

    @Column(name = "admin_remarks", columnDefinition = "TEXT")
    private String adminRemarks;

    @Column(name = "average_rating", nullable = false)
    private double averageRating = 0.0;

    @Column(name = "total_reviews", nullable = false)
    private int totalReviews = 0;

    @OneToMany(mappedBy = "mechanic", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<MechanicVehicleCategory> supportedCategories = new ArrayList<>();

    @OneToMany(mappedBy = "mechanic", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<ProviderServiceCategory> serviceTypes = new LinkedHashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public MechanicProfile() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public void addSupportedCategory(VehicleCategory category) {
        MechanicVehicleCategory mapping = new MechanicVehicleCategory(this, category);
        this.supportedCategories.add(mapping);
    }

    public void addServiceType(ServiceType serviceType) {
        if (serviceType == null) return;
        boolean exists = this.serviceTypes.stream().anyMatch(s -> s.getServiceType() == serviceType);
        if (!exists) {
            this.serviceTypes.add(new ProviderServiceCategory(this, serviceType));
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public int getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(int experienceYears) {
        this.experienceYears = experienceYears;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getWorkshopName() {
        return workshopName;
    }

    public void setWorkshopName(String workshopName) {
        this.workshopName = workshopName;
    }

    public String getWorkshopAddress() {
        return workshopAddress;
    }

    public void setWorkshopAddress(String workshopAddress) {
        this.workshopAddress = workshopAddress;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public MechanicApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(MechanicApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public int getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(int totalReviews) {
        this.totalReviews = totalReviews;
    }

    public List<MechanicVehicleCategory> getSupportedCategories() {
        return supportedCategories;
    }

    public void setSupportedCategories(List<MechanicVehicleCategory> supportedCategories) {
        this.supportedCategories = supportedCategories;
    }

    public Set<ProviderServiceCategory> getServiceTypes() {
        return serviceTypes;
    }

    public void setServiceTypes(Set<ProviderServiceCategory> serviceTypes) {
        this.serviceTypes = serviceTypes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}
