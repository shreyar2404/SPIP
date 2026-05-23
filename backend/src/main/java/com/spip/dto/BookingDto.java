package com.spip.dto;

import com.spip.entity.Booking;
import com.spip.entity.Payment;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTOs for Booking and Payment
 */
public class BookingDto {

    // ======= Block Plot Request =======
    @Data
    public static class BlockPlotRequest {
        @NotNull(message = "Plot ID is required")
        private Long plotId;

        @NotNull(message = "Token amount is required")
        private BigDecimal tokenAmount;
    }

    // ======= Booking Response =======
    @Data
    public static class BookingResponse {
        private Long id;
        private String referenceNumber;
        private String bookingToken;
        private Long plotId;
        private String plotNumber;
        private String projectName;
        private Long customerId;
        private String customerName;
        private String customerEmail;      // FIX: added for builder view
        private String customerPhone;      // FIX: added for builder view
        private BigDecimal tokenAmount;
        private BigDecimal totalAmount;
        private Booking.BookingStatus status;
        private LocalDateTime blockExpiresAt;
        private LocalDateTime confirmedAt;
        private LocalDateTime createdAt;
        private Long secondsRemaining;
    }

    // ======= Payment Request =======
    @Data
    public static class PaymentRequest {
        @NotNull
        private Long bookingId;

        private String upiId;                   // Only for UPI
        private String transactionReference;    // NEFT/RTGS/IMPS/Bank Transfer ref
        private String chequeNumber;            // For CHEQUE method

        @NotNull
        private Payment.PaymentMethod paymentMethod;
    }

    // ======= Payment Response =======
    @Data
    public static class PaymentResponse {
        private Long id;
        private String transactionId;
        private Long bookingId;
        private String referenceNumber;
        private BigDecimal amount;
        private Payment.PaymentMethod paymentMethod;
        private Payment.PaymentStatus status;
        private Payment.EscrowStatus escrowStatus;
        private LocalDateTime createdAt;
        private String message;
    }

    // ======= Escrow Action Request =======
    @Data
    public static class EscrowActionRequest {
        @NotNull
        private Long paymentId;

        @NotNull
        private String action; // RELEASE or REFUND
    }
}