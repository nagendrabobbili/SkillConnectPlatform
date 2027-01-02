package com.skillconnect.dto.mechanic;

import com.skillconnect.entity.ServiceType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SparePartRequest {

    @NotBlank(message = "Part or material name is required.")
    @Size(max = 120, message = "Part name must not exceed 120 characters.")
    private String partName;

    private ServiceType serviceType;

    private boolean inStock = true;

    @DecimalMin(value = "0.0", message = "Estimated price cannot be negative.")
    private Double estimatedPrice;

    public SparePartRequest() {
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
}
