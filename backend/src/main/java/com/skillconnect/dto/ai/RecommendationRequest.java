package com.skillconnect.dto.ai;

import com.skillconnect.entity.ServiceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RecommendationRequest {

    @NotBlank(message = "Please describe or speak your problem.")
    @Size(max = 2000)
    private String problemDescription;

    private ServiceType preferredServiceType;
    private String city;
    private Double latitude;
    private Double longitude;
    private Double maxDistanceKm = 50.0;

    public RecommendationRequest() {
    }

    public String getProblemDescription() {
        return problemDescription;
    }

    public void setProblemDescription(String problemDescription) {
        this.problemDescription = problemDescription;
    }

    public ServiceType getPreferredServiceType() {
        return preferredServiceType;
    }

    public void setPreferredServiceType(ServiceType preferredServiceType) {
        this.preferredServiceType = preferredServiceType;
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

    public Double getMaxDistanceKm() {
        return maxDistanceKm;
    }

    public void setMaxDistanceKm(Double maxDistanceKm) {
        this.maxDistanceKm = maxDistanceKm;
    }
}
