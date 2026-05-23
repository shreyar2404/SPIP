package com.spip.dto;

import com.spip.entity.Booking;
import com.spip.entity.Project;
import com.spip.entity.User;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTOs used exclusively by the Admin endpoints.
 */
public class AdminDto {

    /** Platform-wide summary counts shown on the admin dashboard header. */
    @Data
    public static class StatsResponse {
        private long totalUsers;
        private long totalBuilders;
        private long totalCustomers;
        private long totalProjects;
        private long totalPlots;
        private long totalBookings;
        private long confirmedBookings;
        private long pendingBookings;
        private BigDecimal totalRevenue;   // sum of confirmed booking amounts
    }

    /** One row in the Users table. */
    @Data
    public static class UserSummary {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
        private String phoneNumber;
        private User.Role role;
        private Boolean isEmailVerified;
        private Boolean isActive;
        private LocalDateTime createdAt;
        private long bookingCount;         // only meaningful for CUSTOMER role
    }

    /** One row in the Bookings table — rich info for admin. */
    @Data
    public static class BookingSummary {
        private Long id;
        private String referenceNumber;
        // Plot
        private Long plotId;
        private String plotNumber;
        // Project
        private Long projectId;
        private String projectName;
        private String city;
        // Customer
        private Long customerId;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        // Amounts
        private BigDecimal totalAmount;
        private BigDecimal tokenAmount;
        // Status
        private Booking.BookingStatus status;
        private LocalDateTime confirmedAt;
        private LocalDateTime createdAt;
    }

    /** One row in the Projects table. */
    @Data
    public static class ProjectSummary {
        private Long id;
        private String projectName;
        private String city;
        private String state;
        private Integer totalPlots;
        private Integer availablePlots;
        private BigDecimal pricePerSqft;
        private String reraNumber;
        private Project.ProjectStatus status;
        // Builder
        private Long builderId;
        private String builderName;
        private String builderEmail;
        private LocalDateTime createdAt;
        // Bookings on this project
        private long totalBookings;
        private long confirmedBookings;
    }
}
