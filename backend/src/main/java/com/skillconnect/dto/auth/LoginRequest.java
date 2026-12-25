package com.skillconnect.dto.auth;

import com.skillconnect.entity.Role;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    // Accepts either Phone Number OR Email Address
    private String identifier;

    // Backward-compatible alias for API clients sending "email"
    private String email;

    @NotBlank(message = "Password is required.")
    private String password;

    // Optional role hint sent by role-specific login portals (Customer / Mechanic / Admin)
    private Role expectedRole;

    public LoginRequest() {
    }

    public String getIdentifier() {
        return identifier;
    }

    public void setIdentifier(String identifier) {
        this.identifier = identifier;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String resolveLoginIdentifier() {
        if (identifier != null && !identifier.trim().isEmpty()) {
            return identifier.trim();
        }
        if (email != null && !email.trim().isEmpty()) {
            return email.trim();
        }
        return "";
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public Role getExpectedRole() {
        return expectedRole;
    }

    public void setExpectedRole(Role expectedRole) {
        this.expectedRole = expectedRole;
    }
}
