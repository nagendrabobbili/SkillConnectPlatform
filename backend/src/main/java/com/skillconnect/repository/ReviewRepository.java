package com.skillconnect.repository;

import com.skillconnect.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByBookingId(Long bookingId);

    @Query("SELECT r FROM Review r " +
           "JOIN FETCH r.customer c JOIN FETCH c.user " +
           "JOIN FETCH r.mechanic m JOIN FETCH m.user " +
           "JOIN FETCH r.booking " +
           "WHERE m.id = :mechanicId ORDER BY r.createdAt DESC")
    List<Review> findByMechanicIdWithDetails(@Param("mechanicId") Long mechanicId);

    @Query("SELECT r FROM Review r " +
           "JOIN FETCH r.customer c JOIN FETCH c.user " +
           "JOIN FETCH r.mechanic m JOIN FETCH m.user " +
           "JOIN FETCH r.booking " +
           "ORDER BY r.createdAt DESC")
    List<Review> findAllWithDetails();

    @Query("SELECT COALESCE(AVG(r.rating), 0), COUNT(r) FROM Review r WHERE r.mechanic.id = :mechanicId")
    List<Object[]> getRatingStatsForMechanic(@Param("mechanicId") Long mechanicId);
}
