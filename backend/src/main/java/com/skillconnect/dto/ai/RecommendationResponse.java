package com.skillconnect.dto.ai;

import com.skillconnect.entity.ServiceType;
import java.util.List;

public class RecommendationResponse {
    // "GEMINI_AI" when Google Gemini API responded, or "SMART_MATCH" for deterministic fallback
    private String analysisMode;
    private ServiceType detectedServiceType;
    private String detectedServiceLabel;
    private String issueSummary;
    private List<String> suggestedParts;
    private String urgency;
    private String advice;
    private List<RecommendedProviderDto> recommendations;

    public RecommendationResponse() {
    }

    public String getAnalysisMode() {
        return analysisMode;
    }

    public void setAnalysisMode(String analysisMode) {
        this.analysisMode = analysisMode;
    }

    public ServiceType getDetectedServiceType() {
        return detectedServiceType;
    }

    public void setDetectedServiceType(ServiceType detectedServiceType) {
        this.detectedServiceType = detectedServiceType;
    }

    public String getDetectedServiceLabel() {
        return detectedServiceLabel;
    }

    public void setDetectedServiceLabel(String detectedServiceLabel) {
        this.detectedServiceLabel = detectedServiceLabel;
    }

    public String getIssueSummary() {
        return issueSummary;
    }

    public void setIssueSummary(String issueSummary) {
        this.issueSummary = issueSummary;
    }

    public List<String> getSuggestedParts() {
        return suggestedParts;
    }

    public void setSuggestedParts(List<String> suggestedParts) {
        this.suggestedParts = suggestedParts;
    }

    public String getUrgency() {
        return urgency;
    }

    public void setUrgency(String urgency) {
        this.urgency = urgency;
    }

    public String getAdvice() {
        return advice;
    }

    public void setAdvice(String advice) {
        this.advice = advice;
    }

    public List<RecommendedProviderDto> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<RecommendedProviderDto> recommendations) {
        this.recommendations = recommendations;
    }
}
