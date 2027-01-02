package com.skillconnect.controller;

import com.skillconnect.dto.ai.RecommendationRequest;
import com.skillconnect.dto.ai.RecommendationResponse;
import com.skillconnect.dto.common.ServiceCategoryDto;
import com.skillconnect.entity.ServiceType;
import com.skillconnect.service.AiRecommendationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class PublicServiceController {

    private final AiRecommendationService aiRecommendationService;

    public PublicServiceController(AiRecommendationService aiRecommendationService) {
        this.aiRecommendationService = aiRecommendationService;
    }

    @GetMapping("/services")
    public ResponseEntity<List<ServiceCategoryDto>> getAllServiceCategories() {
        List<ServiceCategoryDto> list = Arrays.stream(ServiceType.values())
                .map(st -> new ServiceCategoryDto(
                        st.name(),
                        st.getDisplayName(),
                        st.getDescription(),
                        st.isVehicleRelated()))
                .toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping("/recommendations")
    public ResponseEntity<RecommendationResponse> recommendProviders(
            @Valid @RequestBody RecommendationRequest request) {
        return ResponseEntity.ok(aiRecommendationService.recommend(request));
    }
}
