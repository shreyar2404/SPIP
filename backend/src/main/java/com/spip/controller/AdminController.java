package com.spip.controller;

import com.spip.dto.ApiResponse;
import com.spip.dto.AdminDto;
import com.spip.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Admin Controller — /api/admin/**
 * All endpoints require ADMIN role.
 */
@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    /** GET /api/admin/stats - platform-wide counts */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminDto.StatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getStats(), "Stats fetched"));
    }

    /** GET /api/admin/users - all users with role info */
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<java.util.List<AdminDto.UserSummary>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllUsers(), "Users fetched"));
    }

    /** GET /api/admin/bookings - all bookings across platform */
    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<java.util.List<AdminDto.BookingSummary>>> getAllBookings() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllBookings(), "Bookings fetched"));
    }

    /** GET /api/admin/projects - all projects with builder info */
    @GetMapping("/projects")
    public ResponseEntity<ApiResponse<java.util.List<AdminDto.ProjectSummary>>> getAllProjects() {
        return ResponseEntity.ok(ApiResponse.success(adminService.getAllProjects(), "Projects fetched"));
    }
}
