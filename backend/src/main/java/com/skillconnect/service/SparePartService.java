package com.skillconnect.service;

import com.skillconnect.dto.mechanic.SparePartDto;
import com.skillconnect.dto.mechanic.SparePartRequest;
import com.skillconnect.entity.MechanicProfile;
import com.skillconnect.entity.ProviderSparePart;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ProviderSparePartRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SparePartService {

    private final ProviderSparePartRepository sparePartRepository;
    private final MechanicProfileRepository mechanicProfileRepository;

    public SparePartService(ProviderSparePartRepository sparePartRepository,
                            MechanicProfileRepository mechanicProfileRepository) {
        this.sparePartRepository = sparePartRepository;
        this.mechanicProfileRepository = mechanicProfileRepository;
    }

    @Transactional(readOnly = true)
    public List<SparePartDto> getOwnParts(Long mechanicUserId) {
        MechanicProfile mp = getMechanicByUserId(mechanicUserId);
        return sparePartRepository.findByMechanicIdOrderByPartNameAsc(mp.getId()).stream()
                .map(DtoMapper::toSparePartDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SparePartDto> getPublicPartsForProvider(Long mechanicProfileId) {
        return sparePartRepository.findByMechanicIdAndInStockTrueOrderByPartNameAsc(mechanicProfileId).stream()
                .map(DtoMapper::toSparePartDto)
                .toList();
    }

    @Transactional
    public SparePartDto addPart(Long mechanicUserId, SparePartRequest request) {
        MechanicProfile mp = getMechanicByUserId(mechanicUserId);
        ProviderSparePart part = new ProviderSparePart();
        part.setMechanic(mp);
        part.setPartName(request.getPartName().trim());
        part.setServiceType(request.getServiceType());
        part.setInStock(request.isInStock());
        part.setEstimatedPrice(request.getEstimatedPrice());
        return DtoMapper.toSparePartDto(sparePartRepository.save(part));
    }

    @Transactional
    public SparePartDto updatePart(Long mechanicUserId, Long partId, SparePartRequest request) {
        MechanicProfile mp = getMechanicByUserId(mechanicUserId);
        ProviderSparePart part = sparePartRepository.findByIdAndMechanicId(partId, mp.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Spare part not found in your inventory."));
        part.setPartName(request.getPartName().trim());
        part.setServiceType(request.getServiceType());
        part.setInStock(request.isInStock());
        part.setEstimatedPrice(request.getEstimatedPrice());
        return DtoMapper.toSparePartDto(sparePartRepository.save(part));
    }

    @Transactional
    public void deletePart(Long mechanicUserId, Long partId) {
        MechanicProfile mp = getMechanicByUserId(mechanicUserId);
        ProviderSparePart part = sparePartRepository.findByIdAndMechanicId(partId, mp.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Spare part not found in your inventory."));
        sparePartRepository.delete(part);
    }

    private MechanicProfile getMechanicByUserId(Long userId) {
        return mechanicProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Service provider profile not found."));
    }
}
