package com.skillconnect.repository;

import com.skillconnect.entity.Booking;
import com.skillconnect.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b " +
           "JOIN FETCH b.customer c JOIN FETCH c.user " +
           "JOIN FETCH b.mechanic m JOIN FETCH m.user " +
           "LEFT JOIN FETCH b.vehicle " +
           "LEFT JOIN FETCH b.review " +
           "WHERE b.id = :id")
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT b FROM Booking b " +
           "JOIN FETCH b.customer c JOIN FETCH c.user " +
           "JOIN FETCH b.mechanic m JOIN FETCH m.user " +
           "LEFT JOIN FETCH b.vehicle " +
           "LEFT JOIN FETCH b.review " +
           "WHERE c.id = :customerId AND (:status IS NULL OR b.status = :status) " +
           "ORDER BY b.createdAt DESC")
    List<Booking> findByCustomerIdWithDetails(@Param("customerId") Long customerId,
                                              @Param("status") BookingStatus status);

    @Query("SELECT b FROM Booking b " +
           "JOIN FETCH b.customer c JOIN FETCH c.user " +
           "JOIN FETCH b.mechanic m JOIN FETCH m.user " +
           "LEFT JOIN FETCH b.vehicle " +
           "LEFT JOIN FETCH b.review " +
           "WHERE m.id = :mechanicId AND b.status IN :statuses " +
           "ORDER BY b.createdAt DESC")
    List<Booking> findByMechanicIdAndStatusInWithDetails(@Param("mechanicId") Long mechanicId,
                                                         @Param("statuses") List<BookingStatus> statuses);

    @Query("SELECT b FROM Booking b " +
           "JOIN FETCH b.customer c JOIN FETCH c.user " +
           "JOIN FETCH b.mechanic m JOIN FETCH m.user " +
           "LEFT JOIN FETCH b.vehicle " +
           "LEFT JOIN FETCH b.review " +
           "WHERE (:status IS NULL OR b.status = :status) " +
           "ORDER BY b.createdAt DESC")
    List<Booking> findAllWithDetails(@Param("status") BookingStatus status);

    long countByStatus(BookingStatus status);
    long countByMechanicIdAndStatus(Long mechanicId, BookingStatus status);
    long countByCustomerId(Long customerId);
    long countByCustomerIdAndStatus(Long customerId, BookingStatus status);
    boolean existsByVehicleIdAndStatusIn(Long vehicleId, List<BookingStatus> statuses);
}
