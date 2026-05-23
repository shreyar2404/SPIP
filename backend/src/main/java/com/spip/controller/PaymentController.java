package com.spip.controller;

import com.spip.dto.ApiResponse;
import com.spip.dto.BookingDto;
import com.spip.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Payment Controller
 * Base URL: /api/payments
 */
@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    /** POST /api/payments/initiate - Initiate UPI payment */
    @PostMapping("/initiate")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<BookingDto.PaymentResponse>> initiatePayment(
            @Valid @RequestBody BookingDto.PaymentRequest request) {
        BookingDto.PaymentResponse response = paymentService.initiatePayment(request);
        return ResponseEntity.ok(ApiResponse.success(response, response.getMessage()));
    }

    /** GET /api/payments/booking/{bookingId} - Get payment for a booking */
    @GetMapping("/booking/{bookingId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<BookingDto.PaymentResponse>> getByBooking(
            @PathVariable Long bookingId) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.getPaymentByBooking(bookingId), "Payment details fetched"));
    }

    /** PUT /api/payments/{id}/release - Admin: release escrow to builder */
    @PutMapping("/{id}/release")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookingDto.PaymentResponse>> releaseEscrow(
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.releaseEscrow(id), "Escrow released to builder"));
    }

    /** PUT /api/payments/{id}/refund - Admin: refund escrow to customer */
    @PutMapping("/{id}/refund")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookingDto.PaymentResponse>> refundEscrow(
            @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.refundEscrow(id), "Escrow refunded to customer"));
    }
}
