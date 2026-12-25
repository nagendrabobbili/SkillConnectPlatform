package com.skillconnect.controller;

import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.VehicleCategory;
import com.skillconnect.service.MechanicDiscoveryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/mechanics")
public class PublicMechanicController {

    private final MechanicDiscoveryService discoveryService;

    public PublicMechanicController(MechanicDiscoveryService discoveryService) {
        this.discoveryService = discoveryService;
    }

    @GetMapping
    public ResponseEntity<List<MechanicDto>> findMechanics(
            @RequestParam(required = false) VehicleCategory category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer minExperience,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) String specialization,
            @RequestParam(required = false) Boolean available,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(discoveryService.findApprovedMechanics(
                category, city, minExperience, minRating, specialization, available, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MechanicDto> getMechanicDetails(@PathVariable Long id) {
        return ResponseEntity.ok(discoveryService.getPublicMechanicDetails(id));
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<List<ReviewDto>> getMechanicReviews(@PathVariable Long id) {
        return ResponseEntity.ok(discoveryService.getMechanicReviews(id));
    }
}
