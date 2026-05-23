package com.spip.service;

import com.spip.dto.AnalyticsDto;
import com.spip.entity.Plot;
import com.spip.entity.Project;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.PlotRepository;
import com.spip.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

/**
 * Analytics Service
 * - ROI Calculator
 * - Price analytics per sqft
 * - Demand heatmap (mock logic)
 * - Investment recommendations
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final PlotRepository plotRepository;
    private final ProjectRepository projectRepository;

    /**
     * ROI Calculator - compound appreciation model
     */
    @Transactional(readOnly = true)
    public AnalyticsDto.RoiResponse calculateRoi(AnalyticsDto.RoiRequest request) {
        BigDecimal investment = request.getInvestmentAmount();
        int years = request.getHoldingPeriodYears();
        double rate = request.getExpectedAppreciationRate() / 100.0;

        List<AnalyticsDto.YearlyProjection> projections = new ArrayList<>();
        BigDecimal current = investment;

        for (int year = 1; year <= years; year++) {
            current = current.multiply(BigDecimal.valueOf(1 + rate))
                    .setScale(2, RoundingMode.HALF_UP);
            BigDecimal profit = current.subtract(investment);

            AnalyticsDto.YearlyProjection proj = new AnalyticsDto.YearlyProjection();
            proj.setYear(year);
            proj.setProjectedValue(current);
            proj.setProfit(profit);
            projections.add(proj);
        }

        BigDecimal finalValue = projections.get(projections.size() - 1).getProjectedValue();
        BigDecimal totalProfit = finalValue.subtract(investment);
        double roi = totalProfit.divide(investment, 4, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100)).doubleValue();

        AnalyticsDto.RoiResponse response = new AnalyticsDto.RoiResponse();
        response.setInvestmentAmount(investment);
        response.setHoldingPeriodYears(years);
        response.setAppreciationRate(request.getExpectedAppreciationRate());
        response.setProjectedValue(finalValue);
        response.setExpectedProfit(totalProfit);
        response.setRoiPercentage(roi);
        response.setYearlyProjections(projections);
        response.setRecommendation(getRecommendation(roi, years));
        return response;
    }

    /**
     * Price analytics for a city
     */
    @Transactional(readOnly = true)
    public AnalyticsDto.PriceAnalyticsResponse getPriceAnalytics(String city, Long projectId) {
        BigDecimal avgPrice = plotRepository.findAveragePricePerSqftByCity(city);
        if (avgPrice == null) avgPrice = BigDecimal.ZERO;

        AnalyticsDto.PriceAnalyticsResponse response = new AnalyticsDto.PriceAnalyticsResponse();
        response.setAveragePriceInCity(avgPrice);
        response.setPriceGrowthPercentage(12.5); // Mock: real system would use historical data

        if (projectId != null) {
            Project project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new ResourceNotFoundException("Project", projectId));
            response.setCurrentPricePerSqft(project.getPricePerSqft());

            // Compare to city average
            if (project.getPricePerSqft() != null && avgPrice.compareTo(BigDecimal.ZERO) > 0) {
                int cmp = project.getPricePerSqft().compareTo(avgPrice);
                if (cmp < 0) response.setPriceCategory("BELOW_MARKET");
                else if (cmp == 0) response.setPriceCategory("AT_MARKET");
                else response.setPriceCategory("ABOVE_MARKET");
            }
        }

        // Mock min/max for demo
        response.setMinPriceInCity(avgPrice.multiply(BigDecimal.valueOf(0.7)).setScale(2, RoundingMode.HALF_UP));
        response.setMaxPriceInCity(avgPrice.multiply(BigDecimal.valueOf(1.4)).setScale(2, RoundingMode.HALF_UP));
        return response;
    }

    /**
     * Demand heatmap - returns mock hotspot data for a city
     */
    @Transactional(readOnly = true)
    public AnalyticsDto.HeatmapResponse getDemandHeatmap(String city) {
        List<Project> projects = projectRepository.findActiveProjectsByCity(city);

        List<AnalyticsDto.HeatmapPoint> points = new ArrayList<>();
        for (Project project : projects) {
            if (project.getLatitude() != null && project.getLongitude() != null) {
                long available = plotRepository.countAvailablePlotsByProject(project.getId());
                int totalPlots = project.getTotalPlots() != null ? project.getTotalPlots() : 1;
                int soldPercentage = (int) (((totalPlots - available) * 100.0) / totalPlots);

                AnalyticsDto.HeatmapPoint point = new AnalyticsDto.HeatmapPoint();
                point.setLatitude(project.getLatitude());
                point.setLongitude(project.getLongitude());
                point.setDemandScore(soldPercentage);
                point.setArea(project.getLocation());
                point.setAvgPrice(project.getPricePerSqft());
                points.add(point);
            }
        }

        AnalyticsDto.HeatmapResponse response = new AnalyticsDto.HeatmapResponse();
        response.setCity(city);
        response.setPoints(points);
        return response;
    }

    /**
     * Investment recommendation for a plot (score 0-100)
     */
    @Transactional(readOnly = true)
    public AnalyticsDto.InvestmentRecommendation getRecommendation(Long plotId) {
        Plot plot = plotRepository.findById(plotId)
                .orElseThrow(() -> new ResourceNotFoundException("Plot", plotId));

        int score = 50; // base
        List<String> pros = new ArrayList<>();
        List<String> cons = new ArrayList<>();

        // Facing direction bonus
        if (plot.getFacingDirection() == Plot.FacingDirection.NORTH ||
                plot.getFacingDirection() == Plot.FacingDirection.EAST) {
            score += 10; pros.add("Vastu-compliant facing direction (" + plot.getFacingDirection() + ")");
        } else {
            cons.add("South/West facing may have lower resale demand");
        }

        // Corner plot bonus
        if (Boolean.TRUE.equals(plot.getCornerPlot())) {
            score += 10; pros.add("Corner plot - higher resale value");
        }

        // Road facing bonus
        if (Boolean.TRUE.equals(plot.getRoadFacing())) {
            score += 8; pros.add("Road-facing plot - better accessibility");
        }

        // Price comparison
        BigDecimal cityAvg = plotRepository.findAveragePricePerSqftByCity(
                plot.getProject().getCity());
        if (cityAvg != null && plot.getPricePerSqft().compareTo(cityAvg) < 0) {
            score += 12; pros.add("Priced below city average - good entry point");
        } else {
            cons.add("Priced at or above city average");
        }

        // RERA check
        if (plot.getProject().getReraNumber() != null) {
            score += 10; pros.add("RERA registered project - legally secure");
        } else {
            score -= 10; cons.add("No RERA number - verify legal status");
        }

        score = Math.min(Math.max(score, 0), 100);
        String grade = score >= 80 ? "A" : score >= 65 ? "B" : score >= 50 ? "C" : "D";

        AnalyticsDto.InvestmentRecommendation rec = new AnalyticsDto.InvestmentRecommendation();
        rec.setPlotId(plotId);
        rec.setPlotNumber(plot.getPlotNumber());
        rec.setTotalPrice(plot.getTotalPrice());
        rec.setScore(score);
        rec.setGrade(grade);
        rec.setPros(pros);
        rec.setCons(cons);
        rec.setSummary("Investment Grade " + grade + " (" + score + "/100). " +
                (score >= 65 ? "Recommended for investment." : "Proceed with caution."));
        return rec;
    }

    private String getRecommendation(double roi, int years) {
        if (roi > 100) return "Excellent investment! Expected to more than double in " + years + " years.";
        if (roi > 50) return "Good investment with solid returns over " + years + " years.";
        if (roi > 20) return "Moderate returns. Consider long-term holding.";
        return "Low returns projected. Consider other investment options.";
    }
}
