package com.skillconnect.dto.auth;

import com.skillconnect.entity.ServiceType;
import com.skillconnect.entity.VehicleCategory;
import jakarta.validation.constraints.*;

import java.util.Set;

public class MechanicRegisterRequest {

    @NotBlank(message = "Full name is required.")
    @Size(max = 120, message = "Full name must not exceed 120 characters.")
    private String fullName;

    @Email(message = "Please enter a valid email address.")
    @Size(max = 160, message = "Email must not exceed 160 characters.")
    private String email;

    @NotBlank(message = "Phone number is required.")
    @Pattern(regexp = "^[0-9+\\-\\s]{8,20}$", message = "Please enter a valid phone number.")
    private String phone;

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters.")
    private String password;

    @NotNull(message = "Years of experience is required.")
    @Min(value = 0, message = "Experience cannot be negative.")
    @Max(value = 60, message = "Experience seems invalid.")
    private Integer experienceYears;

    @NotBlank(message = "Specialization is required.")
    @Size(max = 160, message = "Specialization must not exceed 160 characters.")
    private String specialization;

    private Set<VehicleCategory> supportedCategories;

    // v2: supports all local services (mechanics + plumbing, electrical, carpentry, etc.)
    private Set<ServiceType> serviceTypes;

    @Size(max = 160, message = "Workshop name must not exceed 160 characters.")
    private String workshopName;

    @NotBlank(message = "Workshop address is required.")
    @Size(max = 255, message = "Workshop address must not exceed 255 characters.")
    private String workshopAddress;

    @NotBlank(message = "City is required.")
    @Size(max = 100, message = "City must not exceed 100 characters.")
    private String city;

    private Double latitude;
    private Double longitude;

    @Size(max = 1500, message = "Profile bio must not exceed 1500 characters.")
    private String bio;

    public MechanicRegisterRequest() {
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

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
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

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }
}
