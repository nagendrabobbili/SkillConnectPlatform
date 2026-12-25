package com.skillconnect.dto.customer;

import com.skillconnect.entity.VehicleCategory;
import jakarta.validation.constraints.*;

public class VehicleRequest {

    @NotNull(message = "Vehicle category is required.")
    private VehicleCategory category;

    @NotBlank(message = "Vehicle brand is required.")
    @Size(max = 80, message = "Brand must not exceed 80 characters.")
    private String brand;

    @NotBlank(message = "Vehicle model is required.")
    @Size(max = 80, message = "Model must not exceed 80 characters.")
    private String model;

    @NotBlank(message = "Registration number is required.")
    @Size(max = 40, message = "Registration number must not exceed 40 characters.")
    private String registrationNumber;

    @Min(value = 1970, message = "Please enter a valid manufacture year.")
    @Max(value = 2030, message = "Please enter a valid manufacture year.")
    private Integer manufactureYear;

    public VehicleRequest() {
    }

    public VehicleCategory getCategory() {
        return category;
    }

    public void setCategory(VehicleCategory category) {
        this.category = category;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public Integer getManufactureYear() {
        return manufactureYear;
    }

    public void setManufactureYear(Integer manufactureYear) {
        this.manufactureYear = manufactureYear;
    }
}
