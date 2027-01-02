package com.skillconnect.service;

import com.skillconnect.dto.booking.BookingCreateRequest;
import com.skillconnect.dto.booking.BookingDto;
import com.skillconnect.dto.booking.BookingStatusUpdateRequest;
import com.skillconnect.entity.*;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ForbiddenException;
import com.skillconnect.repository.BookingRepository;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.VehicleRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private CustomerProfileRepository customerProfileRepository;
    @Mock
    private MechanicProfileRepository mechanicProfileRepository;
    @Mock
    private VehicleRepository vehicleRepository;

    @InjectMocks
    private BookingService bookingService;

    private CustomerProfile buildCustomer(Long profileId, Long userId) {
        User u = new User("Customer", "c@example.com", "9000000001", "hash", Role.CUSTOMER);
        u.setId(userId);
        CustomerProfile cp = new CustomerProfile(u, "Addr", "Hyderabad");
        cp.setId(profileId);
        return cp;
    }

    private MechanicProfile buildMechanic(Long profileId, Long userId, VehicleCategory cat,
                                          MechanicApprovalStatus status, boolean available) {
        User u = new User("Mechanic", "m@example.com", "9000000002", "hash", Role.MECHANIC);
        u.setId(userId);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(profileId);
        mp.setUser(u);
        mp.setApprovalStatus(status);
        mp.setAvailable(available);
        mp.setWorkshopAddress("Workshop Lane");
        mp.setCity("Hyderabad");
        mp.addSupportedCategory(cat);
        return mp;
    }

    private Vehicle buildVehicle(Long id, CustomerProfile cp, VehicleCategory cat) {
        Vehicle v = new Vehicle();
        v.setId(id);
        v.setCustomer(cp);
        v.setCategory(cat);
        v.setBrand("Honda");
        v.setModel("Activa");
        v.setRegistrationNumber("TS09AB1234");
        return v;
    }

    @Test
    void createBooking_rejectsCategoryMismatch() {
        CustomerProfile cp = buildCustomer(10L, 1L);
        Vehicle v = buildVehicle(100L, cp, VehicleCategory.TWO_WHEELER);
        MechanicProfile mp = buildMechanic(20L, 2L, VehicleCategory.FOUR_WHEELER,
                MechanicApprovalStatus.APPROVED, true);

        BookingCreateRequest req = new BookingCreateRequest();
        req.setVehicleId(100L);
        req.setMechanicId(20L);
        req.setServiceMode(ServiceMode.HOME_SERVICE);
        req.setProblemDescription("Engine oil change");
        req.setScheduledDate(LocalDate.now().plusDays(1));
        req.setScheduledTime(LocalTime.of(10, 0));
        req.setServiceAddress("123 Main St");

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(mechanicProfileRepository.findByIdWithDetails(20L)).thenReturn(Optional.of(mp));
        when(vehicleRepository.findByIdAndCustomerId(100L, 10L)).thenReturn(Optional.of(v));

        assertThrows(BadRequestException.class, () -> bookingService.createBooking(1L, req));
    }

    @Test
    void createBooking_homeServicePlumbingWithoutVehicleSucceeds() {
        CustomerProfile cp = buildCustomer(10L, 1L);
        User mUser = new User("Plumber", null, "9000000010", "hash", Role.MECHANIC);
        mUser.setId(5L);
        MechanicProfile plumber = new MechanicProfile();
        plumber.setId(25L);
        plumber.setUser(mUser);
        plumber.setApprovalStatus(MechanicApprovalStatus.APPROVED);
        plumber.setAvailable(true);
        plumber.setWorkshopAddress("Main Rd");
        plumber.setCity("Hyderabad");
        plumber.addServiceType(ServiceType.PLUMBING);

        BookingCreateRequest req = new BookingCreateRequest();
        req.setMechanicId(25L);
        req.setServiceType(ServiceType.PLUMBING);
        req.setServiceMode(ServiceMode.HOME_SERVICE);
        req.setProblemDescription("Tap leak in kitchen");
        req.setScheduledDate(LocalDate.now().plusDays(1));
        req.setScheduledTime(LocalTime.of(10, 0));
        req.setServiceAddress("Flat 202, Hyderabad");

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(mechanicProfileRepository.findByIdWithDetails(25L)).thenReturn(Optional.of(plumber));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(600L);
            return b;
        });

        BookingDto dto = bookingService.createBooking(1L, req);

        assertEquals(ServiceType.PLUMBING, dto.getServiceType());
        assertNull(dto.getVehicleId());
        assertEquals("Plumbing", dto.getServiceTypeLabel());
    }

    @Test
    void createBooking_rejectsUnapprovedMechanic() {
        CustomerProfile cp = buildCustomer(10L, 1L);
        MechanicProfile mp = buildMechanic(20L, 2L, VehicleCategory.TWO_WHEELER,
                MechanicApprovalStatus.PENDING_APPROVAL, true);

        BookingCreateRequest req = new BookingCreateRequest();
        req.setVehicleId(100L);
        req.setMechanicId(20L);
        req.setServiceMode(ServiceMode.WORKSHOP_SERVICE);
        req.setProblemDescription("Brake check");
        req.setScheduledDate(LocalDate.now().plusDays(1));
        req.setScheduledTime(LocalTime.of(11, 0));

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(mechanicProfileRepository.findByIdWithDetails(20L)).thenReturn(Optional.of(mp));

        assertThrows(BadRequestException.class, () -> bookingService.createBooking(1L, req));
    }

    @Test
    void createBooking_succeedsAndGeneratesBookingReference() {
        CustomerProfile cp = buildCustomer(10L, 1L);
        Vehicle v = buildVehicle(100L, cp, VehicleCategory.TWO_WHEELER);
        MechanicProfile mp = buildMechanic(20L, 2L, VehicleCategory.TWO_WHEELER,
                MechanicApprovalStatus.APPROVED, true);

        BookingCreateRequest req = new BookingCreateRequest();
        req.setVehicleId(100L);
        req.setMechanicId(20L);
        req.setServiceMode(ServiceMode.WORKSHOP_SERVICE);
        req.setProblemDescription("Regular service");
        req.setScheduledDate(LocalDate.now().plusDays(2));
        req.setScheduledTime(LocalTime.of(9, 30));

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(vehicleRepository.findByIdAndCustomerId(100L, 10L)).thenReturn(Optional.of(v));
        when(mechanicProfileRepository.findByIdWithDetails(20L)).thenReturn(Optional.of(mp));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(500L);
            return b;
        });

        BookingDto dto = bookingService.createBooking(1L, req);

        assertEquals(BookingStatus.PENDING, dto.getStatus());
        assertTrue(dto.getBookingReference().startsWith("SC-"));
        assertEquals("Workshop Lane, Hyderabad", dto.getServiceAddress());
    }

    @Test
    void updateBookingStatus_invalidTransitionThrowsBadRequest() {
        CustomerProfile cp = buildCustomer(10L, 1L);
        MechanicProfile mp = buildMechanic(20L, 2L, VehicleCategory.TWO_WHEELER,
                MechanicApprovalStatus.APPROVED, true);
        Booking booking = new Booking();
        booking.setId(50L);
        booking.setCustomer(cp);
        booking.setMechanic(mp);
        booking.setVehicle(buildVehicle(100L, cp, VehicleCategory.TWO_WHEELER));
        booking.setStatus(BookingStatus.PENDING);

        BookingStatusUpdateRequest req = new BookingStatusUpdateRequest();
        req.setStatus(BookingStatus.COMPLETED);

        when(mechanicProfileRepository.findByUserId(2L)).thenReturn(Optional.of(mp));
        when(bookingRepository.findByIdWithDetails(50L)).thenReturn(Optional.of(booking));

        assertThrows(BadRequestException.class, () -> bookingService.updateBookingStatusByMechanic(2L, 50L, req));
    }

    @Test
    void cancelBooking_byDifferentCustomerThrowsForbidden() {
        CustomerProfile owner = buildCustomer(10L, 1L);
        CustomerProfile other = buildCustomer(11L, 99L);
        Booking booking = new Booking();
        booking.setId(50L);
        booking.setCustomer(owner);
        booking.setStatus(BookingStatus.PENDING);

        when(customerProfileRepository.findByUserId(99L)).thenReturn(Optional.of(other));
        when(bookingRepository.findByIdWithDetails(50L)).thenReturn(Optional.of(booking));

        assertThrows(ForbiddenException.class, () -> bookingService.cancelBookingByCustomer(99L, 50L, "Changed mind"));
    }

    @Test
    void validTransitionMatrixCheck() {
        assertTrue(bookingService.isValidMechanicTransition(BookingStatus.PENDING, BookingStatus.ACCEPTED));
        assertTrue(bookingService.isValidMechanicTransition(BookingStatus.PENDING, BookingStatus.REJECTED));
        assertTrue(bookingService.isValidMechanicTransition(BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS));
        assertTrue(bookingService.isValidMechanicTransition(BookingStatus.IN_PROGRESS, BookingStatus.COMPLETED));
        assertFalse(bookingService.isValidMechanicTransition(BookingStatus.PENDING, BookingStatus.IN_PROGRESS));
        assertFalse(bookingService.isValidMechanicTransition(BookingStatus.COMPLETED, BookingStatus.IN_PROGRESS));
        assertFalse(bookingService.isValidMechanicTransition(BookingStatus.REJECTED, BookingStatus.ACCEPTED));
    }
}
