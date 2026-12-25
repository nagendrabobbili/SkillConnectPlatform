# SkillConnect – Requirements Specification

## 1. Purpose
SkillConnect is a vehicle mechanic discovery and service booking platform connecting vehicle owners with administrator-verified mechanics for **Two Wheeler** (bikes and scooters) and **Four Wheeler** (cars and SUVs) servicing.

## 2. User Roles & Permissions
| Role | Access |
|---|---|
| **Customer** | Register/login, manage profile & vehicles, select category, filter/map-discover approved mechanics, book home or workshop service, track bookings, cancel eligible bookings (`PENDING`/`ACCEPTED`), rate & review `COMPLETED` bookings. |
| **Mechanic** | Register (`PENDING_APPROVAL`), login after admin approval, toggle availability, accept/reject assigned `PENDING` requests, progress accepted jobs (`ACCEPTED → IN_PROGRESS → COMPLETED`), manage profile/categories/workshop pin, view reviews. |
| **Admin** | No public registration. Login to view live platform stats, approve/reject/suspend/reactivate mechanics, manage customer account status, monitor all bookings, moderate reviews (with rating recalculation), and update admin profile. |

## 3. Business Rules
- Only `TWO_WHEELER` and `FOUR_WHEELER` categories are supported.
- Only `APPROVED` and active mechanics appear in discovery or accept new bookings.
- Booking category must match one of the selected mechanic's supported categories.
- Home service requires a service address; workshop service automatically uses the mechanic's workshop address.
- Status transitions enforced server-side:
  - `PENDING → ACCEPTED` / `REJECTED` (assigned mechanic)
  - `PENDING` / `ACCEPTED → CANCELLED` (owning customer)
  - `ACCEPTED → IN_PROGRESS → COMPLETED` (assigned mechanic)
- One review (1–5 rating + optional comment) per `COMPLETED` booking by its owning customer.
- Passwords hashed with BCrypt; JWT stateless auth; no password/hash ever returned by APIs.

## 4. Non-Functional Requirements
- Responsive desktop and mobile interface using plain CSS3 and Inter typography.
- Clear navigation on every page: active menu highlighting, breadcrumbs, Back button, descriptive button labels, loading/empty/error/success states.
- No fake statistics or fake reviews; all metrics and reviews come from MySQL 8.
- Monolithic Spring Boot 3.4.5 (Java 21) + React 18 (Vite) architecture with Leaflet/OpenStreetMap maps.
