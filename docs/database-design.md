# SkillConnect – Database Design

Database Name: **`skillconnect_db`** (MySQL 8)  
Schema File: [`database/schema.sql`](../database/schema.sql)

## Tables Overview

| Table | Purpose | Key Constraints |
|---|---|---|
| `users` | Common authentication & account details | `UNIQUE(email)`, `UNIQUE(phone)`, `role IN ('CUSTOMER','MECHANIC','ADMIN')` |
| `customer_profiles` | Customer-specific address & coordinates | `UNIQUE(user_id)` FK → `users(id)` |
| `mechanic_profiles` | Mechanic workshop, specialization, approval & rating | `UNIQUE(user_id)` FK → `users(id)`, `approval_status` CHECK |
| `mechanic_vehicle_categories` | Supported categories per mechanic | `UNIQUE(mechanic_id, vehicle_category)` |
| `vehicles` | Customer vehicles (Bikes/Scooters & Cars/SUVs) | `UNIQUE(customer_id, registration_number)` |
| `bookings` | Service bookings connecting customer, mechanic & vehicle | `UNIQUE(booking_reference)`, status & mode CHECK |
| `reviews` | Customer rating (1–5) & comment per completed booking | `UNIQUE(booking_id)`, `rating BETWEEN 1 AND 5` |

## Relationships

- `users` **1 : 0..1** `customer_profiles`
- `users` **1 : 0..1** `mechanic_profiles`
- `mechanic_profiles` **1 : N** `mechanic_vehicle_categories`
- `customer_profiles` **1 : N** `vehicles`
- `customer_profiles` **1 : N** `bookings`
- `mechanic_profiles` **1 : N** `bookings`
- `vehicles` **1 : N** `bookings`
- `bookings` **1 : 0..1** `reviews`

## Security Rules

- Passwords are stored exclusively as BCrypt hashes in `users.password_hash`.
- No password or hash field is ever mapped to any API response DTO.
- Profile tables reference `users.id` instead of duplicating authentication fields.
