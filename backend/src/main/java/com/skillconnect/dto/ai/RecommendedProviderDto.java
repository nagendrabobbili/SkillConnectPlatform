package com.skillconnect.dto.ai;

import com.skillconnect.dto.mechanic.MechanicDto;
import java.util.List;

public class RecommendedProviderDto {
    private MechanicDto provider;
    private Double distanceKm;
    private List<String> matchingParts;
    private int matchScore;
    private List<String> matchReasons;

    public RecommendedProviderDto() {
    }

    public MechanicDto getProvider() {
        return provider;
    }

    public void setProvider(MechanicDto provider) {
        this.provider = provider;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public List<String> getMatchingParts() {
        return matchingParts;
    }

    public void setMatchingParts(List<String> matchingParts) {
        this.matchingParts = matchingParts;
    }

    public int getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(int matchScore) {
        this.matchScore = matchScore;
    }

    public List<String> getMatchReasons() {
        return matchReasons;
    }

    public void setMatchReasons(List<String> matchReasons) {
        this.matchReasons = matchReasons;
    }
}
