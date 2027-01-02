package com.skillconnect.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillconnect.dto.ai.RecommendationRequest;
import com.skillconnect.dto.ai.RecommendationResponse;
import com.skillconnect.entity.*;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ProviderSparePartRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiRecommendationServiceTest {

    @Mock
    private MechanicProfileRepository mechanicProfileRepository;
    @Mock
    private ProviderSparePartRepository sparePartRepository;

    @Test
    void recommend_detectsPlumbingAndPrioritizesNearbyProviderWithPartsInStock() {
        AiRecommendationService service = new AiRecommendationService(
                mechanicProfileRepository, sparePartRepository, new ObjectMapper(), "", "gemini-2.5-flash");

        User u1 = new User("Near Plumber", null, "9111111111", "h", Role.MECHANIC);
        MechanicProfile p1 = new MechanicProfile();
        p1.setId(1L);
        p1.setUser(u1);
        p1.setCity("Hyderabad");
        p1.setLatitude(17.4400);
        p1.setLongitude(78.4500);
        p1.setAvailable(true);
        p1.setApprovalStatus(MechanicApprovalStatus.APPROVED);
        p1.addServiceType(ServiceType.PLUMBING);

        User u2 = new User("Far Plumber", null, "9222222222", "h", Role.MECHANIC);
        MechanicProfile p2 = new MechanicProfile();
        p2.setId(2L);
        p2.setUser(u2);
        p2.setCity("Hyderabad");
        p2.setLatitude(17.5200);
        p2.setLongitude(78.5500);
        p2.setAvailable(true);
        p2.setApprovalStatus(MechanicApprovalStatus.APPROVED);
        p2.addServiceType(ServiceType.PLUMBING);

        ProviderSparePart part = new ProviderSparePart();
        part.setMechanic(p1);
        part.setPartName("PVC Pipe");
        part.setInStock(true);

        when(mechanicProfileRepository.findByApprovalStatusWithDetails(MechanicApprovalStatus.APPROVED))
                .thenReturn(List.of(p2, p1));
        when(sparePartRepository.findByInStockTrue()).thenReturn(List.of(part));

        RecommendationRequest req = new RecommendationRequest();
        req.setProblemDescription("Water pipe leak in bathroom tap");
        req.setLatitude(17.4375);
        req.setLongitude(78.4483);
        req.setMaxDistanceKm(30.0);

        RecommendationResponse res = service.recommend(req);

        assertEquals("SMART_MATCH", res.getAnalysisMode());
        assertEquals(ServiceType.PLUMBING, res.getDetectedServiceType());
        assertEquals(2, res.getRecommendations().size());
        assertEquals(1L, res.getRecommendations().get(0).getProvider().getId());
        assertTrue(res.getRecommendations().get(0).getMatchingParts().contains("PVC Pipe"));
        assertNotNull(res.getRecommendations().get(0).getDistanceKm());
    }
}
