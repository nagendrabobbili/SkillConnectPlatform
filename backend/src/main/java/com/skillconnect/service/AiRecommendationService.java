package com.skillconnect.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillconnect.dto.ai.RecommendationRequest;
import com.skillconnect.dto.ai.RecommendationResponse;
import com.skillconnect.dto.ai.RecommendedProviderDto;
import com.skillconnect.entity.*;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ProviderSparePartRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * AI-assisted problem analyzer & provider recommender.
 * Uses Google Gemini API when GEMINI_API_KEY is configured on the server;
 * falls back honestly to a deterministic multilingual keyword analyzer ("SMART_MATCH").
 * Ranks real approved providers using Haversine distance, real in-stock spare parts, and ratings.
 */
@Service
public class AiRecommendationService {

    private static final Logger log = LoggerFactory.getLogger(AiRecommendationService.class);

    private final MechanicProfileRepository mechanicProfileRepository;
    private final ProviderSparePartRepository sparePartRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String geminiApiKey;
    private final String geminiModel;

    public AiRecommendationService(
            MechanicProfileRepository mechanicProfileRepository,
            ProviderSparePartRepository sparePartRepository,
            ObjectMapper objectMapper,
            @Value("${app.ai.gemini.api-key:}") String geminiApiKey,
            @Value("${app.ai.gemini.model:gemini-2.5-flash}") String geminiModel) {
        this.mechanicProfileRepository = mechanicProfileRepository;
        this.sparePartRepository = sparePartRepository;
        this.objectMapper = objectMapper;
        this.geminiApiKey = geminiApiKey != null ? geminiApiKey.trim() : "";
        this.geminiModel = geminiModel != null && !geminiModel.isBlank() ? geminiModel.trim() : "gemini-2.5-flash";
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
    }

    @Transactional(readOnly = true)
    public RecommendationResponse recommend(RecommendationRequest request) {
        ProblemAnalysis analysis = null;
        String mode = "SMART_MATCH";

        if (!geminiApiKey.isEmpty()) {
            try {
                analysis = analyzeWithGemini(request.getProblemDescription(), request.getPreferredServiceType());
                if (analysis != null) {
                    mode = "GEMINI_AI";
                }
            } catch (Exception ex) {
                log.warn("Gemini AI analysis unavailable, falling back to SMART_MATCH: {}", ex.getMessage());
            }
        }

        if (analysis == null) {
            analysis = analyzeWithKeywords(request.getProblemDescription(), request.getPreferredServiceType());
        }

        if (request.getPreferredServiceType() != null) {
            analysis.serviceType = request.getPreferredServiceType();
        }

        List<RecommendedProviderDto> ranked = rankProviders(request, analysis);

        RecommendationResponse response = new RecommendationResponse();
        response.setAnalysisMode(mode);
        response.setDetectedServiceType(analysis.serviceType);
        response.setDetectedServiceLabel(analysis.serviceType.getDisplayName());
        response.setIssueSummary(analysis.issueSummary);
        response.setSuggestedParts(analysis.suggestedParts);
        response.setUrgency(analysis.urgency);
        response.setAdvice(analysis.advice);
        response.setRecommendations(ranked);
        return response;
    }

    private ProblemAnalysis analyzeWithGemini(String description, ServiceType preferred) throws Exception {
        String validCategories = Arrays.stream(ServiceType.values())
                .map(Enum::name)
                .reduce((a, b) -> a + ", " + b)
                .orElse("TWO_WHEELER_MECHANIC");

        String prompt = "You are a helpful local service diagnostic assistant for India (customers may speak English, Telugu, Hindi, Tamil, etc.). "
                + "Analyze the customer problem and return ONLY valid JSON with these exact keys: "
                + "serviceType (must be one of: " + validCategories + "), "
                + "issueSummary (short clear English summary under 20 words), "
                + "suggestedParts (array of 1 to 4 likely spare parts or materials needed, short common names), "
                + "urgency (LOW, MEDIUM, or HIGH), "
                + "advice (one short safety or preparation tip under 25 words). "
                + (preferred != null ? "Customer preferred category: " + preferred.name() + ". " : "")
                + "Customer problem: " + description;

        Map<String, Object> payload = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("responseMimeType", "application/json", "temperature", 0.2)
        );

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel + ":generateContent?key=" + geminiApiKey;

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(12))
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                .build();

        HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
        if (httpResponse.statusCode() < 200 || httpResponse.statusCode() >= 300) {
            throw new IllegalStateException("Gemini API returned HTTP " + httpResponse.statusCode());
        }

        JsonNode root = objectMapper.readTree(httpResponse.body());
        String jsonText = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
        if (jsonText.isBlank()) {
            return null;
        }

        JsonNode parsed = objectMapper.readTree(jsonText);
        ProblemAnalysis result = new ProblemAnalysis();
        String rawType = parsed.path("serviceType").asText("TWO_WHEELER_MECHANIC").trim().toUpperCase();
        try {
            result.serviceType = ServiceType.valueOf(rawType);
        } catch (IllegalArgumentException ex) {
            result.serviceType = ServiceType.TWO_WHEELER_MECHANIC;
        }
        result.issueSummary = parsed.path("issueSummary").asText("General service inspection required.");
        result.urgency = parsed.path("urgency").asText("MEDIUM");
        result.advice = parsed.path("advice").asText("Keep the area safe and accessible for the service professional.");

        List<String> parts = new ArrayList<>();
        if (parsed.has("suggestedParts") && parsed.get("suggestedParts").isArray()) {
            for (JsonNode p : parsed.get("suggestedParts")) {
                String name = p.asText("").trim();
                if (!name.isEmpty()) parts.add(name);
            }
        }
        result.suggestedParts = parts;
        return result;
    }

    ProblemAnalysis analyzeWithKeywords(String description, ServiceType preferred) {
        String text = description == null ? "" : description.toLowerCase(Locale.ROOT);
        ProblemAnalysis a = new ProblemAnalysis();
        List<String> parts = new ArrayList<>();
        a.urgency = "MEDIUM";

        if (preferred != null) {
            a.serviceType = preferred;
        } else if (containsAny(text, "pipe", "tap", "leak", "water", "drain", "flush", "tank", "sink", "toilet", "bathroom", "paani", "neellu")) {
            a.serviceType = ServiceType.PLUMBING;
        } else if (containsAny(text, "wire", "wiring", "switch", "mcb", "fan", "light", "socket", "power", "current", "inverter", "shock", "fuse", "bijli")) {
            a.serviceType = ServiceType.ELECTRICAL;
        } else if (containsAny(text, "ac ", "air condition", "fridge", "refrigerator", "washing machine", "geyser", "microwave", "cooler", "cooling", "gas refill")) {
            a.serviceType = ServiceType.AC_APPLIANCE_REPAIR;
        } else if (containsAny(text, "door", "wood", "lock", "hinge", "cupboard", "furniture", "window", "wardrobe", "carpenter", "table", "chair")) {
            a.serviceType = ServiceType.CARPENTRY;
        } else if (containsAny(text, "clean", "sofa", "deep clean", "kitchen clean", "bathroom clean", "sanitize", "maid")) {
            a.serviceType = ServiceType.HOME_CLEANING;
        } else if (containsAny(text, "paint", "wall", "putty", "primer", "damp", "seepage paint", "ceiling paint")) {
            a.serviceType = ServiceType.PAINTING;
        } else if (containsAny(text, "car", "suv", "hatchback", "sedan", "radiator", "steering", "bumper", "windshield", "four wheeler", "4 wheeler")) {
            a.serviceType = ServiceType.FOUR_WHEELER_MECHANIC;
        } else {
            a.serviceType = ServiceType.TWO_WHEELER_MECHANIC;
        }

        // Suggest common parts/materials based on symptoms
        if (containsAny(text, "brake", "squeak", "stopping")) parts.add("Brake Pad");
        if (containsAny(text, "start", "spark", "plug", "ignition")) { parts.add("Spark Plug"); parts.add("Battery"); }
        if (containsAny(text, "oil", "service", "engine")) { parts.add("Engine Oil"); parts.add("Oil Filter"); }
        if (containsAny(text, "tyre", "tire", "puncture", "flat", "air")) { parts.add("Tyre Tube"); parts.add("Puncture Kit"); }
        if (containsAny(text, "chain", "sprocket")) parts.add("Chain Lube");
        if (containsAny(text, "clutch")) parts.add("Clutch Cable");
        if (containsAny(text, "battery", "dead", "drain")) parts.add("Battery");
        if (containsAny(text, "leak", "pipe", "drip", "tap")) { parts.add("PVC Pipe"); parts.add("Teflon Tape"); parts.add("Washer"); }
        if (containsAny(text, "flush", "toilet")) parts.add("Flush Valve");
        if (containsAny(text, "switch", "socket")) parts.add("Switch Module");
        if (containsAny(text, "mcb", "trip", "fuse", "short")) { parts.add("MCB Breaker"); parts.add("Copper Wire"); a.urgency = "HIGH"; }
        if (containsAny(text, "fan", "slow")) parts.add("Fan Capacitor");
        if (containsAny(text, "ac", "cool", "gas")) { parts.add("AC Gas"); parts.add("Capacitor"); }
        if (containsAny(text, "door", "hinge")) parts.add("Door Hinge");
        if (containsAny(text, "lock", "key")) parts.add("Door Lock");

        if (parts.isEmpty()) {
            parts.add("Inspection Tools");
        }

        a.suggestedParts = parts.stream().distinct().limit(4).toList();
        a.issueSummary = "Matched to " + a.serviceType.getDisplayName() + " based on your description.";
        a.advice = a.serviceType == ServiceType.ELECTRICAL
                ? "Turn off the main switch/MCB before the electrician arrives if sparks or shocks occur."
                : a.serviceType == ServiceType.PLUMBING
                ? "Close the nearby water valve to prevent further leakage until the plumber reaches."
                : "Share a clear landmark or pin your location so the professional arrives prepared.";
        return a;
    }

    private List<RecommendedProviderDto> rankProviders(RecommendationRequest request, ProblemAnalysis analysis) {
        List<MechanicProfile> approved = mechanicProfileRepository.findByApprovalStatusWithDetails(MechanicApprovalStatus.APPROVED);
        Map<Long, List<ProviderSparePart>> partsByProvider = new HashMap<>();
        for (ProviderSparePart part : sparePartRepository.findByInStockTrue()) {
            partsByProvider.computeIfAbsent(part.getMechanic().getId(), k -> new ArrayList<>()).add(part);
        }

        List<String> lowerSuggested = analysis.suggestedParts.stream()
                .map(s -> s.toLowerCase(Locale.ROOT))
                .toList();

        String requestedCity = StringUtils.hasText(request.getCity()) ? request.getCity().trim().toLowerCase(Locale.ROOT) : "";
        boolean hasCoords = request.getLatitude() != null && request.getLongitude() != null;
        double maxKm = request.getMaxDistanceKm() != null && request.getMaxDistanceKm() > 0 ? request.getMaxDistanceKm() : 50.0;

        List<RecommendedProviderDto> results = new ArrayList<>();

        for (MechanicProfile mp : approved) {
            if (!mp.getUser().isActive() || !mp.isAvailable()) continue;

            boolean supportsType = supportsServiceType(mp, analysis.serviceType);
            if (!supportsType) continue;

            Double distanceKm = null;
            if (hasCoords && mp.getLatitude() != null && mp.getLongitude() != null) {
                distanceKm = round1(haversineKm(request.getLatitude(), request.getLongitude(), mp.getLatitude(), mp.getLongitude()));
                if (distanceKm > maxKm) continue;
            } else if (!requestedCity.isEmpty() && !mp.getCity().toLowerCase(Locale.ROOT).contains(requestedCity)) {
                continue;
            }

            List<String> matchingParts = new ArrayList<>();
            for (ProviderSparePart stocked : partsByProvider.getOrDefault(mp.getId(), List.of())) {
                String stockedLower = stocked.getPartName().toLowerCase(Locale.ROOT);
                boolean hit = lowerSuggested.stream().anyMatch(s -> stockedLower.contains(s) || s.contains(stockedLower));
                if (hit) matchingParts.add(stocked.getPartName());
            }

            int score = 40; // Base for approved, available & exact category match
            List<String> reasons = new ArrayList<>();
            reasons.add("Matches " + analysis.serviceType.getDisplayName());

            if (!matchingParts.isEmpty()) {
                int partBoost = Math.min(30, matchingParts.size() * 15);
                score += partBoost;
                reasons.add("In stock: " + String.join(", ", matchingParts));
            }
            if (distanceKm != null) {
                if (distanceKm <= 3) score += 20;
                else if (distanceKm <= 10) score += 14;
                else if (distanceKm <= 25) score += 8;
                else score += 3;
                reasons.add(distanceKm + " km away");
            } else if (!requestedCity.isEmpty()) {
                score += 10;
                reasons.add("Serves " + mp.getCity());
            }
            if (mp.getTotalReviews() > 0) {
                score += (int) Math.round((mp.getAverageRating() / 5.0) * 10);
                reasons.add(DtoMapper.roundRating(mp.getAverageRating()) + "★ rating (" + mp.getTotalReviews() + ")");
            } else if (mp.getExperienceYears() >= 5) {
                score += 5;
                reasons.add(mp.getExperienceYears() + " yrs experience");
            }

            RecommendedProviderDto dto = new RecommendedProviderDto();
            dto.setProvider(DtoMapper.toMechanicDto(mp, false));
            dto.setDistanceKm(distanceKm);
            dto.setMatchingParts(matchingParts);
            dto.setMatchScore(Math.min(100, score));
            dto.setMatchReasons(reasons);
            results.add(dto);
        }

        results.sort(Comparator.comparingInt(RecommendedProviderDto::getMatchScore).reversed()
                .thenComparing(r -> r.getDistanceKm() != null ? r.getDistanceKm() : Double.MAX_VALUE));
        return results;
    }

    private boolean supportsServiceType(MechanicProfile mp, ServiceType target) {
        if (mp.getServiceTypes().stream().anyMatch(s -> s.getServiceType() == target)) {
            return true;
        }
        if (target.isVehicleRelated() && target.getLinkedVehicleCategory() != null) {
            return mp.getSupportedCategories().stream()
                    .anyMatch(c -> c.getVehicleCategory() == target.getLinkedVehicleCategory());
        }
        return false;
    }

    private boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }

    public static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        final double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }

    static class ProblemAnalysis {
        ServiceType serviceType;
        String issueSummary;
        List<String> suggestedParts;
        String urgency;
        String advice;
    }
}
