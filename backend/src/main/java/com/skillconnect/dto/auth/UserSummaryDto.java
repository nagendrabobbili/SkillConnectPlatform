package com.skillconnect.dto.auth;

import com.skillconnect.entity.MechanicApprovalStatus;
import com.skillconnect.entity.Role;

public class UserSummaryDto {
    private Long id;
    private Long profileId;
    private String fullName;
    private String email;
    private String phone;
    private Role role;
    private boolean active;
    private MechanicApprovalStatus approvalStatus;

    public UserSummaryDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProfileId() {
        return profileId;
    }

    public void setProfileId(Long profileId) {
        this.profileId = profileId;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public MechanicApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(MechanicApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }
}
