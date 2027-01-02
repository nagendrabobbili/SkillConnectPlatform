package com.skillconnect.service;

import com.skillconnect.dto.auth.*;
import com.skillconnect.entity.*;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.exception.ForbiddenException;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.UserRepository;
import com.skillconnect.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CustomerProfileRepository customerProfileRepository;
    private final MechanicProfileRepository mechanicProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(UserRepository userRepository,
                       CustomerProfileRepository customerProfileRepository,
                       MechanicProfileRepository mechanicProfileRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.customerProfileRepository = customerProfileRepository;
        this.mechanicProfileRepository = mechanicProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Transactional
    public AuthResponse registerCustomer(CustomerRegisterRequest request) {
        String normalizedEmail = normalizeEmailOrNull(request.getEmail());
        String normalizedPhone = request.getPhone().trim();
        validateUniqueEmailAndPhone(normalizedEmail, normalizedPhone);

        User user = new User(
                request.getFullName().trim(),
                normalizedEmail,
                normalizedPhone,
                passwordEncoder.encode(request.getPassword()),
                Role.CUSTOMER
        );
        user = userRepository.save(user);

        CustomerProfile profile = new CustomerProfile(
                user,
                trimOrNull(request.getAddress()),
                trimOrNull(request.getCity())
        );
        profile = customerProfileRepository.save(profile);

        String token = jwtTokenProvider.generateToken(user.getId(), user.getPhone(), user.getRole());
        return new AuthResponse(token, DtoMapper.toUserSummary(user, profile.getId(), null));
    }

    @Transactional
    public UserSummaryDto registerMechanic(MechanicRegisterRequest request) {
        String normalizedEmail = normalizeEmailOrNull(request.getEmail());
        String normalizedPhone = request.getPhone().trim();
        validateUniqueEmailAndPhone(normalizedEmail, normalizedPhone);

        User user = new User(
                request.getFullName().trim(),
                normalizedEmail,
                normalizedPhone,
                passwordEncoder.encode(request.getPassword()),
                Role.MECHANIC
        );
        user = userRepository.save(user);

        MechanicProfile profile = new MechanicProfile();
        profile.setUser(user);
        profile.setExperienceYears(request.getExperienceYears());
        profile.setSpecialization(request.getSpecialization().trim());
        profile.setBio(trimOrNull(request.getBio()));
        profile.setWorkshopName(trimOrNull(request.getWorkshopName()));
        profile.setWorkshopAddress(request.getWorkshopAddress().trim());
        profile.setCity(request.getCity().trim());
        profile.setLatitude(request.getLatitude());
        profile.setLongitude(request.getLongitude());
        profile.setAvailable(true);
        profile.setApprovalStatus(MechanicApprovalStatus.PENDING_APPROVAL);

        boolean hasServiceTypes = request.getServiceTypes() != null && !request.getServiceTypes().isEmpty();
        boolean hasVehicleCategories = request.getSupportedCategories() != null && !request.getSupportedCategories().isEmpty();
        if (!hasServiceTypes && !hasVehicleCategories) {
            throw new BadRequestException("Please select at least one service category.");
        }

        if (hasServiceTypes) {
            for (ServiceType st : request.getServiceTypes()) {
                profile.addServiceType(st);
                if (st.isVehicleRelated() && st.getLinkedVehicleCategory() != null) {
                    boolean already = profile.getSupportedCategories().stream()
                            .anyMatch(c -> c.getVehicleCategory() == st.getLinkedVehicleCategory());
                    if (!already) {
                        profile.addSupportedCategory(st.getLinkedVehicleCategory());
                    }
                }
            }
        }
        if (hasVehicleCategories) {
            for (VehicleCategory category : request.getSupportedCategories()) {
                boolean already = profile.getSupportedCategories().stream()
                        .anyMatch(c -> c.getVehicleCategory() == category);
                if (!already) {
                    profile.addSupportedCategory(category);
                }
                ServiceType mapped = ServiceType.fromVehicleCategory(category);
                if (mapped != null) {
                    profile.addServiceType(mapped);
                }
            }
        }

        profile = mechanicProfileRepository.save(profile);
        return DtoMapper.toUserSummary(user, profile.getId(), profile.getApprovalStatus());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String loginId = request.resolveLoginIdentifier();
        if (loginId.isEmpty()) {
            throw new BadRequestException("Please enter your phone number or email address.");
        }

        User user = loginId.contains("@")
                ? userRepository.findByEmailIgnoreCase(loginId.toLowerCase())
                        .orElseThrow(() -> new BadCredentialsException("Invalid credentials"))
                : userRepository.findByPhone(loginId)
                        .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        if (request.getExpectedRole() != null && user.getRole() != request.getExpectedRole()) {
            throw new ForbiddenException("This account does not belong to the "
                    + request.getExpectedRole().name().toLowerCase() + " portal.");
        }

        if (!user.isActive()) {
            throw new DisabledException("Account is disabled");
        }

        Long profileId = null;
        MechanicApprovalStatus approvalStatus = null;

        if (user.getRole() == Role.CUSTOMER) {
            profileId = customerProfileRepository.findByUserId(user.getId())
                    .map(CustomerProfile::getId)
                    .orElse(null);
        } else if (user.getRole() == Role.MECHANIC) {
            MechanicProfile mp = mechanicProfileRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Mechanic profile not found."));
            profileId = mp.getId();
            approvalStatus = mp.getApprovalStatus();
            if (approvalStatus == MechanicApprovalStatus.PENDING_APPROVAL) {
                throw new ForbiddenException(
                        "Your mechanic account is awaiting administrator approval. Please try again once approved.");
            }
            if (approvalStatus == MechanicApprovalStatus.REJECTED) {
                String reason = mp.getAdminRemarks() != null ? " Reason: " + mp.getAdminRemarks() : "";
                throw new ForbiddenException("Your mechanic registration was rejected." + reason);
            }
            if (approvalStatus == MechanicApprovalStatus.SUSPENDED) {
                throw new ForbiddenException("Your mechanic account is currently suspended. Please contact support.");
            }
        }

        String token = jwtTokenProvider.generateToken(user.getId(), user.getPhone(), user.getRole());
        return new AuthResponse(token, DtoMapper.toUserSummary(user, profileId, approvalStatus));
    }

    @Transactional(readOnly = true)
    public UserSummaryDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
        Long profileId = null;
        MechanicApprovalStatus approvalStatus = null;
        if (user.getRole() == Role.CUSTOMER) {
            profileId = customerProfileRepository.findByUserId(user.getId())
                    .map(CustomerProfile::getId)
                    .orElse(null);
        } else if (user.getRole() == Role.MECHANIC) {
            MechanicProfile mp = mechanicProfileRepository.findByUserId(user.getId()).orElse(null);
            if (mp != null) {
                profileId = mp.getId();
                approvalStatus = mp.getApprovalStatus();
            }
        }
        return DtoMapper.toUserSummary(user, profileId, approvalStatus);
    }

    private void validateUniqueEmailAndPhone(String email, String phone) {
        if (email != null && userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email address already exists.");
        }
        if (userRepository.existsByPhone(phone)) {
            throw new ConflictException("An account with this phone number already exists.");
        }
    }

    private String normalizeEmailOrNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim().toLowerCase();
    }

    private String trimOrNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        return value.trim();
    }
}
