package com.skillconnect.dto.common;

public class ServiceCategoryDto {
    private String code;
    private String displayName;
    private String description;
    private boolean vehicleRelated;

    public ServiceCategoryDto() {
    }

    public ServiceCategoryDto(String code, String displayName, String description, boolean vehicleRelated) {
        this.code = code;
        this.displayName = displayName;
        this.description = description;
        this.vehicleRelated = vehicleRelated;
    }

    public String getCode() {
        return code;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getDescription() {
        return description;
    }

    public boolean isVehicleRelated() {
        return vehicleRelated;
    }
}
