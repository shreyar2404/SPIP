package com.spip.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Plot entity
 * CHANGE: Added PlotType enum (REGULAR, CORNER, PARK_FACING, ROAD_FACING)
 *         and plotType field — used by DataInitializer when seeding.
 */
@Entity
@Table(name = "plots")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Plot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "plot_number", nullable = false)
    private String plotNumber;

    @Column(name = "area_sqft", nullable = false)
    private BigDecimal areaSqft;

    @Column(name = "length_ft")
    private BigDecimal lengthFt;

    @Column(name = "breadth_ft")
    private BigDecimal breadthFt;

    @Enumerated(EnumType.STRING)
    @Column(name = "facing_direction")
    private FacingDirection facingDirection;

    @Column(name = "price_per_sqft", nullable = false)
    @Builder.Default
    private BigDecimal pricePerSqft = BigDecimal.ZERO;

    @Column(name = "total_price", nullable = false)
    @Builder.Default
    private BigDecimal totalPrice = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private PlotStatus status = PlotStatus.AVAILABLE;

    /** NEW: Plot type for categorisation */
    @Enumerated(EnumType.STRING)
    @Column(name = "plot_type")
    @Builder.Default
    private PlotType plotType = PlotType.REGULAR;

    @Column(name = "corner_plot")
    @Builder.Default
    private Boolean cornerPlot = false;

    @Column(name = "road_facing")
    @Builder.Default
    private Boolean roadFacing = false;

    @Column(name = "road_width_ft")
    private BigDecimal roadWidthFt;

    @Column(name = "x_coordinate")
    private Double xCoordinate;

    @Column(name = "y_coordinate")
    private Double yCoordinate;

    @Column(name = "blocked_until")
    private LocalDateTime blockedUntil;

    @Column(name = "blocked_by_user_id")
    private Long blockedByUserId;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "plot", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Booking> bookings;

    public enum PlotStatus {
        AVAILABLE, BLOCKED, SOLD
    }

    public enum FacingDirection {
        NORTH, SOUTH, EAST, WEST, NORTH_EAST, NORTH_WEST, SOUTH_EAST, SOUTH_WEST
    }

    /** NEW */
    public enum PlotType {
        REGULAR, CORNER, PARK_FACING, ROAD_FACING
    }
}