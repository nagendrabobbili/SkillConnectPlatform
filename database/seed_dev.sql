-- ============================================================
-- OPTIONAL Development Seed Data for Local Testing
-- Run ONLY after schema.sql (or after backend creates tables).
-- Note: The Admin account is created automatically by the
-- backend AdminDataInitializer on startup.
-- All passwords below are BCrypt hash of: Test@1234
-- ============================================================

USE skillconnect_db;

-- Replace the placeholder hash if needed by registering via API,
-- which guarantees a fresh BCrypt hash from Spring Security.
-- Recommended: use the Registration pages or Postman to create
-- real accounts, then approve mechanics from the Admin portal.

-- Example SQL template for quick workshop coordinate updates:
-- UPDATE mechanic_profiles
-- SET latitude = 17.385044, longitude = 78.486671
-- WHERE city = 'Hyderabad' AND latitude IS NULL;
