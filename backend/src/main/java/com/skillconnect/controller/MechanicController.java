package com.skillconnect.controller;

import com.skillconnect.dto.booking.BookingDto;
import com.skillconnect.dto.booking.BookingStatusUpdateRequest;
import com.skillconnect.dto.mechanic.AvailabilityUpdateRequest;
import com.skillconnect.dto.mechanic.MechanicDashboardDto;
import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.dto.mechanic.MechanicProfileUpdateRequest;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.BookingStatus;
import com.skillconnect.security.CustomUserPrincipal;
import com.skillconnect.service.BookingService;
import com.skillconnect.service.MechanicService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/mechanic")
@PreAuthorize("hasRole('MECHANIC')")
public class MechanicController {

    private final MechanicService mechanicService;
    private final BookingService bookingService;

    public MechanicController(MechanicService mechanicService, BookingService bookingService) {
        this.mechanicService = mechanicService;
        this.bookingService = bookingService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<MechanicDashboardDto> getDashboard(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(mechanicService.getDashboard(principal.getId()));
    }

    @GetMapping("/profile")
    public ResponseEntity<MechanicDto> getProfile(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(mechanicService.getOwnProfile(principal.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<MechanicDto> updateProfile(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                     @Valid @RequestBody MechanicProfileUpdateRequest request) {
        return ResponseEntity.ok(mechanicService.updateOwnProfile(principal.getId(), request));
    }

    @PatchMapping("/availability")
    public ResponseEntity<MechanicDto> updateAvailability(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                          @Valid @RequestBody AvailabilityUpdateRequest request) {
        return ResponseEntity.ok(mechanicService.updateAvailability(principal.getId(), request.getAvailable()));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<BookingDto>> getServiceRequests(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getMechanicRequests(principal.getId()));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<BookingDto>> getJobs(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                    @RequestParam(required = false) BookingStatus status) {
        return ResponseEntity.ok(bookingService.getMechanicJobs(principal.getId(), status));
    }

    @GetMapping("/bookings/{id}")
    public ResponseEntity<BookingDto> getBookingDetails(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                        @PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getMechanicBookingById(principal.getId(), id));
    }

    @PatchMapping("/bookings/{id}/status")
    public ResponseEntity<BookingDto> updateBookingStatus(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                          @PathVariable Long id,
                                                          @Valid @RequestBody BookingStatusUpdateRequest request) {
        return ResponseEntity.ok(bookingService.updateBookingStatusByMechanic(principal.getId(), id, request));
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<ReviewDto>> getMyReviews(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(mechanicService.getMyReviews(principal.getId()));
    }
}
