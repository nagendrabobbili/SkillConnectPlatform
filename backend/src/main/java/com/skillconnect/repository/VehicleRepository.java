package com.skillconnect.repository;

import com.skillconnect.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<Vehicle> findByIdAndCustomerId(Long id, Long customerId);
    boolean existsByCustomerIdAndRegistrationNumberIgnoreCase(Long customerId, String registrationNumber);
    boolean existsByCustomerIdAndRegistrationNumberIgnoreCaseAndIdNot(Long customerId, String registrationNumber, Long id);
}
