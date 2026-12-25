package com.skillconnect.service;

import com.skillconnect.dto.review.ReviewCreateRequest;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.*;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.exception.ForbiddenException;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.BookingRepository;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ReviewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final MechanicProfileRepository mechanicProfileRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         BookingRepository bookingRepository,
                         CustomerProfileRepository customerProfileRepository,
                         MechanicProfileRepository mechanicProfileRepository) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.customerProfileRepository = customerProfileRepository;
        this.mechanicProfileRepository = mechanicProfileRepository;
    }

    @Transactional
    public ReviewDto createReview(Long customerUserId, Long bookingId, ReviewCreateRequest request) {
        CustomerProfile customer = customerProfileRepository.findByUserId(customerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer profile not found."));
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new ForbiddenException("You can only review your own bookings.");
        }
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BadRequestException("You can submit a review only after the service is completed.");
        }
        if (reviewRepository.existsByBookingId(bookingId)) {
            throw new ConflictException("You have already submitted a review for this booking.");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setCustomer(customer);
        review.setMechanic(booking.getMechanic());
        review.setRating(request.getRating());
        review.setComment(request.getComment() != null && !request.getComment().trim().isEmpty()
                ? request.getComment().trim() : null);

        Review saved = reviewRepository.save(review);
        recalculateMechanicRating(booking.getMechanic().getId());
        return DtoMapper.toReviewDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getAllReviewsForAdmin() {
        return reviewRepository.findAllWithDetails().stream()
                .map(DtoMapper::toReviewDto)
                .toList();
    }

    @Transactional
    public void deleteReviewByAdmin(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found."));
        Long mechanicId = review.getMechanic().getId();
        reviewRepository.delete(review);
        recalculateMechanicRating(mechanicId);
    }

    public void recalculateMechanicRating(Long mechanicId) {
        MechanicProfile mechanic = mechanicProfileRepository.findById(mechanicId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        List<Object[]> stats = reviewRepository.getRatingStatsForMechanic(mechanicId);
        double avg = 0.0;
        int count = 0;
        if (!stats.isEmpty() && stats.get(0) != null) {
            Object[] row = stats.get(0);
            if (row[0] instanceof Number n) {
                avg = DtoMapper.roundRating(n.doubleValue());
            }
            if (row[1] instanceof Number c) {
                count = c.intValue();
            }
        }
        mechanic.setAverageRating(avg);
        mechanic.setTotalReviews(count);
        mechanicProfileRepository.save(mechanic);
    }
}
