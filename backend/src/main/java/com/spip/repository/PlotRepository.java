package com.spip.repository;

import com.spip.entity.Plot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PlotRepository extends JpaRepository<Plot, Long> {

    List<Plot> findByProjectId(Long projectId);
    long countByProjectId(Long projectId);
    List<Plot> findByProjectIdAndStatus(Long projectId, Plot.PlotStatus status);

    @Query("""
        SELECT p FROM Plot p
        WHERE p.project.status = 'ACTIVE'
          AND (:status IS NULL OR p.status = :status)
          AND (:minPrice IS NULL OR p.totalPrice >= :minPrice)
          AND (:maxPrice IS NULL OR p.totalPrice <= :maxPrice)
          AND (:minArea IS NULL OR p.areaSqft >= :minArea)
          AND (:maxArea IS NULL OR p.areaSqft <= :maxArea)
          AND (:facing IS NULL OR p.facingDirection = :facing)
          AND (:city IS NULL OR LOWER(p.project.city) = LOWER(:city))
          AND (:projectId IS NULL OR p.project.id = :projectId)
    """)
    List<Plot> findWithFilters(
            @Param("status") Plot.PlotStatus status,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minArea") BigDecimal minArea,
            @Param("maxArea") BigDecimal maxArea,
            @Param("facing") Plot.FacingDirection facing,
            @Param("city") String city,
            @Param("projectId") Long projectId
    );

    // Find expired blocks to auto-release
    @Query("SELECT p FROM Plot p WHERE p.status = 'BLOCKED' AND p.blockedUntil < :now")
    List<Plot> findExpiredBlockedPlots(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(p) FROM Plot p WHERE p.project.id = :projectId AND p.status = 'AVAILABLE'")
    long countAvailablePlotsByProject(@Param("projectId") Long projectId);

    @Query("SELECT AVG(p.pricePerSqft) FROM Plot p WHERE LOWER(p.project.city) = LOWER(:city) AND p.status = 'AVAILABLE'")
    BigDecimal findAveragePricePerSqftByCity(@Param("city") String city);

    @Query("SELECT p FROM Plot p JOIN FETCH p.project WHERE p.id = :id")
    Optional<Plot> findByIdWithProject(@Param("id") Long id);
}
