package com.spip.repository;

import com.spip.entity.OtpVerification;
import com.spip.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface OtpRepository extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findTopByUserAndOtpTypeAndIsUsedFalseOrderByCreatedAtDesc(
            User user, OtpVerification.OtpType otpType);

    @Modifying
    @Transactional
    @Query("UPDATE OtpVerification o SET o.isUsed = true WHERE o.user = :user AND o.otpType = :otpType")
    void invalidatePreviousOtps(User user, OtpVerification.OtpType otpType);

    @Modifying
    @Transactional
    @Query("DELETE FROM OtpVerification o WHERE o.expiresAt < :now OR o.isUsed = true")
    void deleteExpiredOtps(LocalDateTime now);
}
