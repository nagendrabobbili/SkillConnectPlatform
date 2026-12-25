package com.skillconnect.dto.mechanic;

import com.skillconnect.entity.MechanicApprovalStatus;

public class MechanicDashboardDto {
    private MechanicApprovalStatus approvalStatus;
    private String adminRemarks;
    private boolean available;
    private long pendingRequests;
    private long acceptedJobs;
    private long inProgressJobs;
    private long completedJobs;
    private double averageRating;
    private int totalReviews;

    public MechanicDashboardDto() {
    }

    public MechanicApprovalStatus getApprovalStatus() {
        return approvalStatus;
    }

    public void setApprovalStatus(MechanicApprovalStatus approvalStatus) {
        this.approvalStatus = approvalStatus;
    }

    public String getAdminRemarks() {
        return adminRemarks;
    }

    public void setAdminRemarks(String adminRemarks) {
        this.adminRemarks = adminRemarks;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public long getPendingRequests() {
        return pendingRequests;
    }

    public void setPendingRequests(long pendingRequests) {
        this.pendingRequests = pendingRequests;
    }

    public long getAcceptedJobs() {
        return acceptedJobs;
    }

    public void setAcceptedJobs(long acceptedJobs) {
        this.acceptedJobs = acceptedJobs;
    }

    public long getInProgressJobs() {
        return inProgressJobs;
    }

    public void setInProgressJobs(long inProgressJobs) {
        this.inProgressJobs = inProgressJobs;
    }

    public long getCompletedJobs() {
        return completedJobs;
    }

    public void setCompletedJobs(long completedJobs) {
        this.completedJobs = completedJobs;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public int getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(int totalReviews) {
        this.totalReviews = totalReviews;
    }
}
