package com.skillconnect.service;

import com.skillconnect.dto.admin.AdminCustomerDto;
import com.skillconnect.dto.auth.UserSummaryDto;
import com.skillconnect.dto.booking.BookingDto;
import com.skillconnect.dto.customer.CustomerProfileDto;
import com.skillconnect.dto.customer.VehicleDto;
import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.dto.mechanic.SparePartDto;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.*;

import java.util.List;

public final class DtoMapper {

    private DtoMapper() {
    }

    public static UserSummaryDto toUserSummary(User user, Long profileId, MechanicApprovalStatus approvalStatus) {
        UserSummaryDto dto = new UserSummaryDto();
        dto.setId(user.getId());
        dto.setProfileId(profileId);
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());
        dto.setApprovalStatus(approvalStatus);
        return dto;
    }

    public static CustomerProfileDto toCustomerProfileDto(CustomerProfile profile) {
        User user = profile.getUser();
        CustomerProfileDto dto = new CustomerProfileDto();
        dto.setId(profile.getId());
        dto.setUserId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAddress(profile.getAddress());
        dto.setCity(profile.getCity());
        dto.setLatitude(profile.getLatitude());
        dto.setLongitude(profile.getLongitude());
        dto.setActive(user.isActive());
        return dto;
    }

    public static AdminCustomerDto toAdminCustomerDto(CustomerProfile profile, long totalBookings) {
        User user = profile.getUser();
        AdminCustomerDto dto = new AdminCustomerDto();
        dto.setId(profile.getId());
        dto.setUserId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setCity(profile.getCity());
        dto.setAddress(profile.getAddress());
        dto.setActive(user.isActive());
        dto.setTotalBookings(totalBookings);
        dto.setCreatedAt(profile.getCreatedAt());
        return dto;
    }

    public static MechanicDto toMechanicDto(MechanicProfile profile, boolean includePrivateFields) {
        User user = profile.getUser();
        MechanicDto dto = new MechanicDto();
        dto.setId(profile.getId());
        dto.setUserId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setPhone(user.getPhone());
        if (includePrivateFields) {
            dto.setEmail(user.getEmail());
            dto.setAdminRemarks(profile.getAdminRemarks());
            dto.setActive(user.isActive());
        } else {
            dto.setActive(user.isActive());
        }
        dto.setExperienceYears(profile.getExperienceYears());
        dto.setSpecialization(profile.getSpecialization());
        dto.setBio(profile.getBio());
        dto.setWorkshopName(profile.getWorkshopName());
        dto.setWorkshopAddress(profile.getWorkshopAddress());
        dto.setCity(profile.getCity());
        dto.setLatitude(profile.getLatitude());
        dto.setLongitude(profile.getLongitude());
        dto.setAvailable(profile.isAvailable());
        dto.setApprovalStatus(profile.getApprovalStatus());
        dto.setAverageRating(roundRating(profile.getAverageRating()));
        dto.setTotalReviews(profile.getTotalReviews());
        List<VehicleCategory> categories = profile.getSupportedCategories().stream()
                .map(MechanicVehicleCategory::getVehicleCategory)
                .distinct()
                .toList();
        dto.setSupportedCategories(categories);
        List<ServiceType> serviceTypes = profile.getServiceTypes().stream()
                .map(ProviderServiceCategory::getServiceType)
                .distinct()
                .toList();
        if (serviceTypes.isEmpty() && !categories.isEmpty()) {
            serviceTypes = categories.stream()
                    .map(ServiceType::fromVehicleCategory)
                    .filter(java.util.Objects::nonNull)
                    .toList();
        }
        dto.setServiceTypes(serviceTypes);
        dto.setCreatedAt(profile.getCreatedAt());
        return dto;
    }

    public static SparePartDto toSparePartDto(ProviderSparePart part) {
        SparePartDto dto = new SparePartDto();
        dto.setId(part.getId());
        dto.setPartName(part.getPartName());
        dto.setServiceType(part.getServiceType());
        dto.setInStock(part.isInStock());
        dto.setEstimatedPrice(part.getEstimatedPrice());
        dto.setUpdatedAt(part.getUpdatedAt());
        return dto;
    }

    public static VehicleDto toVehicleDto(Vehicle vehicle) {
        VehicleDto dto = new VehicleDto();
        dto.setId(vehicle.getId());
        dto.setCategory(vehicle.getCategory());
        dto.setBrand(vehicle.getBrand());
        dto.setModel(vehicle.getModel());
        dto.setRegistrationNumber(vehicle.getRegistrationNumber());
        dto.setManufactureYear(vehicle.getManufactureYear());
        dto.setCreatedAt(vehicle.getCreatedAt());
        return dto;
    }

    public static ReviewDto toReviewDto(Review review) {
        ReviewDto dto = new ReviewDto();
        dto.setId(review.getId());
        dto.setBookingId(review.getBooking().getId());
        dto.setBookingReference(review.getBooking().getBookingReference());
        dto.setCustomerId(review.getCustomer().getId());
        dto.setCustomerName(review.getCustomer().getUser().getFullName());
        dto.setMechanicId(review.getMechanic().getId());
        dto.setMechanicName(review.getMechanic().getUser().getFullName());
        dto.setRating(review.getRating());
        dto.setComment(review.getComment());
        dto.setCreatedAt(review.getCreatedAt());
        return dto;
    }

    public static BookingDto toBookingDto(Booking booking) {
        BookingDto dto = new BookingDto();
        dto.setId(booking.getId());
        dto.setBookingReference(booking.getBookingReference());
        dto.setCustomerId(booking.getCustomer().getId());
        dto.setCustomerName(booking.getCustomer().getUser().getFullName());
        dto.setCustomerPhone(booking.getCustomer().getUser().getPhone());
        dto.setCustomerEmail(booking.getCustomer().getUser().getEmail());
        dto.setMechanicId(booking.getMechanic().getId());
        dto.setMechanicName(booking.getMechanic().getUser().getFullName());
        dto.setMechanicPhone(booking.getMechanic().getUser().getPhone());
        dto.setWorkshopName(booking.getMechanic().getWorkshopName());
        dto.setWorkshopAddress(booking.getMechanic().getWorkshopAddress());
        dto.setMechanicCity(booking.getMechanic().getCity());
        if (booking.getVehicle() != null) {
            dto.setVehicleId(booking.getVehicle().getId());
            dto.setVehicleBrand(booking.getVehicle().getBrand());
            dto.setVehicleModel(booking.getVehicle().getModel());
            dto.setVehicleRegistrationNumber(booking.getVehicle().getRegistrationNumber());
        }
        dto.setVehicleCategory(booking.getVehicleCategory());
        dto.setServiceType(booking.getServiceType());
        if (booking.getServiceType() != null) {
            dto.setServiceTypeLabel(booking.getServiceType().getDisplayName());
        } else if (booking.getVehicleCategory() != null) {
            ServiceType derived = ServiceType.fromVehicleCategory(booking.getVehicleCategory());
            if (derived != null) dto.setServiceTypeLabel(derived.getDisplayName());
        }
        dto.setServiceMode(booking.getServiceMode());
        dto.setProblemDescription(booking.getProblemDescription());
        dto.setScheduledDate(booking.getScheduledDate());
        dto.setScheduledTime(booking.getScheduledTime());
        dto.setServiceAddress(booking.getServiceAddress());
        dto.setServiceLatitude(booking.getServiceLatitude());
        dto.setServiceLongitude(booking.getServiceLongitude());
        dto.setStatus(booking.getStatus());
        dto.setStatusNote(booking.getStatusNote());
        if (booking.getReview() != null) {
            dto.setReview(toReviewDto(booking.getReview()));
        }
        dto.setCreatedAt(booking.getCreatedAt());
        dto.setUpdatedAt(booking.getUpdatedAt());
        return dto;
    }

    public static double roundRating(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
