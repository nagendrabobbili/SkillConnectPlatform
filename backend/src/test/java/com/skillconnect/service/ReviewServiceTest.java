package com.skillconnect.service;

import com.skillconnect.dto.review.ReviewCreateRequest;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.*;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.repository.BookingRepository;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ReviewRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private CustomerProfileRepository customerProfileRepository;
    @Mock
    private MechanicProfileRepository mechanicProfileRepository;

    @InjectMocks
    private ReviewService reviewService;

    private Booking buildBooking(Long id, CustomerProfile cp, MechanicProfile mp, BookingStatus status) {
        Booking b = new Booking();
        b.setId(id);
        b.setBookingReference("SC-2026-ABC123");
        b.setCustomer(cp);
        b.setMechanic(mp);
        b.setStatus(status);
        return b;
    }

    @Test
    void createReview_onlyAllowedForCompletedBooking() {
        CustomerProfile cp = new CustomerProfile(new User("C", "c@x.com", "900", "h", Role.CUSTOMER), "A", "City");
        cp.setId(10L);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(new User("M", "m@x.com", "901", "h", Role.MECHANIC));

        ReviewCreateRequest req = new ReviewCreateRequest();
        req.setRating(5);
        req.setComment("Great work");

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(bookingRepository.findByIdWithDetails(50L)).thenReturn(
                Optional.of(buildBooking(50L, cp, mp, BookingStatus.IN_PROGRESS)));

        assertThrows(BadRequestException.class, () -> reviewService.createReview(1L, 50L, req));
    }

    @Test
    void createReview_duplicateReviewThrowsConflict() {
        CustomerProfile cp = new CustomerProfile(new User("C", "c@x.com", "900", "h", Role.CUSTOMER), "A", "City");
        cp.setId(10L);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(new User("M", "m@x.com", "901", "h", Role.MECHANIC));

        ReviewCreateRequest req = new ReviewCreateRequest();
        req.setRating(4);

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(bookingRepository.findByIdWithDetails(50L)).thenReturn(
                Optional.of(buildBooking(50L, cp, mp, BookingStatus.COMPLETED)));
        when(reviewRepository.existsByBookingId(50L)).thenReturn(true);

        assertThrows(ConflictException.class, () -> reviewService.createReview(1L, 50L, req));
    }

    @Test
    void createReview_recalculatesMechanicRating() {
        CustomerProfile cp = new CustomerProfile(new User("C", "c@x.com", "900", "h", Role.CUSTOMER), "A", "City");
        cp.setId(10L);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(new User("M", "m@x.com", "901", "h", Role.MECHANIC));

        ReviewCreateRequest req = new ReviewCreateRequest();
        req.setRating(5);
        req.setComment("Prompt and professional.");

        when(customerProfileRepository.findByUserId(1L)).thenReturn(Optional.of(cp));
        when(bookingRepository.findByIdWithDetails(50L)).thenReturn(
                Optional.of(buildBooking(50L, cp, mp, BookingStatus.COMPLETED)));
        when(reviewRepository.existsByBookingId(50L)).thenReturn(false);
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId(77L);
            return r;
        });
        when(mechanicProfileRepository.findById(20L)).thenReturn(Optional.of(mp));
        when(reviewRepository.getRatingStatsForMechanic(20L))
                .thenReturn(List.<Object[]>of(new Object[]{4.5, 2L}));

        ReviewDto dto = reviewService.createReview(1L, 50L, req);

        assertEquals(5, dto.getRating());
        assertEquals(4.5, mp.getAverageRating());
        assertEquals(2, mp.getTotalReviews());
        verify(mechanicProfileRepository).save(mp);
    }
}
