package com.spip.service;

import com.spip.dto.AuthDto;
import com.spip.entity.OtpVerification;
import com.spip.entity.User;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.UserRepository;
import com.spip.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Authentication Service
 * CHANGES:
 *   - Added updateProfile() to fix "No static resource auth/profile" error
 *   - Added changePassword() method
 *   - updateProfile saves address and profession
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationManager authenticationManager;
    private final OtpService otpService;
    private final ModelMapper modelMapper;

    /** Register a new user and send email verification OTP */
    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already registered. Please login.");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole() != null ? request.getRole() : User.Role.CUSTOMER)
                .isEmailVerified(false)
                .isActive(true)
                .build();

        userRepository.save(user);
        log.info("New user registered: {}", user.getEmail());

        otpService.sendEmailVerificationOtp(user);

        String token = jwtTokenProvider.generateToken(user.getEmail());
        return new AuthDto.AuthResponse(token, mapToUserDto(user),
                "Registration successful! Please verify your email with the OTP sent.");
    }

    /** Login user with email and password */
    @Transactional(readOnly = true)
    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getIsEmailVerified()) {
            otpService.sendEmailVerificationOtp(user);
            throw new BusinessException("Email not verified. A new OTP has been sent to your email.");
        }

        String token = jwtTokenProvider.generateToken(authentication);
        log.info("User logged in: {}", user.getEmail());

        return new AuthDto.AuthResponse(token, mapToUserDto(user), "Login successful!");
    }

    /** Verify email using OTP */
    @Transactional
    public String verifyEmail(AuthDto.OtpRequest request) {
        User user = getUserByEmail(request.getEmail());
        otpService.verifyOtp(user, request.getOtp(), OtpVerification.OtpType.EMAIL_VERIFICATION);

        user.setIsEmailVerified(true);
        userRepository.save(user);
        log.info("Email verified for: {}", user.getEmail());

        return "Email verified successfully! You can now login.";
    }

    /** Resend email verification OTP */
    @Transactional
    public String resendOtp(AuthDto.ResendOtpRequest request) {
        User user = getUserByEmail(request.getEmail());

        if (user.getIsEmailVerified()) {
            throw new BusinessException("Email is already verified.");
        }

        otpService.sendEmailVerificationOtp(user);
        return "OTP resent to " + request.getEmail();
    }

    /** Initiate forgot password — sends reset OTP */
    @Transactional
    public String forgotPassword(AuthDto.ForgotPasswordRequest request) {
        User user = getUserByEmail(request.getEmail());
        otpService.sendPasswordResetOtp(user);
        return "Password reset OTP sent to " + request.getEmail();
    }

    /** Verify OTP and reset password */
    @Transactional
    public String resetPassword(AuthDto.ResetPasswordRequest request) {
        User user = getUserByEmail(request.getEmail());
        otpService.verifyOtp(user, request.getOtp(), OtpVerification.OtpType.PASSWORD_RESET);

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password reset for: {}", user.getEmail());

        return "Password reset successfully! Please login with your new password.";
    }

    /** Get current user profile */
    @Transactional(readOnly = true)
    public AuthDto.UserDto getCurrentUser(String email) {
        User user = getUserByEmail(email);
        return mapToUserDto(user);
    }

    /**
     * Update user profile (firstName, lastName, phoneNumber, address, profession).
     * FIX: This was missing — caused "No static resource auth/profile" 404 error.
     */
    @Transactional
    public AuthDto.UserDto updateProfile(String email, AuthDto.UpdateProfileRequest request) {
        User user = getUserByEmail(email);

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        if (request.getPhoneNumber() != null) {
            user.setPhoneNumber(request.getPhoneNumber());
        }
        if (request.getAddress() != null) {
            user.setAddress(request.getAddress());
        }
        if (request.getProfession() != null) {
            user.setProfession(request.getProfession());
        }

        userRepository.save(user);
        log.info("Profile updated for: {}", email);

        return mapToUserDto(user);
    }

    /**
     * Change password — requires current password verification.
     */
    @Transactional
    public String changePassword(String email, AuthDto.ChangePasswordRequest request) {
        User user = getUserByEmail(email);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException("Current password is incorrect.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed for: {}", email);

        return "Password changed successfully!";
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    private AuthDto.UserDto mapToUserDto(User user) {
        return modelMapper.map(user, AuthDto.UserDto.class);
    }
}