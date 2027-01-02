package com.skillconnect.dto.booking;

import com.skillconnect.entity.ServiceMode;
import com.skillconnect.entity.ServiceType;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public class BookingCreateRequest {

    @NotNull(message = "Please select a service provider.")
    private Long mechanicId;

    // Required only for vehicle mechanic bookings; optional for home services (plumbing, electrical, etc.)
    private Long vehicleId;

    private ServiceType serviceType;

    @NotNull(message = "Please choose Home Service or Workshop Service.")
    private ServiceMode serviceMode;

    @NotBlank(message = "Please describe the problem or service needed.")
    @Size(max = 2000, message = "Problem description must not exceed 2000 characters.")
    private String problemDescription;

    @NotNull(message = "Please choose a preferred service date.")
    @FutureOrPresent(message = "Service date cannot be in the past.")
    private LocalDate scheduledDate;

    @NotNull(message = "Please choose a preferred service time.")
    private LocalTime scheduledTime;

    @Size(max = 255, message = "Service address must not exceed 255 characters.")
    private String serviceAddress;

    private Double serviceLatitude;
    private Double serviceLongitude;

    public BookingCreateRequest() {
    }

    public Long getMechanicId() {
        return mechanicId;
    }

    public void setMechanicId(Long mechanicId) {
        this.mechanicId = mechanicId;
    }

    public Long getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(Long vehicleId) {
        this.vehicleId = vehicleId;
    }

    public ServiceType getServiceType() {
        return serviceType;
    }

    public void setServiceType(ServiceType serviceType) {
        this.serviceType = serviceType;
    }

    public ServiceMode getServiceMode() {
        return serviceMode;
    }

    public void setServiceMode(ServiceMode serviceMode) {
        this.serviceMode = serviceMode;
    }

    public String getProblemDescription() {
        return problemDescription;
    }

    public void setProblemDescription(String problemDescription) {
        this.problemDescription = problemDescription;
    }

    public LocalDate getScheduledDate() {
        return scheduledDate;
    }

    public void setScheduledDate(LocalDate scheduledDate) {
        this.scheduledDate = scheduledDate;
    }

    public LocalTime getScheduledTime() {
        return scheduledTime;
    }

    public void setScheduledTime(LocalTime scheduledTime) {
        this.scheduledTime = scheduledTime;
    }

    public String getServiceAddress() {
        return serviceAddress;
    }

    public void setServiceAddress(String serviceAddress) {
        this.serviceAddress = serviceAddress;
    }

    public Double getServiceLatitude() {
        return serviceLatitude;
    }

    public void setServiceLatitude(Double serviceLatitude) {
        this.serviceLatitude = serviceLatitude;
    }

    public Double getServiceLongitude() {
        return serviceLongitude;
    }

    public void setServiceLongitude(Double serviceLongitude) {
        this.serviceLongitude = serviceLongitude;
    }
}
