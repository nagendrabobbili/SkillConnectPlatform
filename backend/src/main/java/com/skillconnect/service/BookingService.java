package com.skillconnect.service;

import com.skillconnect.dto.booking.BookingCreateRequest;
import com.skillconnect.dto.booking.BookingDto;
import com.skillconnect.dto.booking.BookingStatusUpdateRequest;
import com.skillconnect.entity.*;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ForbiddenException;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.BookingRepository;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.security.SecureRandom;
import java.time.Year;
import java.util.List;

@Service
public class BookingService {

    private static final String REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookingRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final MechanicProfileRepository mechanicProfileRepository;
    private final VehicleRepository vehicleRepository;

    public BookingService(BookingRepository bookingRepository,
                          CustomerProfileRepository customerProfileRepository,
                          MechanicProfileRepository mechanicProfileRepository,
                          VehicleRepository vehicleRepository) {
        this.bookingRepository = bookingRepository;
        this.customerProfileRepository = customerProfileRepository;
        this.mechanicProfileRepository = mechanicProfileRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional
    public BookingDto createBooking(Long customerUserId, BookingCreateRequest request) {
        CustomerProfile customer = customerProfileRepository.findByUserId(customerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));

        MechanicProfile mechanic = mechanicProfileRepository.findByIdWithDetails(request.getMechanicId())
                .orElseThrow(() -> new ResourceNotFoundException("Selected service provider was not found."));

        if (mechanic.getApprovalStatus() != MechanicApprovalStatus.APPROVED || !mechanic.getUser().isActive()) {
            throw new BadRequestException("Selected service provider is not currently approved to receive bookings.");
        }

        if (!mechanic.isAvailable()) {
            throw new BadRequestException("Selected service provider is currently unavailable. Please choose another professional.");
        }

        ServiceType requestedType = request.getServiceType();
        boolean needsVehicle = requestedType == null || requestedType.isVehicleRelated();

        Vehicle vehicle = null;
        VehicleCategory vehicleCategory = null;

        if (needsVehicle) {
            if (request.getVehicleId() == null) {
                throw new BadRequestException("Please select a vehicle for this vehicle mechanic booking.");
            }
            vehicle = vehicleRepository.findByIdAndCustomerId(request.getVehicleId(), customer.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Selected vehicle was not found in your account."));
            vehicleCategory = vehicle.getCategory();
            if (requestedType == null) {
                requestedType = ServiceType.fromVehicleCategory(vehicleCategory);
            }

            final VehicleCategory checkCat = vehicleCategory;
            boolean supportsCategory = mechanic.getSupportedCategories().stream()
                    .anyMatch(c -> c.getVehicleCategory() == checkCat);
            if (!supportsCategory) {
                throw new BadRequestException("Selected mechanic does not support "
                        + checkCat.name().replace('_', ' ').toLowerCase() + " vehicles.");
            }
        } else {
            final ServiceType checkType = requestedType;
            boolean supportsType = mechanic.getServiceTypes().stream()
                    .anyMatch(s -> s.getServiceType() == checkType);
            if (!supportsType) {
                throw new BadRequestException("Selected provider does not offer "
                        + checkType.getDisplayName() + " service.");
            }
        }

        String serviceAddress;
        Double serviceLat = request.getServiceLatitude();
        Double serviceLng = request.getServiceLongitude();

        if (request.getServiceMode() == ServiceMode.WORKSHOP_SERVICE) {
            serviceAddress = mechanic.getWorkshopAddress() + ", " + mechanic.getCity();
            if (serviceLat == null) {
                serviceLat = mechanic.getLatitude();
            }
            if (serviceLng == null) {
                serviceLng = mechanic.getLongitude();
            }
        } else {
            if (!StringUtils.hasText(request.getServiceAddress())) {
                throw new BadRequestException("Please provide your service address for Home Service.");
            }
            serviceAddress = request.getServiceAddress().trim();
        }

        Booking booking = new Booking();
        booking.setBookingReference(generateBookingReference());
        booking.setCustomer(customer);
        booking.setMechanic(mechanic);
        booking.setVehicle(vehicle);
        booking.setVehicleCategory(vehicleCategory);
        booking.setServiceType(requestedType);
        booking.setServiceMode(request.getServiceMode());
        booking.setProblemDescription(request.getProblemDescription().trim());
        booking.setScheduledDate(request.getScheduledDate());
        booking.setScheduledTime(request.getScheduledTime());
        booking.setServiceAddress(serviceAddress);
        booking.setServiceLatitude(serviceLat);
        booking.setServiceLongitude(serviceLng);
        booking.setStatus(BookingStatus.PENDING);

        Booking saved = bookingRepository.save(booking);
        return DtoMapper.toBookingDto(saved);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getCustomerBookings(Long customerUserId, BookingStatus status) {
        CustomerProfile customer = customerProfileRepository.findByUserId(customerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        return bookingRepository.findByCustomerIdWithDetails(customer.getId(), status).stream()
                .map(DtoMapper::toBookingDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingDto getCustomerBookingById(Long customerUserId, Long bookingId) {
        CustomerProfile customer = customerProfileRepository.findByUserId(customerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new ForbiddenException("You can only view your own bookings.");
        }
        return DtoMapper.toBookingDto(booking);
    }

    @Transactional
    public BookingDto cancelBookingByCustomer(Long customerUserId, Long bookingId, String reason) {
        CustomerProfile customer = customerProfileRepository.findByUserId(customerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new ForbiddenException("You can only cancel your own bookings.");
        }

        if (booking.getStatus() != BookingStatus.PENDING && booking.getStatus() != BookingStatus.ACCEPTED) {
            throw new BadRequestException("Only pending or accepted bookings can be cancelled.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setStatusNote(StringUtils.hasText(reason) ? reason.trim() : "Cancelled by customer.");
        return DtoMapper.toBookingDto(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getMechanicRequests(Long mechanicUserId) {
        MechanicProfile mechanic = mechanicProfileRepository.findByUserId(mechanicUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        return bookingRepository.findByMechanicIdAndStatusInWithDetails(
                        mechanic.getId(), List.of(BookingStatus.PENDING)).stream()
                .map(DtoMapper::toBookingDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getMechanicJobs(Long mechanicUserId, BookingStatus statusFilter) {
        MechanicProfile mechanic = mechanicProfileRepository.findByUserId(mechanicUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        List<BookingStatus> statuses = statusFilter != null
                ? List.of(statusFilter)
                : List.of(BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS,
                        BookingStatus.COMPLETED, BookingStatus.REJECTED, BookingStatus.CANCELLED);
        return bookingRepository.findByMechanicIdAndStatusInWithDetails(mechanic.getId(), statuses).stream()
                .map(DtoMapper::toBookingDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public BookingDto getMechanicBookingById(Long mechanicUserId, Long bookingId) {
        MechanicProfile mechanic = mechanicProfileRepository.findByUserId(mechanicUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
        if (!booking.getMechanic().getId().equals(mechanic.getId())) {
            throw new ForbiddenException("You can only view bookings assigned to you.");
        }
        return DtoMapper.toBookingDto(booking);
    }

    @Transactional
    public BookingDto updateBookingStatusByMechanic(Long mechanicUserId, Long bookingId, BookingStatusUpdateRequest request) {
        MechanicProfile mechanic = mechanicProfileRepository.findByUserId(mechanicUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));

        if (!booking.getMechanic().getId().equals(mechanic.getId())) {
            throw new ForbiddenException("You can only update bookings assigned to you.");
        }

        BookingStatus current = booking.getStatus();
        BookingStatus target = request.getStatus();

        if (!isValidMechanicTransition(current, target)) {
            throw new BadRequestException("Cannot change booking status from " + current + " to " + target + ".");
        }

        booking.setStatus(target);
        if (StringUtils.hasText(request.getNote())) {
            booking.setStatusNote(request.getNote().trim());
        }
        return DtoMapper.toBookingDto(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getAllBookingsForAdmin(BookingStatus status) {
        return bookingRepository.findAllWithDetails(status).stream()
                .map(DtoMapper::toBookingDto)
                .toList();
    }

    public boolean isValidMechanicTransition(BookingStatus current, BookingStatus target) {
        if (current == BookingStatus.PENDING) {
            return target == BookingStatus.ACCEPTED || target == BookingStatus.REJECTED;
        }
        if (current == BookingStatus.ACCEPTED) {
            return target == BookingStatus.IN_PROGRESS;
        }
        if (current == BookingStatus.IN_PROGRESS) {
            return target == BookingStatus.COMPLETED;
        }
        return false;
    }

    private String generateBookingReference() {
        StringBuilder code = new StringBuilder("SC-").append(Year.now().getValue()).append('-');
        for (int i = 0; i < 6; i++) {
            code.append(REF_CHARS.charAt(RANDOM.nextInt(REF_CHARS.length())));
        }
        return code.toString();
    }
}
