package com.skillconnect.repository;

import com.skillconnect.entity.MechanicApprovalStatus;
import com.skillconnect.entity.MechanicProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MechanicProfileRepository extends JpaRepository<MechanicProfile, Long>, JpaSpecificationExecutor<MechanicProfile> {
    Optional<MechanicProfile> findByUserId(Long userId);

    long countByApprovalStatus(MechanicApprovalStatus status);

    @Query("SELECT DISTINCT m FROM MechanicProfile m JOIN FETCH m.user " +
           "LEFT JOIN FETCH m.supportedCategories LEFT JOIN FETCH m.serviceTypes " +
           "WHERE m.approvalStatus = :status ORDER BY m.createdAt DESC")
    List<MechanicProfile> findByApprovalStatusWithDetails(@Param("status") MechanicApprovalStatus status);

    @Query("SELECT DISTINCT m FROM MechanicProfile m JOIN FETCH m.user " +
           "LEFT JOIN FETCH m.supportedCategories LEFT JOIN FETCH m.serviceTypes " +
           "ORDER BY m.createdAt DESC")
    List<MechanicProfile> findAllWithDetails();

    @Query("SELECT m FROM MechanicProfile m JOIN FETCH m.user " +
           "LEFT JOIN FETCH m.supportedCategories LEFT JOIN FETCH m.serviceTypes WHERE m.id = :id")
    Optional<MechanicProfile> findByIdWithDetails(@Param("id") Long id);
}
