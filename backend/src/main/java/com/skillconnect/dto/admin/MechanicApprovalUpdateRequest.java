package com.skillconnect.dto.admin;

import com.skillconnect.entity.MechanicApprovalStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class MechanicApprovalUpdateRequest {

    @NotNull(message = "Approval status is required.")
    private MechanicApprovalStatus approvalStatus;

    @Size(max = 1000, message = "Remarks must not exceed 1000 characters.")
    private String remarks;

    public MechanicApprovalUpdateRequest() {
    }

    public MechanicApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(MechanicApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
