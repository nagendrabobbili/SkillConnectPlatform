package com.skillconnect.dto.mechanic;

import com.skillconnect.entity.ServiceType;
import com.skillconnect.entity.VehicleCategory;
import jakarta.validation.constraints.*;

import java.util.Set;

public class MechanicProfileUpdateRequest {

    @NotBlank(message = "Full name is required.")
    @Size(max = 120)
    private String fullName;

    @NotBlank(message = "Phone number is required.")
    @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Please enter a valid phone number.")
    private String phone;

    @NotNull(message = "Experience years is required.")
    @Min(0)
    @Max(60)
    private Integer experienceYears;

    @NotBlank(message = "Specialization is required.")
    @Size(max = 160)
    private String specialization;

    @Size(max = 1500)
    private String bio;

    @Size(max = 160)
    private String workshopName;

    @NotBlank(message = "Workshop address is required.")
    @Size(max = 255)
    private String workshopAddress;

    @NotBlank(message = "City is required.")
    @Size(max = 100)
    private String city;

    private Double latitude;
    private Double longitude;

    private Set<VehicleCategory> supportedCategories;

    private Set<ServiceType> serviceTypes;

    public MechanicProfileUpdateRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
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

    public Set<VehicleCategory> getSupportedCategories() {
        return supportedCategories;
    }

    public void setSupportedCategories(Set<VehicleCategory> supportedCategories) {
        this.supportedCategories = supportedCategories;
    }

    public Set<ServiceType> getServiceTypes() {
        return serviceTypes;
    }

    public void setServiceTypes(Set<ServiceType> serviceTypes) {
        this.serviceTypes = serviceTypes;
    }
}
