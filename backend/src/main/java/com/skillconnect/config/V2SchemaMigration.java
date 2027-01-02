package com.skillconnect.config;

import com.skillconnect.entity.*;
import com.skillconnect.repository.MechanicProfileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Idempotent v2 startup migration:
 * 1) Allows nullable vehicle_id / vehicle_category on bookings so non-vehicle home services work cleanly.
 * 2) Backfills provider_service_categories for existing v1 mechanics with zero data loss.
 */
@Component
@Order(2)
public class V2SchemaMigration implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(V2SchemaMigration.class);

    private final JdbcTemplate jdbcTemplate;
    private final MechanicProfileRepository mechanicProfileRepository;

    public V2SchemaMigration(JdbcTemplate jdbcTemplate, MechanicProfileRepository mechanicProfileRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.mechanicProfileRepository = mechanicProfileRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        relaxBookingColumns();
        backfillProviderServiceCategories();
    }

    private void relaxBookingColumns() {
        try {
            jdbcTemplate.execute("ALTER TABLE bookings MODIFY COLUMN vehicle_id BIGINT NULL");
        } catch (Exception ex) {
            log.debug("Skipping vehicle_id nullable migration: {}", ex.getMessage());
        }
        try {
            jdbcTemplate.execute("ALTER TABLE bookings MODIFY COLUMN vehicle_category VARCHAR(20) NULL");
        } catch (Exception ex) {
            log.debug("Skipping vehicle_category nullable migration: {}", ex.getMessage());
        }
    }

    private void backfillProviderServiceCategories() {
        List<MechanicProfile> mechanics = mechanicProfileRepository.findAllWithDetails();
        int updated = 0;
        for (MechanicProfile mp : mechanics) {
            if (mp.getServiceTypes().isEmpty() && !mp.getSupportedCategories().isEmpty()) {
                for (MechanicVehicleCategory mvc : mp.getSupportedCategories()) {
                    ServiceType mapped = ServiceType.fromVehicleCategory(mvc.getVehicleCategory());
                    if (mapped != null) {
                        mp.addServiceType(mapped);
                    }
                }
                mechanicProfileRepository.save(mp);
                updated++;
            }
        }
        if (updated > 0) {
            log.info("Backfilled v2 service types for {} existing mechanic profile(s).", updated);
        }
    }
}
