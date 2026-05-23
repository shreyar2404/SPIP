package com.spip.dto;

import com.spip.entity.LegalDetails;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * DTOs for Analytics and Legal Services
 */
public class AnalyticsDto {

    // ======= ROI Calculator Request =======
    @Data
    public static class RoiRequest {
        private Long plotId;
        private BigDecimal investmentAmount;
        private Integer holdingPeriodYears;
        private Double expectedAppreciationRate; // Annual % e.g. 12.5
    }

    // ======= ROI Response =======
    @Data
    public static class RoiResponse {
        private BigDecimal investmentAmount;
        private Integer holdingPeriodYears;
        private Double appreciationRate;
        private BigDecimal projectedValue;
        private BigDecimal expectedProfit;
        private Double roiPercentage;
        private List<YearlyProjection> yearlyProjections;
        private String recommendation;
    }

    // ======= Yearly Projection =======
    @Data
    public static class YearlyProjection {
        private Integer year;
        private BigDecimal projectedValue;
        private BigDecimal profit;
    }

    // ======= Price Analytics Response =======
    @Data
    public static class PriceAnalyticsResponse {
        private BigDecimal currentPricePerSqft;
        private BigDecimal averagePriceInCity;
        private BigDecimal minPriceInCity;
        private BigDecimal maxPriceInCity;
        private Double priceGrowthPercentage;
        private String priceCategory; // BELOW_MARKET, AT_MARKET, ABOVE_MARKET
    }

    // ======= Demand Heatmap Response =======
    @Data
    public static class HeatmapResponse {
        private String city;
        private List<HeatmapPoint> points;
    }

    // ======= Heatmap Point =======
    @Data
    public static class HeatmapPoint {
        private Double latitude;
        private Double longitude;
        private Integer demandScore; // 0-100
        private String area;
        private BigDecimal avgPrice;
    }

    // ======= Investment Recommendation =======
    @Data
    public static class InvestmentRecommendation {
        private Long plotId;
        private String plotNumber;
        private BigDecimal totalPrice;
        private Integer score; // 0-100
        private String grade; // A, B, C, D
        private List<String> pros;
        private List<String> cons;
        private String summary;
    }

    // ======= Legal Details DTO =======
    @Data
    public static class LegalDetailsDto {
        private Long id;
        private Long projectId;
        private LegalDetails.KathaType kathaType;
        private String reraStatus;
        private LocalDateTime reraExpiryDate;
        private String dcConversionStatus;
        private String dcConversionNumber;
        private Integer riskScore;
        private String riskCategory;
        private String legalSummary;
        private Boolean isLitigationFree;
        private Boolean isBankApproved;
    }

    // ======= Legal Details Create Request =======
    @Data
    public static class LegalDetailsRequest {
        private Long projectId;
        private LegalDetails.KathaType kathaType;
        private String reraStatus;
        private String dcConversionStatus;
        private String dcConversionNumber;
        private Boolean isLitigationFree;
        private Boolean isBankApproved;
    }
}
