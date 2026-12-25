package com.skillconnect.dto.mechanic;

import jakarta.validation.constraints.NotNull;

public class AvailabilityUpdateRequest {

    @NotNull(message = "Availability value is required.")
    private Boolean available;

    public AvailabilityUpdateRequest() {
    }

    public Boolean getAvailable() {
        return available;
    }

    public void setAvailable(Boolean available) {
        this.available = available;
    }
}
