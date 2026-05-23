package com.spip.config;

import com.spip.entity.BuilderEntity;
import com.spip.entity.Plot;
import com.spip.entity.Project;
import com.spip.entity.User;
import com.spip.repository.BuilderRepository;
import com.spip.repository.PlotRepository;
import com.spip.repository.ProjectRepository;
import com.spip.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * DataInitializer
 * FIX: Admin now seeded with a fixed known password (Admin@1234)
 *      so login always works after a fresh DB setup.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository    userRepository;
    private final BuilderRepository builderRepository;
    private final ProjectRepository projectRepository;
    private final PlotRepository    plotRepository;
    private final PasswordEncoder   passwordEncoder;

    private static final Random RNG = new Random(42);

    // ── Fixed admin credentials (change after first login) ─────────────────
    private static final String ADMIN_EMAIL    = "admin@spip.com";
    private static final String ADMIN_PASSWORD = "Admin@spip2024";

    @Override
    @Transactional
    public void run(String... args) {
        seedAdmin();
        if (projectRepository.count() < 10) {
            seedDemoData();
        }
    }

    /**
     * Seeds the admin account with a fixed password.
     * If the row already exists, ensures is_email_verified = true so login works.
     */
    private void seedAdmin() {
        if (!userRepository.existsByEmail(ADMIN_EMAIL)) {
            User admin = User.builder()
                    .email(ADMIN_EMAIL)
                    .password(passwordEncoder.encode(ADMIN_PASSWORD))
                    .firstName("Super")
                    .lastName("Admin")
                    .role(User.Role.ADMIN)
                    .isEmailVerified(true)
                    .isActive(true)
                    .build();
            userRepository.save(admin);
            log.warn("=======================================================");
            log.warn("  ADMIN ACCOUNT CREATED");
            log.warn("  Email   : {}", ADMIN_EMAIL);
            log.warn("  Password: {}", ADMIN_PASSWORD);
            log.warn("  Please change this password after first login!");
            log.warn("=======================================================");
        } else {
            // Ensure existing admin can log in (email verified + active)
            userRepository.findByEmail(ADMIN_EMAIL).ifPresent(admin -> {
                boolean changed = false;
                if (!Boolean.TRUE.equals(admin.getIsEmailVerified())) {
                    admin.setIsEmailVerified(true);
                    changed = true;
                }
                if (!Boolean.TRUE.equals(admin.getIsActive())) {
                    admin.setIsActive(true);
                    changed = true;
                }
                if (changed) {
                    userRepository.save(admin);
                    log.info("Admin account re-activated for: {}", ADMIN_EMAIL);
                }
            });
        }
    }

    /**
     * Seeds 200+ projects across major Indian cities with realistic data.
     */
    @Transactional
    private void seedDemoData() {
        User builderUser = userRepository.findByEmail("demo.builder@spip.com").orElseGet(() -> {
            User u = User.builder()
                    .email("demo.builder@spip.com")
                    .password(passwordEncoder.encode("DemoBuilder@2024"))
                    .firstName("Ravi").lastName("Developers")
                    .role(User.Role.BUILDER)
                    .isEmailVerified(true).isActive(true)
                    .build();
            return userRepository.save(u);
        });

        BuilderEntity builder = builderRepository.findByUser(builderUser).orElseGet(() -> {
            BuilderEntity b = BuilderEntity.builder()
                    .user(builderUser)
                    .companyName("Ravi Developers Pvt Ltd")
                    .reraId("PRM/KA/RERA/1001/001")
                    .city("Bengaluru").state("Karnataka")
                    .yearsOfExperience(15)
                    .kycStatus(BuilderEntity.KycStatus.APPROVED)
                    .isVerified(true)
                    .build();
            return builderRepository.save(b);
        });

        List<Project> projects = new ArrayList<>();
        projects.addAll(generateProjectsForCity(builder, "Bengaluru",   "Karnataka",   55));
        projects.addAll(generateProjectsForCity(builder, "Hyderabad",   "Telangana",   40));
        projects.addAll(generateProjectsForCity(builder, "Chennai",     "Tamil Nadu",  35));
        projects.addAll(generateProjectsForCity(builder, "Pune",        "Maharashtra", 30));
        projects.addAll(generateProjectsForCity(builder, "Ahmedabad",   "Gujarat",     25));
        projects.addAll(generateProjectsForCity(builder, "Mysuru",      "Karnataka",   20));

        int totalPlots = 0;
        for (Project p : projects) {
            Project saved = projectRepository.save(p);
            List<Plot> plots = generatePlotsForProject(saved);
            plotRepository.saveAll(plots);
            totalPlots += plots.size();
        }
        log.info("Seeded {} projects with {} total plots across 6 cities.",
                projects.size(), totalPlots);
    }

    // ── Static data ──────────────────────────────────────────────────────────

    private static final String[] AREA_PREFIXES = {
            "Green", "Golden", "Silver", "Blue", "White", "Royal", "Prime",
            "Elite", "Grand", "Prestige", "Emerald", "Pearl", "Diamond", "Lakeside",
            "Hilltop", "Valley", "Garden", "Sunrise", "Horizon", "Smart"
    };
    private static final String[] AREA_SUFFIXES = {
            "Valley", "Gardens", "Heights", "Nagar", "Township", "Enclave",
            "Paradise", "Estate", "Residency", "Layout", "City", "Park",
            "Hills", "Meadows", "Grove", "Acres", "Ville", "Place"
    };
    private static final String[] AMENITY_SETS = {
            "24/7 Security,Swimming Pool,Clubhouse,Gymnasium,Children Play Area",
            "Gated Community,Jogging Track,Landscaped Garden,Power Backup,Water Supply",
            "CCTV Surveillance,Solar Lighting,Community Hall,Rainwater Harvesting,Fire Safety",
            "Underground Drainage,Sewage Treatment Plant,Indoor Games,Amphitheater,Cricket Ground",
            "Tennis Court,Basketball Court,24/7 Security,Landscaped Garden,Clubhouse",
    };
    private static final String[][] CITY_AREAS = {
            {"Whitefield","Sarjapur","Devanahalli","Yelahanka","Kengeri","Hosur Road","Tumkur Road"},
            {"Shamshabad","Gachibowli","Kukatpally","Kompally","Shadnagar","Chevella"},
            {"Ambattur","Perungalathur","Sholinganallur","Guduvanchery","Maraimalai Nagar"},
            {"Wagholi","Talegaon","Chakan","Lonavala","Undri","Hadapsar"},
            {"Sanand","Bavla","Dholka","Detroj","Viramgam"},
            {"Nanjangud","Hunsur","Srirangapatna","T.Narasipur","Mysuru Road"}
    };
    private static final String[] CITIES = {
            "Bengaluru","Hyderabad","Chennai","Pune","Ahmedabad","Mysuru"
    };

    private List<Project> generateProjectsForCity(BuilderEntity builder, String city,
                                                  String state, int count) {
        List<Project> list = new ArrayList<>();
        int cityIdx = java.util.Arrays.asList(CITIES).indexOf(city);
        String[] areas = CITY_AREAS[Math.max(0, cityIdx)];

        for (int i = 0; i < count; i++) {
            String name = AREA_PREFIXES[RNG.nextInt(AREA_PREFIXES.length)] + " "
                    + AREA_SUFFIXES[RNG.nextInt(AREA_SUFFIXES.length)]
                    + " " + (i + 1);
            String area     = areas[RNG.nextInt(areas.length)];
            int    total    = 20 + RNG.nextInt(181);
            int    avail    = total - RNG.nextInt(total / 3 + 1);
            int    price    = (2000 + RNG.nextInt(8000)) / 100 * 100;
            String pincode  = String.valueOf(500000 + RNG.nextInt(99999));
            String rera     = "PRM/" + state.substring(0, 2).toUpperCase()
                    + "/RERA/" + (1000 + i) + "/" + (RNG.nextInt(900) + 100);
            String amenities = AMENITY_SETS[RNG.nextInt(AMENITY_SETS.length)];

            Project p = Project.builder()
                    .builder(builder)
                    .projectName(name)
                    .description("A premium plotted development in " + area + ", " + city
                            + " with world-class amenities and excellent connectivity.")
                    .location(area + " Road, " + city)
                    .city(city).state(state).pincode(pincode)
                    .totalPlots(total).availablePlots(avail)
                    .pricePerSqft(BigDecimal.valueOf(price))
                    .reraNumber(rera)
                    .amenities(amenities)
                    .latitude(12.9 + RNG.nextDouble() * 2)
                    .longitude(77.5 + RNG.nextDouble() * 2)
                    .status(Project.ProjectStatus.ACTIVE)
                    .build();
            list.add(p);
        }
        return list;
    }

    private List<Plot> generatePlotsForProject(Project project) {
        List<Plot> plots = new ArrayList<>();
        int total = project.getTotalPlots();
        int avail = project.getAvailablePlots();
        for (int i = 1; i <= total; i++) {
            int area = 600 + RNG.nextInt(1801);
            BigDecimal price = project.getPricePerSqft().multiply(BigDecimal.valueOf(area));
            Plot.PlotStatus status = i <= (total - avail)
                    ? Plot.PlotStatus.SOLD
                    : Plot.PlotStatus.AVAILABLE;
            Plot.FacingDirection[] dirs   = Plot.FacingDirection.values();
            Plot.FacingDirection   facing = dirs[RNG.nextInt(dirs.length)];
            boolean isCorner     = (i % 5 == 0);
            boolean isRoadFacing = (i % 7 == 0);
            Plot plot = Plot.builder()
                    .project(project)
                    .plotNumber("P-" + String.format("%03d", i))
                    .areaSqft(BigDecimal.valueOf(area))
                    .pricePerSqft(project.getPricePerSqft())
                    .totalPrice(price)
                    .status(status)
                    .plotType(isCorner ? Plot.PlotType.CORNER
                            : isRoadFacing ? Plot.PlotType.ROAD_FACING
                            : Plot.PlotType.REGULAR)
                    .cornerPlot(isCorner)
                    .roadFacing(isRoadFacing)
                    .facingDirection(facing)
                    .build();
            plots.add(plot);
        }
        return plots;
    }
}