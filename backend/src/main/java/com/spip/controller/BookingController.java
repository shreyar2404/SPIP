package com.spip.controller;

import com.spip.dto.ApiResponse;
import com.spip.dto.BookingDto;
import com.spip.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Booking Controller
 * Base URL: /api/bookings
 */
@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    /** POST /api/bookings/block - Block a plot (5-minute timer) */
    @PostMapping("/block")
    @PreAuthorize("hasAnyRole('CUSTOMER','ADMIN')")
    public ResponseEntity<ApiResponse<BookingDto.BookingResponse>> blockPlot(
            @Valid @RequestBody BookingDto.BlockPlotRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        BookingDto.BookingResponse response =
                bookingService.blockPlot(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(response, "Plot blocked for 5 minutes. Complete payment now."));
    }

    /** PUT /api/bookings/{id}/cancel - Cancel a booking */
    @PutMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<BookingDto.BookingResponse>> cancel(
            @PathVariable Long id,
            @RequestParam(defaultValue = "Cancelled by user") String reason) {
        return ResponseEntity.ok(ApiResponse.success(
                bookingService.cancelBooking(id, reason), "Booking cancelled"));
    }

    /** PUT /api/bookings/{id}/sold - Builder: mark booking/plot as sold */
    @PutMapping("/{id}/sold")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<BookingDto.BookingResponse>> markAsSold(
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                bookingService.markAsSold(id), "Booking marked as sold"));
    }

    /** GET /api/bookings/my - Get current user's bookings */
    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<BookingDto.BookingResponse>>> getMyBookings(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                bookingService.getCustomerBookings(userDetails.getUsername()), "Bookings fetched"));
    }

    /** GET /api/bookings/builder - Builder: all bookings for their projects */
    @GetMapping("/builder")
    @PreAuthorize("hasAnyRole('BUILDER','ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingDto.BookingResponse>>> getBuilderBookings(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                bookingService.getBuilderBookings(userDetails.getUsername()), "Builder bookings fetched"));
    }

    /** GET /api/bookings/ref/{refNumber} - Get booking by reference */
    @GetMapping("/ref/{refNumber}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<BookingDto.BookingResponse>> getByReference(
            @PathVariable String refNumber) {
        return ResponseEntity.ok(ApiResponse.success(
                bookingService.getBookingByReference(refNumber), "Booking fetched"));
    }

    /** GET /api/bookings/all - Admin: all bookings */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BookingDto.BookingResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(
                bookingService.getAllBookings(), "All bookings fetched"));
    }
}