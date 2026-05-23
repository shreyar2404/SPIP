package com.spip.controller;

import com.spip.dto.AnalyticsDto;
import com.spip.dto.ApiResponse;
import com.spip.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Analytics Controller
 * Base URL: /api/analytics
 */
@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    /** POST /api/analytics/roi - ROI Calculator */
    @PostMapping("/roi")
    public ResponseEntity<ApiResponse<AnalyticsDto.RoiResponse>> calculateRoi(
            @RequestBody AnalyticsDto.RoiRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                analyticsService.calculateRoi(request), "ROI calculated"));
    }

    /** GET /api/analytics/price - Price analytics for city/project */
    @GetMapping("/price")
    public ResponseEntity<ApiResponse<AnalyticsDto.PriceAnalyticsResponse>> priceAnalytics(
            @RequestParam String city,
            @RequestParam(required = false) Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(
                analyticsService.getPriceAnalytics(city, projectId), "Price analytics fetched"));
    }

    /** GET /api/analytics/heatmap - Demand heatmap for a city */
    @GetMapping("/heatmap")
    public ResponseEntity<ApiResponse<AnalyticsDto.HeatmapResponse>> heatmap(
            @RequestParam String city) {
        return ResponseEntity.ok(ApiResponse.success(
                analyticsService.getDemandHeatmap(city), "Heatmap data fetched"));
    }

    /** GET /api/analytics/recommend/{plotId} - Investment recommendation */
    @GetMapping("/recommend/{plotId}")
    public ResponseEntity<ApiResponse<AnalyticsDto.InvestmentRecommendation>> recommend(
            @PathVariable Long plotId) {
        return ResponseEntity.ok(ApiResponse.success(
                analyticsService.getRecommendation(plotId), "Recommendation generated"));
    }
}
