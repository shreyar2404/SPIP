package com.spip.controller;

import com.spip.dto.ApiResponse;
import com.spip.dto.PlotDto;
import com.spip.entity.Plot;
import com.spip.service.PlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Plot Controller
 * Base URL: /api/plots
 */
@RestController
@RequestMapping("/plots")
@RequiredArgsConstructor
public class PlotController {

    private final PlotService plotService;

    /** GET /api/plots - Filter plots (public) */
    @GetMapping
    public ResponseEntity<ApiResponse<List<PlotDto.PlotResponse>>> filterPlots(
            @ModelAttribute PlotDto.PlotFilterRequest filter) {
        List<PlotDto.PlotResponse> plots = plotService.filterPlots(filter);
        return ResponseEntity.ok(ApiResponse.success(plots, plots.size() + " plots found"));
    }

    /** GET /api/plots/{id} - Get single plot (public) */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PlotDto.PlotResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                plotService.mapToResponse(plotService.getPlotById(id)), "Plot fetched"));
    }

    /** GET /api/plots/project/{projectId} - All plots for a project (public) */
    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<PlotDto.PlotResponse>>> getByProject(
            @PathVariable Long projectId) {
        List<PlotDto.PlotResponse> plots = plotService.getPlotsByProject(projectId);
        return ResponseEntity.ok(ApiResponse.success(plots, "Plots fetched"));
    }

    /** POST /api/plots/project/{projectId} - Add plot to project (builder) */
    @PostMapping("/project/{projectId}")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<PlotDto.PlotResponse>> addPlot(
            @PathVariable Long projectId,
            @RequestBody Plot plot) {
        Plot saved = plotService.addPlot(projectId, plot);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(plotService.mapToResponse(saved), "Plot added"));
    }

    /** POST /api/plots/compare - Compare multiple plots */
    @PostMapping("/compare")
    public ResponseEntity<ApiResponse<PlotDto.PlotComparisonResponse>> compare(
            @Valid @RequestBody PlotDto.PlotComparisonRequest request) {
        PlotDto.PlotComparisonResponse comparison = plotService.comparePlots(request.getPlotIds());
        return ResponseEntity.ok(ApiResponse.success(comparison, "Comparison complete"));
    }

    /** PUT /api/plots/{id}/price - Update plot price (builder/admin) */
    @PutMapping("/{id}/price")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<PlotDto.PlotResponse>> updatePrice(
            @PathVariable Long id,
            @Valid @RequestBody PlotDto.UpdatePriceRequest request) {
        Plot updated = plotService.updatePrice(id, request.getPricePerSqft());
        return ResponseEntity.ok(ApiResponse.success(
                plotService.mapToResponse(updated), "Price updated"));
    }
}
