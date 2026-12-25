package com.skillconnect.service;

import com.skillconnect.dto.auth.AuthResponse;
import com.skillconnect.dto.auth.CustomerRegisterRequest;
import com.skillconnect.dto.auth.LoginRequest;
import com.skillconnect.dto.auth.MechanicRegisterRequest;
import com.skillconnect.dto.auth.UserSummaryDto;
import com.skillconnect.entity.*;
import com.skillconnect.exception.ConflictException;
import com.skillconnect.exception.ForbiddenException;
import com.skillconnect.repository.CustomerProfileRepository;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.UserRepository;
import com.skillconnect.security.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private CustomerProfileRepository customerProfileRepository;
    @Mock
    private MechanicProfileRepository mechanicProfileRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthService authService;

    @Test
    void registerCustomer_hashesPasswordAndReturnsToken() {
        CustomerRegisterRequest req = new CustomerRegisterRequest();
        req.setFullName("Ravi Kumar");
        req.setEmail("ravi@example.com");
        req.setPhone("9876543210");
        req.setPassword("Password@1");
        req.setCity("Hyderabad");

        when(userRepository.existsByEmailIgnoreCase("ravi@example.com")).thenReturn(false);
        when(userRepository.existsByPhone("9876543210")).thenReturn(false);
        when(passwordEncoder.encode("Password@1")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(customerProfileRepository.save(any(CustomerProfile.class))).thenAnswer(inv -> {
            CustomerProfile cp = inv.getArgument(0);
            cp.setId(10L);
            return cp;
        });
        when(jwtTokenProvider.generateToken(1L, "9876543210", Role.CUSTOMER)).thenReturn("jwt-token");

        AuthResponse response = authService.registerCustomer(req);

        assertEquals("jwt-token", response.getToken());
        assertEquals(Role.CUSTOMER, response.getUser().getRole());
        assertEquals(10L, response.getUser().getProfileId());
        verify(passwordEncoder).encode("Password@1");
    }

    @Test
    void registerCustomer_withoutEmailSucceedsForRuralUsers() {
        CustomerRegisterRequest req = new CustomerRegisterRequest();
        req.setFullName("Suresh Reddy");
        req.setEmail("   ");
        req.setPhone("9988776655");
        req.setPassword("Password@1");
        req.setCity("Nalgonda");

        when(userRepository.existsByPhone("9988776655")).thenReturn(false);
        when(passwordEncoder.encode("Password@1")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(3L);
            return u;
        });
        when(customerProfileRepository.save(any(CustomerProfile.class))).thenAnswer(inv -> {
            CustomerProfile cp = inv.getArgument(0);
            cp.setId(13L);
            return cp;
        });
        when(jwtTokenProvider.generateToken(3L, "9988776655", Role.CUSTOMER)).thenReturn("phone-jwt");

        AuthResponse response = authService.registerCustomer(req);

        assertEquals("phone-jwt", response.getToken());
        assertNull(response.getUser().getEmail());
        assertEquals("9988776655", response.getUser().getPhone());
        verify(userRepository, never()).existsByEmailIgnoreCase(any());
    }

    @Test
    void login_byPhoneNumberSucceedsWithoutEmail() {
        User user = new User("Suresh", null, "9988776655", "hashed-pw", Role.CUSTOMER);
        user.setId(3L);
        CustomerProfile cp = new CustomerProfile(user, "Main St", "Nalgonda");
        cp.setId(13L);

        LoginRequest req = new LoginRequest();
        req.setIdentifier("9988776655");
        req.setPassword("Password@1");
        req.setExpectedRole(Role.CUSTOMER);

        when(userRepository.findByPhone("9988776655")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Password@1", "hashed-pw")).thenReturn(true);
        when(customerProfileRepository.findByUserId(3L)).thenReturn(Optional.of(cp));
        when(jwtTokenProvider.generateToken(3L, "9988776655", Role.CUSTOMER)).thenReturn("phone-jwt");

        AuthResponse res = authService.login(req);

        assertEquals("phone-jwt", res.getToken());
        assertEquals("9988776655", res.getUser().getPhone());
    }

    @Test
    void registerCustomer_duplicateEmailThrowsConflict() {
        CustomerRegisterRequest req = new CustomerRegisterRequest();
        req.setEmail("taken@example.com");
        req.setPhone("9876543210");

        when(userRepository.existsByEmailIgnoreCase("taken@example.com")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.registerCustomer(req));
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerMechanic_withoutEmailSetsPendingApprovalStatus() {
        MechanicRegisterRequest req = new MechanicRegisterRequest();
        req.setFullName("Arjun Mehta");
        req.setEmail(null);
        req.setPhone("9123456780");
        req.setPassword("Password@1");
        req.setExperienceYears(6);
        req.setSpecialization("Engine & Brake Repair");
        req.setSupportedCategories(Set.of(VehicleCategory.TWO_WHEELER, VehicleCategory.FOUR_WHEELER));
        req.setWorkshopAddress("Plot 12, MG Road");
        req.setCity("Bengaluru");

        when(userRepository.existsByPhone("9123456780")).thenReturn(false);
        when(passwordEncoder.encode("Password@1")).thenReturn("hashed-pw");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(2L);
            return u;
        });
        when(mechanicProfileRepository.save(any(MechanicProfile.class))).thenAnswer(inv -> {
            MechanicProfile mp = inv.getArgument(0);
            mp.setId(20L);
            return mp;
        });

        UserSummaryDto summary = authService.registerMechanic(req);

        assertEquals(Role.MECHANIC, summary.getRole());
        assertNull(summary.getEmail());
        assertEquals(MechanicApprovalStatus.PENDING_APPROVAL, summary.getApprovalStatus());
    }

    @Test
    void login_pendingMechanicIsBlocked() {
        User user = new User("Arjun", "arjun@example.com", "9123456780", "hashed-pw", Role.MECHANIC);
        user.setId(2L);
        MechanicProfile mp = new MechanicProfile();
        mp.setId(20L);
        mp.setUser(user);
        mp.setApprovalStatus(MechanicApprovalStatus.PENDING_APPROVAL);

        LoginRequest req = new LoginRequest();
        req.setEmail("arjun@example.com");
        req.setPassword("Password@1");
        req.setExpectedRole(Role.MECHANIC);

        when(userRepository.findByEmailIgnoreCase("arjun@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Password@1", "hashed-pw")).thenReturn(true);
        when(mechanicProfileRepository.findByUserId(2L)).thenReturn(Optional.of(mp));

        assertThrows(ForbiddenException.class, () -> authService.login(req));
    }

    @Test
    void login_wrongPortalRoleThrowsForbidden() {
        User user = new User("Ravi", "ravi@example.com", "9876543210", "hashed-pw", Role.CUSTOMER);
        user.setId(1L);

        LoginRequest req = new LoginRequest();
        req.setEmail("ravi@example.com");
        req.setPassword("Password@1");
        req.setExpectedRole(Role.ADMIN);

        when(userRepository.findByEmailIgnoreCase("ravi@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Password@1", "hashed-pw")).thenReturn(true);

        assertThrows(ForbiddenException.class, () -> authService.login(req));
    }

    @Test
    void login_wrongPasswordThrowsBadCredentials() {
        User user = new User("Ravi", "ravi@example.com", "9876543210", "hashed-pw", Role.CUSTOMER);
        LoginRequest req = new LoginRequest();
        req.setEmail("ravi@example.com");
        req.setPassword("WrongPass");

        when(userRepository.findByEmailIgnoreCase("ravi@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("WrongPass", "hashed-pw")).thenReturn(false);

        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }
}
