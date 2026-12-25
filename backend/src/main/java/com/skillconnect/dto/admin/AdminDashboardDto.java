package com.skillconnect.dto.admin;

public class AdminDashboardDto {
    private long totalCustomers;
    private long totalMechanics;
    private long approvedMechanics;
    private long pendingMechanics;
    private long rejectedMechanics;
    private long suspendedMechanics;
    private long totalBookings;
    private long pendingBookings;
    private long activeBookings;
    private long completedBookings;
    private long totalReviews;

    public AdminDashboardDto() {
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalMechanics() {
        return totalMechanics;
    }

    public void setTotalMechanics(long totalMechanics) {
        this.totalMechanics = totalMechanics;
    }

    public long getApprovedMechanics() {
        return approvedMechanics;
    }

    public void setApprovedMechanics(long approvedMechanics) {
        this.approvedMechanics = approvedMechanics;
    }

    public long getPendingMechanics() {
        return pendingMechanics;
    }

    public void setPendingMechanics(long pendingMechanics) {
        this.pendingMechanics = pendingMechanics;
    }

    public long getRejectedMechanics() {
        return rejectedMechanics;
    }

    public void setRejectedMechanics(long rejectedMechanics) {
        this.rejectedMechanics = rejectedMechanics;
    }

    public long getSuspendedMechanics() {
        return suspendedMechanics;
    }

    public void setSuspendedMechanics(long suspendedMechanics) {
        this.suspendedMechanics = suspendedMechanics;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getPendingBookings() {
        return pendingBookings;
    }

    public void setPendingBookings(long pendingBookings) {
        this.pendingBookings = pendingBookings;
    }

    public long getActiveBookings() {
        return activeBookings;
    }

    public void setActiveBookings(long activeBookings) {
        this.activeBookings = activeBookings;
    }

    public long getCompletedBookings() {
        return completedBookings;
    }

    public void setCompletedBookings(long completedBookings) {
        this.completedBookings = completedBookings;
    }

    public long getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(long totalReviews) {
        this.totalReviews = totalReviews;
    }
}
