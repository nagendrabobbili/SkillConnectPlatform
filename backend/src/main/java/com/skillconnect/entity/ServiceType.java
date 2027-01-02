package com.skillconnect.entity;

/**
 * Supported local service categories across SkillConnect v2.
 * Preserves Two Wheeler & Four Wheeler mechanics while expanding to home/on-site services.
 */
public enum ServiceType {
    TWO_WHEELER_MECHANIC("Two Wheeler Mechanic", "Bikes and scooters repair & servicing", true, VehicleCategory.TWO_WHEELER),
    FOUR_WHEELER_MECHANIC("Four Wheeler Mechanic", "Cars and SUVs diagnostics & servicing", true, VehicleCategory.FOUR_WHEELER),
    PLUMBING("Plumbing", "Pipe leaks, taps, motors & water tank repairs", false, null),
    ELECTRICAL("Electrical", "Wiring, switches, MCB, fans & inverters", false, null),
    CARPENTRY("Carpentry", "Doors, locks, furniture & woodwork fixes", false, null),
    AC_APPLIANCE_REPAIR("AC & Appliance Repair", "AC, fridge, washing machine & geyser service", false, null),
    HOME_CLEANING("Home Cleaning", "Deep cleaning, bathroom & kitchen sanitization", false, null),
    PAINTING("Painting", "Interior/exterior wall painting & touch-ups", false, null);

    private final String displayName;
    private final String description;
    private final boolean vehicleRelated;
    private final VehicleCategory linkedVehicleCategory;

    ServiceType(String displayName, String description, boolean vehicleRelated, VehicleCategory linkedVehicleCategory) {
        this.displayName = displayName;
        this.description = description;
        this.vehicleRelated = vehicleRelated;
        this.linkedVehicleCategory = linkedVehicleCategory;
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

    public VehicleCategory getLinkedVehicleCategory() {
        return linkedVehicleCategory;
    }

    public static ServiceType fromVehicleCategory(VehicleCategory category) {
        if (category == VehicleCategory.TWO_WHEELER) return TWO_WHEELER_MECHANIC;
        if (category == VehicleCategory.FOUR_WHEELER) return FOUR_WHEELER_MECHANIC;
        return null;
    }
}
