package com.skillconnect.service;

import com.skillconnect.dto.customer.*;
import com.skillconnect.entity.BookingStatus;
import com.skillconnect.entity.CustomerProfile;
import com.skillconnect.entity.User;
import com.skillconnect.entity.Vehicle;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.BookingRepository;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.UserRepository;
import com.skillconnect.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerProfileRepository customerProfileRepository;
    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final BookingRepository bookingRepository;

    public CustomerService(CustomerProfileRepository customerProfileRepository,
                           UserRepository userRepository,
                           VehicleRepository vehicleRepository,
                           BookingRepository bookingRepository) {
        this.customerProfileRepository = customerProfileRepository;
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public CustomerDashboardDto getDashboard(Long userId) {
        CustomerProfile profile = getCustomerByUserId(userId);
        CustomerDashboardDto dto = new CustomerDashboardDto();
        dto.setTotalBookings(bookingRepository.countByCustomerId(profile.getId()));
        dto.setPendingBookings(bookingRepository.countByCustomerIdAndStatus(profile.getId(), BookingStatus.PENDING));
        dto.setActiveBookings(
                bookingRepository.countByCustomerIdAndStatus(profile.getId(), BookingStatus.ACCEPTED)
                        + bookingRepository.countByCustomerIdAndStatus(profile.getId(), BookingStatus.IN_PROGRESS)
        );
        dto.setCompletedBookings(bookingRepository.countByCustomerIdAndStatus(profile.getId(), BookingStatus.COMPLETED));
        dto.setTotalVehicles(vehicleRepository.findByCustomerIdOrderByCreatedAtDesc(profile.getId()).size());
        return dto;
    }

    @Transactional(readOnly = true)
    public CustomerProfileDto getProfile(Long userId) {
        return DtoMapper.toCustomerProfileDto(getCustomerByUserId(userId));
    }

    @Transactional
    public CustomerProfileDto updateProfile(Long userId, CustomerProfileUpdateRequest request) {
        CustomerProfile profile = getCustomerByUserId(userId);
        User user = profile.getUser();

        String newPhone = request.getPhone().trim();
        if (!newPhone.equals(user.getPhone()) && userRepository.existsByPhone(newPhone)) {
            throw new ConflictException("This phone number is already linked to another account.");
        }

        user.setFullName(request.getFullName().trim());
        user.setPhone(newPhone);
        profile.setAddress(trimOrNull(request.getAddress()));
        profile.setCity(trimOrNull(request.getCity()));
        profile.setLatitude(request.getLatitude());
        profile.setLongitude(request.getLongitude());

        userRepository.save(user);
        customerProfileRepository.save(profile);
        return DtoMapper.toCustomerProfileDto(profile);
    }

    @Transactional(readOnly = true)
    public List<VehicleDto> getMyVehicles(Long userId) {
        CustomerProfile profile = getCustomerByUserId(userId);
        return vehicleRepository.findByCustomerIdOrderByCreatedAtDesc(profile.getId()).stream()
                .map(DtoMapper::toVehicleDto)
                .toList();
    }

    @Transactional
    public VehicleDto addVehicle(Long userId, VehicleRequest request) {
        CustomerProfile profile = getCustomerByUserId(userId);
        String reg = request.getRegistrationNumber().trim().toUpperCase();
        if (vehicleRepository.existsByCustomerIdAndRegistrationNumberIgnoreCase(profile.getId(), reg)) {
            throw new ConflictException("You already have a vehicle saved with registration number " + reg + ".");
        }

        Vehicle vehicle = new Vehicle();
        vehicle.setCustomer(profile);
        vehicle.setCategory(request.getCategory());
        vehicle.setBrand(request.getBrand().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setRegistrationNumber(reg);
        vehicle.setManufactureYear(request.getManufactureYear());
        return DtoMapper.toVehicleDto(vehicleRepository.save(vehicle));
    }

    @Transactional
    public VehicleDto updateVehicle(Long userId, Long vehicleId, VehicleRequest request) {
        CustomerProfile profile = getCustomerByUserId(userId);
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(vehicleId, profile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found in your account."));

        String reg = request.getRegistrationNumber().trim().toUpperCase();
        if (vehicleRepository.existsByCustomerIdAndRegistrationNumberIgnoreCaseAndIdNot(profile.getId(), reg, vehicleId)) {
            throw new ConflictException("Another vehicle in your account already uses registration number " + reg + ".");
        }

        vehicle.setCategory(request.getCategory());
        vehicle.setBrand(request.getBrand().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setRegistrationNumber(reg);
        vehicle.setManufactureYear(request.getManufactureYear());
        return DtoMapper.toVehicleDto(vehicleRepository.save(vehicle));
    }

    @Transactional
    public void deleteVehicle(Long userId, Long vehicleId) {
        CustomerProfile profile = getCustomerByUserId(userId);
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(vehicleId, profile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found in your account."));

        boolean hasActiveBookings = bookingRepository.existsByVehicleIdAndStatusIn(
                vehicleId, List.of(BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS));
        if (hasActiveBookings) {
            throw new BadRequestException("Cannot delete a vehicle with active or pending bookings.");
        }
        vehicleRepository.delete(vehicle);
    }

    public CustomerProfile getCustomerByUserId(Long userId) {
        return customerProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
    }

    private String trimOrNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }
}
