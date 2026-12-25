package com.skillconnect.controller;

import com.skillconnect.dto.booking.BookingCancelRequest;
import com.skillconnect.dto.booking.BookingCreateRequest;
import com.skillconnect.dto.booking.BookingDto;
import com.skillconnect.dto.common.ApiMessageResponse;
import com.skillconnect.dto.customer.*;
import com.skillconnect.dto.review.ReviewCreateRequest;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.BookingStatus;
import com.skillconnect.security.CustomUserPrincipal;
import com.skillconnect.service.BookingService;
import com.skillconnect.service.CustomerService;
import com.skillconnect.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customer")
@PreAuthorize("hasRole('CUSTOMER')")
public class CustomerController {

    private final CustomerService customerService;
    private final BookingService bookingService;
    private final ReviewService reviewService;

    public CustomerController(CustomerService customerService,
                              BookingService bookingService,
                              ReviewService reviewService) {
        this.customerService = customerService;
        this.bookingService = bookingService;
        this.reviewService = reviewService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<CustomerDashboardDto> getDashboard(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(customerService.getDashboard(principal.getId()));
    }

    @GetMapping("/profile")
    public ResponseEntity<CustomerProfileDto> getProfile(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(customerService.getProfile(principal.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<CustomerProfileDto> updateProfile(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                            @Valid @RequestBody CustomerProfileUpdateRequest request) {
        return ResponseEntity.ok(customerService.updateProfile(principal.getId(), request));
    }

    @GetMapping("/vehicles")
    public ResponseEntity<List<VehicleDto>> getVehicles(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(customerService.getMyVehicles(principal.getId()));
    }

    @PostMapping("/vehicles")
    public ResponseEntity<VehicleDto> addVehicle(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                 @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(customerService.addVehicle(principal.getId(), request));
    }

    @PutMapping("/vehicles/{id}")
    public ResponseEntity<VehicleDto> updateVehicle(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                    @PathVariable Long id,
                                                    @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.ok(customerService.updateVehicle(principal.getId(), id, request));
    }

    @DeleteMapping("/vehicles/{id}")
    public ResponseEntity<ApiMessageResponse> deleteVehicle(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                            @PathVariable Long id) {
        customerService.deleteVehicle(principal.getId(), id);
        return ResponseEntity.ok(new ApiMessageResponse("Vehicle removed successfully."));
    }

    @PostMapping("/bookings")
    public ResponseEntity<BookingDto> createBooking(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                    @Valid @RequestBody BookingCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createBooking(principal.getId(), request));
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDto>> getBookings(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                        @RequestParam(required = false) BookingStatus status) {
        return ResponseEntity.ok(bookingService.getCustomerBookings(principal.getId(), status));
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<BookingDto> getBookingById(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                     @PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getCustomerBookingById(principal.getId(), id));
    }

    @PatchMapping("/bookings/{id}/cancel")
    public ResponseEntity<BookingDto> cancelBooking(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                    @PathVariable Long id,
                                                    @Valid @RequestBody(required = false) BookingCancelRequest request) {
        String reason = request != null ? request.getReason() : null;
        return ResponseEntity.ok(bookingService.cancelBookingByCustomer(principal.getId(), id, reason));
    }

    @PostMapping("/bookings/{id}/review")
    public ResponseEntity<ReviewDto> submitReview(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                  @PathVariable Long id,
                                                  @Valid @RequestBody ReviewCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(principal.getId(), id, request));
    }
}
