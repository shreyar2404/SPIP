package com.spip.service;

import com.spip.dto.AdminDto;
import com.spip.entity.Booking;
import com.spip.entity.Project;
import com.spip.entity.User;
import com.spip.repository.BookingRepository;
import com.spip.repository.PlotRepository;
import com.spip.repository.ProjectRepository;
import com.spip.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

/**
 * AdminService — powers the admin dashboard.
 * All methods are read-only transactions.
 */
@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository     userRepository;
    private final ProjectRepository  projectRepository;
    private final PlotRepository     plotRepository;
    private final BookingRepository  bookingRepository;

    @Transactional(readOnly = true)
    public AdminDto.StatsResponse getStats() {
        List<User>    allUsers    = userRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAllWithPlotAndProject();

        AdminDto.StatsResponse s = new AdminDto.StatsResponse();
        s.setTotalUsers(allUsers.size());
        s.setTotalBuilders(allUsers.stream().filter(u -> u.getRole() == User.Role.BUILDER).count());
        s.setTotalCustomers(allUsers.stream().filter(u -> u.getRole() == User.Role.CUSTOMER).count());
        s.setTotalProjects(projectRepository.count());
        s.setTotalPlots(plotRepository.count());
        s.setTotalBookings(allBookings.size());
        s.setConfirmedBookings(allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED
                          || b.getStatus() == Booking.BookingStatus.SOLD).count());
        s.setPendingBookings(allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.PENDING).count());

        BigDecimal revenue = allBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED
                          || b.getStatus() == Booking.BookingStatus.SOLD)
                .map(Booking::getTotalAmount)
                .filter(a -> a != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        s.setTotalRevenue(revenue);

        return s;
    }

    @Transactional(readOnly = true)
    public List<AdminDto.UserSummary> getAllUsers() {
        List<User>    allUsers    = userRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAllWithPlotAndProject();

        return allUsers.stream().map(u -> {
            AdminDto.UserSummary dto = new AdminDto.UserSummary();
            dto.setId(u.getId());
            dto.setFirstName(u.getFirstName());
            dto.setLastName(u.getLastName());
            dto.setEmail(u.getEmail());
            dto.setPhoneNumber(u.getPhoneNumber());
            dto.setRole(u.getRole());
            dto.setIsEmailVerified(u.getIsEmailVerified());
            dto.setIsActive(u.getIsActive());
            dto.setCreatedAt(u.getCreatedAt());
            long bc = allBookings.stream()
                    .filter(b -> b.getCustomer() != null && b.getCustomer().getId().equals(u.getId()))
                    .count();
            dto.setBookingCount(bc);
            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AdminDto.BookingSummary> getAllBookings() {
        return bookingRepository.findAllWithPlotAndProject().stream()
                .map(b -> {
                    AdminDto.BookingSummary dto = new AdminDto.BookingSummary();
                    dto.setId(b.getId());
                    dto.setReferenceNumber(b.getReferenceNumber());
                    dto.setTotalAmount(b.getTotalAmount());
                    dto.setTokenAmount(b.getTokenAmount());
                    dto.setStatus(b.getStatus());
                    dto.setConfirmedAt(b.getConfirmedAt());
                    dto.setCreatedAt(b.getCreatedAt());

                    if (b.getPlot() != null) {
                        dto.setPlotId(b.getPlot().getId());
                        dto.setPlotNumber(b.getPlot().getPlotNumber());
                        if (b.getPlot().getProject() != null) {
                            dto.setProjectId(b.getPlot().getProject().getId());
                            dto.setProjectName(b.getPlot().getProject().getProjectName());
                            dto.setCity(b.getPlot().getProject().getCity());
                        }
                    }
                    if (b.getCustomer() != null) {
                        dto.setCustomerId(b.getCustomer().getId());
                        dto.setCustomerName(b.getCustomer().getFirstName() + " " + b.getCustomer().getLastName());
                        dto.setCustomerEmail(b.getCustomer().getEmail());
                        dto.setCustomerPhone(b.getCustomer().getPhoneNumber());
                    }
                    return dto;
                }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AdminDto.ProjectSummary> getAllProjects() {
        List<Project> projects    = projectRepository.findAll();
        List<Booking> allBookings = bookingRepository.findAllWithPlotAndProject();

        return projects.stream().map(p -> {
            AdminDto.ProjectSummary dto = new AdminDto.ProjectSummary();
            dto.setId(p.getId());
            dto.setProjectName(p.getProjectName());
            dto.setCity(p.getCity());
            dto.setState(p.getState());
            dto.setTotalPlots(p.getTotalPlots());
            dto.setAvailablePlots(p.getAvailablePlots());
            dto.setPricePerSqft(p.getPricePerSqft());
            dto.setReraNumber(p.getReraNumber());
            dto.setStatus(p.getStatus());
            dto.setCreatedAt(p.getCreatedAt());

            if (p.getBuilder() != null && p.getBuilder().getUser() != null) {
                dto.setBuilderId(p.getBuilder().getId());
                dto.setBuilderName(p.getBuilder().getUser().getFirstName()
                        + " " + p.getBuilder().getUser().getLastName());
                dto.setBuilderEmail(p.getBuilder().getUser().getEmail());
            }

            long tb = allBookings.stream()
                    .filter(b -> b.getPlot() != null
                            && b.getPlot().getProject() != null
                            && b.getPlot().getProject().getId().equals(p.getId()))
                    .count();
            long cb = allBookings.stream()
                    .filter(b -> b.getPlot() != null
                            && b.getPlot().getProject() != null
                            && b.getPlot().getProject().getId().equals(p.getId())
                            && (b.getStatus() == Booking.BookingStatus.CONFIRMED
                             || b.getStatus() == Booking.BookingStatus.SOLD))
                    .count();
            dto.setTotalBookings(tb);
            dto.setConfirmedBookings(cb);
            return dto;
        }).collect(Collectors.toList());
    }
}
