package com.skillconnect.config;

import com.skillconnect.entity.Role;
import com.skillconnect.entity.User;
import com.skillconnect.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates an initial Administrator account on first startup if no ADMIN exists.
 * Public admin registration is intentionally disabled for security.
 */
@Component
public class AdminDataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminDataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminFullName;
    private final String adminEmail;
    private final String adminPhone;
    private final String adminPassword;

    public AdminDataInitializer(UserRepository userRepository,
                                PasswordEncoder passwordEncoder,
                                @Value("${app.admin.full-name}") String adminFullName,
                                @Value("${app.admin.email}") String adminEmail,
                                @Value("${app.admin.phone}") String adminPhone,
                                @Value("${app.admin.password}") String adminPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminFullName = adminFullName;
        this.adminEmail = adminEmail;
        this.adminPhone = adminPhone;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (userRepository.countByRole(Role.ADMIN) == 0 && !userRepository.existsByEmailIgnoreCase(adminEmail)) {
            User admin = new User(
                    adminFullName,
                    adminEmail.trim().toLowerCase(),
                    adminPhone.trim(),
                    passwordEncoder.encode(adminPassword),
                    Role.ADMIN
            );
            userRepository.save(admin);
            log.info("Initialized default SkillConnect administrator account: {}", admin.getEmail());
        }
    }
}
