# SkillConnect – REST API Documentation

Base URL: `http://localhost:8081/api/v1`  
Authentication: `Authorization: Bearer <JWT_TOKEN>`

## Auth (`/auth`)
- `POST /auth/customer/register` – Public. Registers a customer and returns JWT + user summary.
- `POST /auth/mechanic/register` – Public. Registers a mechanic with `PENDING_APPROVAL` status.
- `POST /auth/login` – Public. Authenticates user (supports optional `expectedRole` for role-strict login portals).
- `GET /auth/me` – Authenticated. Returns current user summary.

## Public Mechanic Discovery (`/mechanics`)
- `GET /mechanics` – Public. Query params: `category`, `city`, `minExperience`, `minRating`, `specialization`, `available`, `search`. Returns only `APPROVED` and active mechanics.
- `GET /mechanics/{id}` – Public. Returns approved mechanic details.
- `GET /mechanics/{id}/reviews` – Public. Returns reviews for an approved mechanic.

## Customer (`/customer`) – `ROLE_CUSTOMER`
- `GET /customer/dashboard` – Real DB booking & vehicle counts.
- `GET /customer/profile` / `PUT /customer/profile` – View / update customer profile.
- `GET /customer/vehicles` / `POST /customer/vehicles` – List / add vehicles.
- `PUT /customer/vehicles/{id}` / `DELETE /customer/vehicles/{id}` – Update / delete own vehicle.
- `POST /customer/bookings` – Create a `PENDING` booking with an approved, available mechanic supporting the vehicle's category.
- `GET /customer/bookings` – List own bookings (optional `?status=`).
- `GET /customer/bookings/{id}` – View own booking details.
- `PATCH /customer/bookings/{id}/cancel` – Cancel own `PENDING` or `ACCEPTED` booking.
- `POST /customer/bookings/{id}/review` – Submit one rating (1–5) & comment on own `COMPLETED` booking.

## Mechanic (`/mechanic`) – `ROLE_MECHANIC`
- `GET /mechanic/dashboard` – Real DB request, job, and rating counts.
- `GET /mechanic/profile` / `PUT /mechanic/profile` – View / update own profile & categories.
- `PATCH /mechanic/availability` – Toggle availability (`true` / `false`).
- `GET /mechanic/requests` – List assigned `PENDING` requests.
- `GET /mechanic/jobs` – List assigned jobs (optional `?status=`).
- `GET /mechanic/bookings/{id}` – View assigned booking details.
- `PATCH /mechanic/bookings/{id}/status` – Transition status (`PENDING→ACCEPTED/REJECTED`, `ACCEPTED→IN_PROGRESS`, `IN_PROGRESS→COMPLETED`).
- `GET /mechanic/reviews` – View received reviews.

## Admin (`/admin`) – `ROLE_ADMIN`
- `GET /admin/dashboard` – Real DB platform statistics.
- `GET /admin/customers` – List/search customers (`?search=`).
- `PATCH /admin/customers/{id}/status` – Activate / suspend customer account.
- `GET /admin/mechanics` – List/filter mechanics (`?status=`).
- `GET /admin/mechanics/pending` – Pending mechanic approval requests.
- `PATCH /admin/mechanics/{id}/approval` – Approve, reject, or suspend mechanic with optional remarks.
- `GET /admin/bookings` – Monitor all bookings (`?status=`).
- `GET /admin/reviews` – List all reviews.
- `DELETE /admin/reviews/{id}` – Remove review and recalculate mechanic rating.
- `GET /admin/profile` / `PUT /admin/profile` – View / update admin profile.

## Error Response Format
```json
{
  "timestamp": "2026-12-25T16:50:00",
  "status": 400,
  "error": "Validation Failed",
  "message": "Please check the highlighted form fields and try again.",
  "fieldErrors": {
    "email": "Please enter a valid email address."
  }
}
```
