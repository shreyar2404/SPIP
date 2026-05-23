package com.spip.service;

import com.spip.dto.BookingDto;
import com.spip.entity.Booking;
import com.spip.entity.BuilderEntity;
import com.spip.entity.Plot;
import com.spip.entity.User;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.BookingRepository;
import com.spip.repository.BuilderRepository;
import com.spip.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final BuilderRepository builderRepository;
    private final PlotService plotService;
    private final EmailService emailService;

    private static final int BLOCK_DURATION_MINUTES = 5;

    @Transactional
    public synchronized BookingDto.BookingResponse blockPlot(
            String customerEmail, BookingDto.BlockPlotRequest request) {

        User customer = getUserByEmail(customerEmail);
        Plot plot = plotService.blockPlot(request.getPlotId(), customer.getId(), BLOCK_DURATION_MINUTES);

        String refNumber = "SPIP-" + System.currentTimeMillis();
        String token = UUID.randomUUID().toString();

        Booking booking = Booking.builder()
                .plot(plot)
                .customer(customer)
                .bookingToken(token)
                .tokenAmount(request.getTokenAmount())
                .totalAmount(plot.getTotalPrice())
                .status(Booking.BookingStatus.PENDING)
                .blockExpiresAt(LocalDateTime.now().plusMinutes(BLOCK_DURATION_MINUTES))
                .referenceNumber(refNumber)
                .build();

        bookingRepository.save(booking);
        log.info("Plot {} blocked by {} until {}", plot.getPlotNumber(),
                customerEmail, booking.getBlockExpiresAt());

        return mapToResponse(booking);
    }

    @Transactional
    public BookingDto.BookingResponse confirmBooking(Long bookingId) {
        Booking booking = getBookingById(bookingId);

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new BusinessException("Booking cannot be confirmed. Status: " + booking.getStatus());
        }

        if (booking.getBlockExpiresAt().isBefore(LocalDateTime.now())) {
            booking.setStatus(Booking.BookingStatus.EXPIRED);
            bookingRepository.save(booking);
            plotService.releasePlot(booking.getPlot().getId());
            throw new BusinessException("Booking has expired. Please start a new booking.");
        }

        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        booking.setConfirmedAt(LocalDateTime.now());
        bookingRepository.save(booking);

        plotService.markAsSold(booking.getPlot().getId());

        emailService.sendBookingConfirmation(
                booking.getCustomer().getEmail(),
                booking.getCustomer().getFirstName(),
                booking.getReferenceNumber(),
                booking.getPlot().getPlotNumber(),
                booking.getPlot().getProject().getProjectName()
        );

        log.info("Booking {} confirmed", booking.getReferenceNumber());
        return mapToResponse(booking);
    }

    @Transactional
    public BookingDto.BookingResponse cancelBooking(Long bookingId, String reason) {
        Booking booking = getBookingById(bookingId);

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new BusinessException("Booking is already cancelled.");
        }

        if (booking.getStatus() == Booking.BookingStatus.CONFIRMED) {
            throw new BusinessException("Confirmed bookings require admin approval to cancel.");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        booking.setCancelledAt(LocalDateTime.now());
        booking.setCancellationReason(reason);
        bookingRepository.save(booking);

        if (booking.getPlot().getStatus() == Plot.PlotStatus.BLOCKED) {
            plotService.releasePlot(booking.getPlot().getId());
        }

        log.info("Booking {} cancelled. Reason: {}", booking.getReferenceNumber(), reason);
        return mapToResponse(booking);
    }

    /** FIX: Mark booking as SOLD — called by builder */
    @Transactional
    public BookingDto.BookingResponse markAsSold(Long bookingId) {
        Booking booking = getBookingById(bookingId);

        if (booking.getStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new BusinessException("Only CONFIRMED bookings can be marked as SOLD.");
        }

        booking.setStatus(Booking.BookingStatus.SOLD);
        bookingRepository.save(booking);

        log.info("Booking {} marked as SOLD", booking.getReferenceNumber());
        return mapToResponse(booking);
    }

    @Scheduled(fixedRate = 30000)
    @Transactional
    public void expirePendingBookings() {
        List<Booking> expired = bookingRepository.findExpiredPendingBookings(LocalDateTime.now());
        if (!expired.isEmpty()) {
            log.info("Expiring {} pending bookings", expired.size());
            expired.forEach(booking -> {
                booking.setStatus(Booking.BookingStatus.EXPIRED);
                bookingRepository.save(booking);
                if (booking.getPlot().getStatus() == Plot.PlotStatus.BLOCKED) {
                    plotService.releasePlot(booking.getPlot().getId());
                }
            });
        }
    }

    @Transactional(readOnly = true)
    public List<BookingDto.BookingResponse> getCustomerBookings(String email) {
        User customer = getUserByEmail(email);
        return bookingRepository.findByCustomerId(customer.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /** FIX: Get all bookings for the builder's projects */
    @Transactional(readOnly = true)
    public List<BookingDto.BookingResponse> getBuilderBookings(String builderEmail) {
        User user = getUserByEmail(builderEmail);
        BuilderEntity builder = builderRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Builder profile not found for user: " + builderEmail));

        return bookingRepository.findByBuilderIdWithDetails(builder.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BookingDto.BookingResponse getBookingByReference(String refNumber) {
        Booking booking = bookingRepository.findByReferenceNumber(refNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + refNumber));
        return mapToResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingDto.BookingResponse> getAllBookings() {
        return bookingRepository.findAllWithPlotAndProject().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Booking getBookingById(Long id) {
        return bookingRepository.findByIdWithPlotAndProject(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", id));
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private BookingDto.BookingResponse mapToResponse(Booking booking) {
        BookingDto.BookingResponse response = new BookingDto.BookingResponse();
        response.setId(booking.getId());
        response.setReferenceNumber(booking.getReferenceNumber());
        response.setBookingToken(booking.getBookingToken());
        response.setTokenAmount(booking.getTokenAmount());
        response.setTotalAmount(booking.getTotalAmount());
        response.setStatus(booking.getStatus());
        response.setBlockExpiresAt(booking.getBlockExpiresAt());
        response.setConfirmedAt(booking.getConfirmedAt());
        response.setCreatedAt(booking.getCreatedAt());

        try {
            if (booking.getPlot() != null) {
                response.setPlotId(booking.getPlot().getId());
                response.setPlotNumber(booking.getPlot().getPlotNumber());
                if (booking.getPlot().getProject() != null) {
                    response.setProjectName(booking.getPlot().getProject().getProjectName());
                }
            }
            if (booking.getCustomer() != null) {
                response.setCustomerId(booking.getCustomer().getId());
                response.setCustomerName(booking.getCustomer().getFirstName()
                        + " " + booking.getCustomer().getLastName());
                response.setCustomerEmail(booking.getCustomer().getEmail());         // FIX
                response.setCustomerPhone(booking.getCustomer().getPhoneNumber());   // FIX
            }
        } catch (Exception e) {
            log.warn("Could not load lazy associations for booking {}", booking.getId());
        }

        if (booking.getStatus() == Booking.BookingStatus.PENDING
                && booking.getBlockExpiresAt() != null) {
            long secs = ChronoUnit.SECONDS.between(LocalDateTime.now(), booking.getBlockExpiresAt());
            response.setSecondsRemaining(Math.max(0, secs));
        } else {
            response.setSecondsRemaining(0L);
        }
        return response;
    }
}