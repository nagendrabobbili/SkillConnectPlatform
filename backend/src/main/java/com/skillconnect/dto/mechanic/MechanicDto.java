package com.skillconnect.dto.mechanic;

import com.skillconnect.entity.MechanicApprovalStatus;
import com.skillconnect.entity.ServiceType;
import com.skillconnect.entity.VehicleCategory;

import java.time.LocalDateTime;
import java.util.List;

public class MechanicDto {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private int experienceYears;
    private String specialization;
    private String bio;
    private String workshopName;
    private String workshopAddress;
    private String city;
    private Double latitude;
    private Double longitude;
    private boolean available;
    private boolean active;
    private MechanicApprovalStatus approvalStatus;
    private String adminRemarks;
    private double averageRating;
    private int totalReviews;
    private List<VehicleCategory> supportedCategories;
    private List<ServiceType> serviceTypes;
    private LocalDateTime createdAt;

    public MechanicDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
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

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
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

    public List<VehicleCategory> getSupportedCategories() {
        return supportedCategories;
    }

    public void setSupportedCategories(List<VehicleCategory> supportedCategories) {
        this.supportedCategories = supportedCategories;
    }

    public List<ServiceType> getServiceTypes() {
        return serviceTypes;
    }

    public void setServiceTypes(List<ServiceType> serviceTypes) {
        this.serviceTypes = serviceTypes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
