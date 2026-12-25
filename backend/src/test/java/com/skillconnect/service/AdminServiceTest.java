package com.skillconnect.service;

import com.skillconnect.dto.admin.MechanicApprovalUpdateRequest;
import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.entity.MechanicApprovalStatus;
import com.skillconnect.entity.MechanicProfile;
import com.skillconnect.entity.Role;
import com.skillconnect.entity.User;
import com.skillconnect.exception.BadRequestException;
import com.skillconnect.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private CustomerProfileRepository customerProfileRepository;
    @Mock
    private MechanicProfileRepository mechanicProfileRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private ReviewRepository reviewRepository;

    @InjectMocks
    private AdminService adminService;

    @Test
    void updateMechanicApproval_approveActivatesAccount() {
        User user = new User("Arjun", "arjun@x.com", "900", "hash", Role.MECHANIC);
        user.setActive(false);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(user);
        mp.setApprovalStatus(MechanicApprovalStatus.PENDING_APPROVAL);

        MechanicApprovalUpdateRequest req = new MechanicApprovalUpdateRequest();
        req.setApprovalStatus(MechanicApprovalStatus.APPROVED);
        req.setRemarks("Verified workshop documents.");

        when(mechanicProfileRepository.findByIdWithDetails(20L)).thenReturn(Optional.of(mp));
        when(mechanicProfileRepository.save(any(MechanicProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        MechanicDto dto = adminService.updateMechanicApproval(20L, req);

        assertEquals(MechanicApprovalStatus.APPROVED, dto.getApprovalStatus());
        assertTrue(user.isActive());
    }

    @Test
    void updateMechanicApproval_suspendDisablesAccountAndAvailability() {
        User user = new User("Arjun", "arjun@x.com", "900", "hash", Role.MECHANIC);
        user.setActive(true);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(user);
        mp.setAvailable(true);
        mp.setApprovalStatus(MechanicApprovalStatus.APPROVED);

        MechanicApprovalUpdateRequest req = new MechanicApprovalUpdateRequest();
        req.setApprovalStatus(MechanicApprovalStatus.SUSPENDED);
        req.setRemarks("Policy violation.");

        when(mechanicProfileRepository.findByIdWithDetails(20L)).thenReturn(Optional.of(mp));
        when(mechanicProfileRepository.save(any(MechanicProfile.class))).thenAnswer(inv -> inv.getArgument(0));

        MechanicDto dto = adminService.updateMechanicApproval(20L, req);

        assertEquals(MechanicApprovalStatus.SUSPENDED, dto.getApprovalStatus());
        assertFalse(user.isActive());
        assertFalse(mp.isAvailable());
    }

    @Test
    void updateMechanicApproval_cannotRevertToPending() {
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(new User("Arjun", "arjun@x.com", "900", "hash", Role.MECHANIC));

        MechanicApprovalUpdateRequest req = new MechanicApprovalUpdateRequest();
        req.setApprovalStatus(MechanicApprovalStatus.PENDING_APPROVAL);

        when(mechanicProfileRepository.findByIdWithDetails(20L)).thenReturn(Optional.of(mp));

        assertThrows(BadRequestException.class, () -> adminService.updateMechanicApproval(20L, req));
    }
}
