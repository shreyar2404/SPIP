package com.spip.service;

import com.spip.dto.BookingDto;
import com.spip.entity.Booking;
import com.spip.entity.Payment;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Payment Service
 * CHANGES:
 *   - simulatePayment() now handles all PaymentMethod types
 *   - CASH method always returns PENDING (pending office visit)
 *   - Other methods use 90% success simulation
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingService bookingService;

    /**
     * Initiate payment for a booking.
     * Supports: UPI, CREDIT_CARD, DEBIT_CARD, NET_BANKING, CASH
     */
    @Transactional
    public BookingDto.PaymentResponse initiatePayment(BookingDto.PaymentRequest request) {
        Booking booking = bookingService.getBookingById(request.getBookingId());

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new BusinessException("Payment can only be initiated for PENDING bookings.");
        }

        if (booking.getBlockExpiresAt().isBefore(LocalDateTime.now())) {
            throw new BusinessException("Booking session expired. Please start a new booking.");
        }

        paymentRepository.findByBookingId(request.getBookingId()).ifPresent(p -> {
            throw new BusinessException("Payment already initiated for this booking.");
        });

        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();

        Payment.PaymentMethod method = request.getPaymentMethod();
        boolean isCash = (method == Payment.PaymentMethod.CASH);

        // CASH = always PENDING (customer pays in person); others = simulated
        boolean paymentSuccess = !isCash && simulatePayment(request);

        Payment.PaymentStatus paymentStatus = isCash
                ? Payment.PaymentStatus.PENDING
                : (paymentSuccess ? Payment.PaymentStatus.SUCCESS : Payment.PaymentStatus.FAILED);

        String gatewayResponse = isCash
                ? "{\"status\":\"PENDING\",\"message\":\"Awaiting cash payment at office\"}"
                : (paymentSuccess
                ? "{\"status\":\"SUCCESS\",\"txnId\":\"" + transactionId + "\"}"
                : "{\"status\":\"FAILED\",\"reason\":\"Payment declined\"}");

        Payment payment = Payment.builder()
                .booking(booking)
                .transactionId(transactionId)
                .upiId(request.getUpiId())
                .amount(booking.getTotalAmount())
                .paymentMethod(method)
                .status(paymentStatus)
                .escrowStatus(paymentSuccess ? Payment.EscrowStatus.HELD : null)
                .gatewayResponse(gatewayResponse)
                .build();

        if (!paymentSuccess && !isCash) {
            payment.setFailureReason("Payment declined by gateway (simulated)");
        }

        paymentRepository.save(payment);

        // Only confirm booking on actual success (not CASH)
        if (paymentSuccess) {
            bookingService.confirmBooking(booking.getId());
            log.info("Payment SUCCESS for booking {}. TxnId: {}",
                    booking.getReferenceNumber(), transactionId);
        } else if (isCash) {
            log.info("Cash payment request submitted for booking {}.", booking.getReferenceNumber());
        } else {
            log.warn("Payment FAILED for booking {}", booking.getReferenceNumber());
        }

        return buildPaymentResponse(payment, booking.getReferenceNumber());
    }

    /** Admin: Release escrow to builder after document verification */
    @Transactional
    public BookingDto.PaymentResponse releaseEscrow(Long paymentId) {
        Payment payment = getPaymentById(paymentId);

        if (payment.getEscrowStatus() != Payment.EscrowStatus.HELD) {
            throw new BusinessException("Escrow is not in HELD state. Current: " + payment.getEscrowStatus());
        }

        payment.setEscrowStatus(Payment.EscrowStatus.RELEASED);
        payment.setEscrowReleaseDate(LocalDateTime.now());
        paymentRepository.save(payment);

        log.info("Escrow released for payment id: {}", paymentId);
        return buildPaymentResponse(payment, payment.getBooking().getReferenceNumber());
    }

    /** Admin: Refund escrow to customer on cancellation */
    @Transactional
    public BookingDto.PaymentResponse refundEscrow(Long paymentId) {
        Payment payment = getPaymentById(paymentId);

        if (payment.getEscrowStatus() != Payment.EscrowStatus.HELD) {
            throw new BusinessException("Can only refund from HELD escrow state.");
        }

        payment.setEscrowStatus(Payment.EscrowStatus.REFUNDED);
        payment.setStatus(Payment.PaymentStatus.REFUNDED);
        paymentRepository.save(payment);

        log.info("Escrow refunded for payment id: {}", paymentId);
        return buildPaymentResponse(payment, payment.getBooking().getReferenceNumber());
    }

    /** Get payment by booking ID */
    @Transactional(readOnly = true)
    public BookingDto.PaymentResponse getPaymentByBooking(Long bookingId) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for booking: " + bookingId));
        return buildPaymentResponse(payment, payment.getBooking().getReferenceNumber());
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", id));
    }

    /**
     * Simulates payment gateway for all methods.
     * UPI: fails if upiId contains "fail", else 90% success.
     * Card / Net Banking: 90% success.
     * Cash: never called (handled above).
     */
    private boolean simulatePayment(BookingDto.PaymentRequest request) {
        Payment.PaymentMethod method = request.getPaymentMethod();

        if (method == Payment.PaymentMethod.UPI) {
            String upiId = request.getUpiId();
            if (upiId == null || upiId.isBlank()) return false;
            if (upiId.toLowerCase().contains("fail")) return false;
        }
        // 90% success for all simulated methods
        return Math.random() < 0.9;
    }

    private BookingDto.PaymentResponse buildPaymentResponse(Payment payment, String refNumber) {
        BookingDto.PaymentResponse response = new BookingDto.PaymentResponse();
        response.setId(payment.getId());
        response.setTransactionId(payment.getTransactionId());
        response.setBookingId(payment.getBooking().getId());
        response.setReferenceNumber(refNumber);
        response.setAmount(payment.getAmount());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setStatus(payment.getStatus());
        response.setEscrowStatus(payment.getEscrowStatus());
        response.setCreatedAt(payment.getCreatedAt());
        response.setMessage(
                payment.getStatus() == Payment.PaymentStatus.SUCCESS
                        ? "Payment successful! Booking confirmed."
                        : payment.getStatus() == Payment.PaymentStatus.PENDING
                        ? "Cash payment request submitted. Please visit our office to complete."
                        : "Payment failed: " + payment.getFailureReason()
        );
        return response;
    }
}