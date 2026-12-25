package com.skillconnect.dto.booking;

import com.skillconnect.entity.BookingStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class BookingStatusUpdateRequest {

    @NotNull(message = "Target booking status is required.")
    private BookingStatus status;

    @Size(max = 1000, message = "Note must not exceed 1000 characters.")
    private String note;

    public BookingStatusUpdateRequest() {
    }

    public BookingStatus getStatus() {
        return status;
    }

    public void setStatus(BookingStatus status) {
        this.status = status;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
