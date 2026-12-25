package com.skillconnect.controller;

import com.skillconnect.dto.admin.*;
import com.skillconnect.dto.auth.UserSummaryDto;
import com.skillconnect.dto.booking.BookingDto;
import com.skillconnect.dto.common.ApiMessageResponse;
import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.BookingStatus;
import com.skillconnect.entity.MechanicApprovalStatus;
import com.skillconnect.security.CustomUserPrincipal;
import com.skillconnect.service.AdminService;
import com.skillconnect.service.BookingService;
import com.skillconnect.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final BookingService bookingService;
    private final ReviewService reviewService;

    public AdminController(AdminService adminService,
                           BookingService bookingService,
                           ReviewService reviewService) {
        this.adminService = adminService;
        this.bookingService = bookingService;
        this.reviewService = reviewService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardDto> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/customers")
    public ResponseEntity<List<AdminCustomerDto>> getCustomers(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(adminService.getCustomers(search));
    }

    @PatchMapping("/customers/{id}/status")
    public ResponseEntity<AdminCustomerDto> updateCustomerStatus(@PathVariable Long id,
                                                                 @Valid @RequestBody AccountStatusUpdateRequest request) {
        return ResponseEntity.ok(adminService.updateCustomerStatus(id, request.getActive()));
    }

    @GetMapping("/mechanics")
    public ResponseEntity<List<MechanicDto>> getMechanics(
            @RequestParam(required = false) MechanicApprovalStatus status) {
        return ResponseEntity.ok(adminService.getMechanics(status));
    }

    @GetMapping("/mechanics/pending")
    public ResponseEntity<List<MechanicDto>> getPendingMechanics() {
        return ResponseEntity.ok(adminService.getMechanics(MechanicApprovalStatus.PENDING_APPROVAL));
    }

    @PatchMapping("/mechanics/{id}/approval")
    public ResponseEntity<MechanicDto> updateMechanicApproval(@PathVariable Long id,
                                                              @Valid @RequestBody MechanicApprovalUpdateRequest request) {
        return ResponseEntity.ok(adminService.updateMechanicApproval(id, request));
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingDto>> getBookings(@RequestParam(required = false) BookingStatus status) {
        return ResponseEntity.ok(bookingService.getAllBookingsForAdmin(status));
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<ReviewDto>> getReviews() {
        return ResponseEntity.ok(reviewService.getAllReviewsForAdmin());
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<ApiMessageResponse> deleteReview(@PathVariable Long id) {
        reviewService.deleteReviewByAdmin(id);
        return ResponseEntity.ok(new ApiMessageResponse("Review deleted and mechanic rating updated."));
    }

    @GetMapping("/profile")
    public ResponseEntity<UserSummaryDto> getProfile(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok(adminService.getAdminProfile(principal.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserSummaryDto> updateProfile(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                        @Valid @RequestBody AdminProfileUpdateRequest request) {
        return ResponseEntity.ok(adminService.updateAdminProfile(principal.getId(), request));
    }
}
