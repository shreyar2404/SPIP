package com.spip.repository;

import com.spip.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b JOIN FETCH b.plot p JOIN FETCH p.project JOIN FETCH b.customer WHERE b.customer.id = :customerId")
    List<Booking> findByCustomerId(@Param("customerId") Long customerId);

    List<Booking> findByPlotId(Long plotId);

    Optional<Booking> findByReferenceNumber(String referenceNumber);

    Optional<Booking> findByBookingToken(String token);

    @Query("SELECT COUNT(b) > 0 FROM Booking b WHERE b.plot.id = :plotId AND b.status IN ('PENDING', 'CONFIRMED')")
    boolean isPlotActivelyBooked(@Param("plotId") Long plotId);

    @Query("SELECT b FROM Booking b JOIN FETCH b.plot p JOIN FETCH p.project WHERE b.status = 'PENDING' AND b.blockExpiresAt < :now")
    List<Booking> findExpiredPendingBookings(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.customer.id = :customerId AND b.status = 'CONFIRMED'")
    long countConfirmedBookingsByCustomer(@Param("customerId") Long customerId);

    @Query("SELECT b FROM Booking b JOIN FETCH b.plot p JOIN FETCH p.project JOIN FETCH b.customer WHERE b.id = :id")
    Optional<Booking> findByIdWithPlotAndProject(@Param("id") Long id);

    @Query("SELECT b FROM Booking b JOIN FETCH b.plot p JOIN FETCH p.project JOIN FETCH b.customer")
    List<Booking> findAllWithPlotAndProject();

    /** FIX: Get all bookings for a specific builder's projects */
    @Query("SELECT b FROM Booking b JOIN FETCH b.plot p JOIN FETCH p.project proj JOIN FETCH b.customer WHERE proj.builder.id = :builderId ORDER BY b.createdAt DESC")
    List<Booking> findByBuilderIdWithDetails(@Param("builderId") Long builderId);
}