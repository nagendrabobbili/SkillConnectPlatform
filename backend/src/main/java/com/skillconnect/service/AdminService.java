package com.skillconnect.service;

import com.skillconnect.dto.admin.*;
import com.skillconnect.dto.auth.UserSummaryDto;
import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.entity.*;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final MechanicProfileRepository mechanicProfileRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;

    public AdminService(UserRepository userRepository,
                        CustomerProfileRepository customerProfileRepository,
                        MechanicProfileRepository mechanicProfileRepository,
                        BookingRepository bookingRepository,
                        ReviewRepository reviewRepository) {
        this.userRepository = userRepository;
        this.customerProfileRepository = customerProfileRepository;
        this.mechanicProfileRepository = mechanicProfileRepository;
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto getDashboardStats() {
        AdminDashboardDto dto = new AdminDashboardDto();
        dto.setTotalCustomers(userRepository.countByRole(Role.CUSTOMER));
        dto.setTotalMechanics(userRepository.countByRole(Role.MECHANIC));
        dto.setApprovedMechanics(mechanicProfileRepository.countByApprovalStatus(MechanicApprovalStatus.APPROVED));
        dto.setPendingMechanics(mechanicProfileRepository.countByApprovalStatus(MechanicApprovalStatus.PENDING_APPROVAL));
        dto.setRejectedMechanics(mechanicProfileRepository.countByApprovalStatus(MechanicApprovalStatus.REJECTED));
        dto.setSuspendedMechanics(mechanicProfileRepository.countByApprovalStatus(MechanicApprovalStatus.SUSPENDED));
        dto.setTotalBookings(bookingRepository.count());
        dto.setPendingBookings(bookingRepository.countByStatus(BookingStatus.PENDING));
        dto.setActiveBookings(bookingRepository.countByStatus(BookingStatus.ACCEPTED)
                + bookingRepository.countByStatus(BookingStatus.IN_PROGRESS));
        dto.setCompletedBookings(bookingRepository.countByStatus(BookingStatus.COMPLETED));
        dto.setTotalReviews(reviewRepository.count());
        return dto;
    }

    @Transactional(readOnly = true)
    public List<AdminCustomerDto> getCustomers(String search) {
        String query = (search == null || search.trim().isEmpty()) ? null : search.trim();
        return customerProfileRepository.searchCustomers(query).stream()
                .map(cp -> DtoMapper.toAdminCustomerDto(cp, bookingRepository.countByCustomerId(cp.getId())))
                .toList();
    }

    @Transactional
    public AdminCustomerDto updateCustomerStatus(Long customerProfileId, boolean active) {
        CustomerProfile cp = customerProfileRepository.findById(customerProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found."));
        User user = cp.getUser();
        user.setActive(active);
        userRepository.save(user);
        return DtoMapper.toAdminCustomerDto(cp, bookingRepository.countByCustomerId(cp.getId()));
    }

    @Transactional(readOnly = true)
    public List<MechanicDto> getMechanics(MechanicApprovalStatus status) {
        List<MechanicProfile> list = status != null
                ? mechanicProfileRepository.findByApprovalStatusWithDetails(status)
                : mechanicProfileRepository.findAllWithDetails();
        return list.stream().map(mp -> DtoMapper.toMechanicDto(mp, true)).toList();
    }

    @Transactional
    public MechanicDto updateMechanicApproval(Long mechanicId, MechanicApprovalUpdateRequest request) {
        MechanicProfile mp = mechanicProfileRepository.findByIdWithDetails(mechanicId)
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic not found."));
        MechanicApprovalStatus target = request.getApprovalStatus();
        if (target == MechanicApprovalStatus.PENDING_APPROVAL) {
            throw new BadRequestException("Cannot revert a mechanic back to PENDING_APPROVAL.");
        }

        mp.setApprovalStatus(target);
        if (request.getRemarks() != null) {
            mp.setAdminRemarks(request.getRemarks().trim().isEmpty() ? null : request.getRemarks().trim());
        }
        if (target == MechanicApprovalStatus.SUSPENDED) {
            mp.getUser().setActive(false);
            mp.setAvailable(false);
            userRepository.save(mp.getUser());
        } else if (target == MechanicApprovalStatus.APPROVED) {
            mp.getUser().setActive(true);
            userRepository.save(mp.getUser());
        }
        return DtoMapper.toMechanicDto(mechanicProfileRepository.save(mp), true);
    }

    @Transactional(readOnly = true)
    public UserSummaryDto getAdminProfile(Long adminUserId) {
        User user = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin account not found."));
        return DtoMapper.toUserSummary(user, null, null);
    }

    @Transactional
    public UserSummaryDto updateAdminProfile(Long adminUserId, AdminProfileUpdateRequest request) {
        User user = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin account not found."));
        String newPhone = request.getPhone().trim();
        if (!newPhone.equals(user.getPhone()) && userRepository.existsByPhone(newPhone)) {
            throw new ConflictException("This phone number is already linked to another account.");
        }
        user.setFullName(request.getFullName().trim());
        user.setPhone(newPhone);
        return DtoMapper.toUserSummary(userRepository.save(user), null, null);
    }
}
