package com.spip.service;

import com.spip.entity.OtpVerification;
import com.spip.entity.User;
import com.spip.exception.BusinessException;
import com.spip.repository.OtpRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

/**
 * OTP Service - generates, validates, and manages OTPs
 * OTPs expire after 5 minutes
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private final OtpRepository otpRepository;
    private final EmailService emailService;

    @Value("${otp.expiry.minutes:5}")
    private int otpExpiryMinutes;

    private final SecureRandom secureRandom = new SecureRandom();

    /**
     * Generate a 6-digit OTP
     */
    private String generateOtp() {
        int otp = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(otp);
    }

    /**
     * Create and send email verification OTP
     */
    @Transactional
    public void sendEmailVerificationOtp(User user) {
        // Invalidate previous OTPs
        otpRepository.invalidatePreviousOtps(user, OtpVerification.OtpType.EMAIL_VERIFICATION);

        String otp = generateOtp();
        OtpVerification otpVerification = OtpVerification.builder()
                .user(user)
                .otp(otp)
                .otpType(OtpVerification.OtpType.EMAIL_VERIFICATION)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .build();

        otpRepository.save(otpVerification);
        emailService.sendEmailVerificationOtp(user.getEmail(), otp, user.getFirstName());
        log.info("Email verification OTP sent to: {}", user.getEmail());
    }

    /**
     * Create and send password reset OTP
     */
    @Transactional
    public void sendPasswordResetOtp(User user) {
        otpRepository.invalidatePreviousOtps(user, OtpVerification.OtpType.PASSWORD_RESET);

        String otp = generateOtp();
        OtpVerification otpVerification = OtpVerification.builder()
                .user(user)
                .otp(otp)
                .otpType(OtpVerification.OtpType.PASSWORD_RESET)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .build();

        otpRepository.save(otpVerification);
        emailService.sendPasswordResetOtp(user.getEmail(), otp, user.getFirstName());
        log.info("Password reset OTP sent to: {}", user.getEmail());
    }

    /**
     * Verify OTP for given user and type
     */
    @Transactional
    public boolean verifyOtp(User user, String otp, OtpVerification.OtpType otpType) {
        OtpVerification otpVerification = otpRepository
                .findTopByUserAndOtpTypeAndIsUsedFalseOrderByCreatedAtDesc(user, otpType)
                .orElseThrow(() -> new BusinessException("No OTP found. Please request a new one."));

        if (!otpVerification.isValid()) {
            throw new BusinessException("OTP has expired. Please request a new one.");
        }

        if (!otpVerification.getOtp().equals(otp)) {
            throw new BusinessException("Invalid OTP. Please try again.");
        }

        // Mark OTP as used
        otpVerification.setIsUsed(true);
        otpRepository.save(otpVerification);
        return true;
    }

    /**
     * Scheduled task to clean up expired OTPs every hour
     */
    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void cleanupExpiredOtps() {
        otpRepository.deleteExpiredOtps(LocalDateTime.now());
        log.debug("Expired OTPs cleaned up");
    }
}
