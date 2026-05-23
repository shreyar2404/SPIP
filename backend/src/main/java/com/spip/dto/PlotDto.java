package com.spip.dto;

import com.spip.entity.Plot;
import com.spip.entity.Project;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DTOs for Plot and Project management
 * CHANGES:
 *  - ProjectCreateRequest: added surveyNo, area, totalPlots, builderName, builderContact, builderOfficeAddress
 *  - ProjectResponse: added same new fields
 *  - ProjectResponse: added imagePaths (FIX: builder-uploaded plot images now returned to frontend)
 *  - PlotResponse: added builderName, builderContact, builderOfficeAddress, reraNumber
 */
public class PlotDto {

    // ======= Plot Response DTO =======
    @Data
    public static class PlotResponse {
        private Long id;
        private String plotNumber;
        private BigDecimal areaSqft;
        private BigDecimal lengthFt;
        private BigDecimal breadthFt;
        private Plot.FacingDirection facingDirection;
        private BigDecimal pricePerSqft;
        private BigDecimal totalPrice;
        private Plot.PlotStatus status;
        private Plot.PlotType plotType;
        private Boolean cornerPlot;
        private Boolean roadFacing;
        private BigDecimal roadWidthFt;
        private Long projectId;
        private String projectName;
        private String location;
        private LocalDateTime createdAt;

        // Builder/project details for PlotDetail page
        private String builderName;
        private String builderContact;
        private String builderOfficeAddress;
        private String reraNumber;
    }

    // ======= Plot Filter Request =======
    @Data
    public static class PlotFilterRequest {
        private BigDecimal minPrice;
        private BigDecimal maxPrice;
        private BigDecimal minArea;
        private BigDecimal maxArea;
        private Plot.FacingDirection facingDirection;
        private String city;
        private Long projectId;
        private Boolean cornerPlot;
        private Boolean roadFacing;
        private Plot.PlotStatus status;
        private String sortBy;
        private String sortOrder;
        private Integer page;
        private Integer size;
    }

    // ======= Plot Comparison Request =======
    @Data
    public static class PlotComparisonRequest {
        @NotNull
        private List<Long> plotIds;
    }

    // ======= Plot Comparison Response =======
    @Data
    public static class PlotComparisonResponse {
        private List<PlotResponse> plots;
        private PlotResponse bestValuePlot;
        private String comparisonSummary;
    }

    // ======= Update Plot Price =======
    @Data
    public static class UpdatePriceRequest {
        @NotNull
        private BigDecimal pricePerSqft;
    }

    // ======= Project Create Request =======
    @Data
    public static class ProjectCreateRequest {
        @NotBlank
        private String projectName;

        private String surveyNo;
        private String description;

        @NotBlank
        private String location;

        private String area;

        @NotBlank
        private String city;

        @NotBlank
        private String state;

        @NotBlank
        private String pincode;

        private BigDecimal totalAreaSqft;
        private Integer totalPlots;
        private BigDecimal pricePerSqft;
        private String reraNumber;
        private String amenities;
        private Double latitude;
        private Double longitude;

        private String builderName;
        private String builderContact;
        private String builderOfficeAddress;
    }

    // ======= Project Response DTO =======
    @Data
    public static class ProjectResponse {
        private Long id;
        private String projectName;
        private String surveyNo;
        private String description;
        private String location;
        private String area;
        private String city;
        private String state;
        private String pincode;
        private BigDecimal totalAreaSqft;
        private Integer totalPlots;
        private Integer availablePlots;
        private BigDecimal pricePerSqft;
        private String reraNumber;
        private String amenities;
        private Project.ProjectStatus status;
        private Double latitude;
        private Double longitude;
        private String builderName;
        private String builderContact;
        private String builderOfficeAddress;
        private Long builderId;
        private String layoutImagePath;

        // FIX: imagePaths was missing — builder-uploaded photos were never sent to frontend
        private String imagePaths;

        private LocalDateTime createdAt;
    }
}