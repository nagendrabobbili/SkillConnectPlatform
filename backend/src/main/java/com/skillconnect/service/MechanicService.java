package com.skillconnect.service;

import com.skillconnect.dto.mechanic.MechanicDashboardDto;
import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.dto.mechanic.MechanicProfileUpdateRequest;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.BookingStatus;
import com.skillconnect.entity.MechanicProfile;
import com.skillconnect.entity.ServiceType;
import com.skillconnect.entity.User;
import com.skillconnect.entity.VehicleCategory;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.BookingRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ReviewRepository;
import com.skillconnect.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MechanicService {

    private final MechanicProfileRepository mechanicProfileRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;

    public MechanicService(MechanicProfileRepository mechanicProfileRepository,
                           UserRepository userRepository,
                           BookingRepository bookingRepository,
                           ReviewRepository reviewRepository) {
        this.mechanicProfileRepository = mechanicProfileRepository;
        this.userRepository = userRepository;
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public MechanicDashboardDto getDashboard(Long userId) {
        MechanicProfile mp = getMechanicByUserId(userId);
        MechanicDashboardDto dto = new MechanicDashboardDto();
        dto.setApprovalStatus(mp.getApprovalStatus());
        dto.setAdminRemarks(mp.getAdminRemarks());
        dto.setAvailable(mp.isAvailable());
        dto.setPendingRequests(bookingRepository.countByMechanicIdAndStatus(mp.getId(), BookingStatus.PENDING));
        dto.setAcceptedJobs(bookingRepository.countByMechanicIdAndStatus(mp.getId(), BookingStatus.ACCEPTED));
        dto.setInProgressJobs(bookingRepository.countByMechanicIdAndStatus(mp.getId(), BookingStatus.IN_PROGRESS));
        dto.setCompletedJobs(bookingRepository.countByMechanicIdAndStatus(mp.getId(), BookingStatus.COMPLETED));
        dto.setAverageRating(DtoMapper.roundRating(mp.getAverageRating()));
        dto.setTotalReviews(mp.getTotalReviews());
        return dto;
    }

    @Transactional(readOnly = true)
    public MechanicDto getOwnProfile(Long userId) {
        MechanicProfile mp = mechanicProfileRepository.findByUserId(userId)
                .flatMap(m -> mechanicProfileRepository.findByIdWithDetails(m.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        return DtoMapper.toMechanicDto(mp, true);
    }

    @Transactional
    public MechanicDto updateOwnProfile(Long userId, MechanicProfileUpdateRequest request) {
        MechanicProfile mp = mechanicProfileRepository.findByUserId(userId)
                .flatMap(m -> mechanicProfileRepository.findByIdWithDetails(m.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        User user = mp.getUser();

        String newPhone = request.getPhone().trim();
        if (!newPhone.equals(user.getPhone()) && userRepository.existsByPhone(newPhone)) {
            throw new ConflictException("This phone number is already linked to another account.");
        }

        user.setFullName(request.getFullName().trim());
        user.setPhone(newPhone);

        mp.setExperienceYears(request.getExperienceYears());
        mp.setSpecialization(request.getSpecialization().trim());
        mp.setBio(trimOrNull(request.getBio()));
        mp.setWorkshopName(trimOrNull(request.getWorkshopName()));
        mp.setWorkshopAddress(request.getWorkshopAddress().trim());
        mp.setCity(request.getCity().trim());
        mp.setLatitude(request.getLatitude());
        mp.setLongitude(request.getLongitude());

        boolean hasServiceTypes = request.getServiceTypes() != null && !request.getServiceTypes().isEmpty();
        boolean hasVehicleCategories = request.getSupportedCategories() != null && !request.getSupportedCategories().isEmpty();
        if (!hasServiceTypes && !hasVehicleCategories) {
            throw new BadRequestException("Select at least one service category.");
        }

        mp.getSupportedCategories().clear();
        mp.getServiceTypes().clear();
        if (hasServiceTypes) {
            for (ServiceType st : request.getServiceTypes()) {
                mp.addServiceType(st);
                if (st.isVehicleRelated() && st.getLinkedVehicleCategory() != null) {
                    boolean already = mp.getSupportedCategories().stream()
                            .anyMatch(c -> c.getVehicleCategory() == st.getLinkedVehicleCategory());
                    if (!already) mp.addSupportedCategory(st.getLinkedVehicleCategory());
                }
            }
        }
        if (hasVehicleCategories) {
            for (VehicleCategory category : request.getSupportedCategories()) {
                boolean already = mp.getSupportedCategories().stream()
                        .anyMatch(c -> c.getVehicleCategory() == category);
                if (!already) mp.addSupportedCategory(category);
                ServiceType mapped = ServiceType.fromVehicleCategory(category);
                if (mapped != null) mp.addServiceType(mapped);
            }
        }

        userRepository.save(user);
        MechanicProfile saved = mechanicProfileRepository.save(mp);
        return DtoMapper.toMechanicDto(saved, true);
    }

    @Transactional
    public MechanicDto updateAvailability(Long userId, boolean available) {
        MechanicProfile mp = mechanicProfileRepository.findByUserId(userId)
                .flatMap(m -> mechanicProfileRepository.findByIdWithDetails(m.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
        mp.setAvailable(available);
        return DtoMapper.toMechanicDto(mechanicProfileRepository.save(mp), true);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getMyReviews(Long userId) {
        MechanicProfile mp = getMechanicByUserId(userId);
        return reviewRepository.findByMechanicIdWithDetails(mp.getId()).stream()
                .map(DtoMapper::toReviewDto)
                .toList();
    }

    private MechanicProfile getMechanicByUserId(Long userId) {
        return mechanicProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
    }

    private String trimOrNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }
}
