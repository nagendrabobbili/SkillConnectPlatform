package com.skillconnect.repository;

import com.skillconnect.entity.ProviderSparePart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProviderSparePartRepository extends JpaRepository<ProviderSparePart, Long> {
    List<ProviderSparePart> findByMechanicIdOrderByPartNameAsc(Long mechanicId);
    List<ProviderSparePart> findByMechanicIdAndInStockTrueOrderByPartNameAsc(Long mechanicId);
    List<ProviderSparePart> findByInStockTrue();
    Optional<ProviderSparePart> findByIdAndMechanicId(Long id, Long mechanicId);
}
