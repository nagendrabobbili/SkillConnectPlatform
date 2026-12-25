# SkillConnect – Complete Project Documentation

**Project Name:** SkillConnect – Vehicle Mechanic Discovery and Service Booking Platform  
**Location:** `C:\1217\SkillConnect\`  
**Architecture:** Monolithic Full-Stack REST Application (React + Spring Boot + MySQL 8 + Leaflet)

---

## 1. Opening & Running in VS Code

Yes — open **`C:\1217\SkillConnect`** directly in **VS Code** (`File → Open Folder... → C:\1217\SkillConnect`).  
Open **two integrated terminals** (`Terminal → New Terminal`):

### Terminal 1 – Backend (`Spring Boot`, Port `8081`)
```powershell
cd backend
$env:DB_PASSWORD="your_mysql_root_password"
mvn spring-boot:run
```
- Wait until you see: `Started SkillConnectApplication in ... seconds`
- API Base URL: `http://localhost:8081/api/v1`

> **Optional (save password locally once):** Create `backend\src\main\resources\application-local.properties` (already in `.gitignore`):
> ```properties
> spring.datasource.password=your_mysql_root_password
> ```
> Then run: `mvn spring-boot:run "-Dspring-boot.run.profiles=local"`

> **One-time SQL update (if your MySQL table was created before optional-email update):**
> ```sql
> USE skillconnect_db;
> ALTER TABLE users MODIFY COLUMN email VARCHAR(160) NULL;
> ```

### Terminal 2 – Frontend (`React + Vite`, Port `5173`)
```powershell
cd frontend
npm run dev
```
- Open **`http://localhost:5173`** in your browser *(use `localhost`, not `127.0.0.1`)*.
- Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8081`.

---

## 2. Default Login Credentials

| Role | Login URL | Phone | Email | Password |
|---|---|---|---|---|
| **Admin** | `/login/admin` | `9000000000` | `admin@skillconnect.com` | `Admin@123` |
| **Customer** | `/login/customer` | *(registered phone)* | *(optional)* | *(chosen password)* |
| **Mechanic** | `/login/mechanic` | *(registered phone)* | *(optional)* | *(chosen password — after Admin approval)* |

- Public Admin registration is disabled.
- **Email is optional** for rural customers and mechanics; every user can register and log in using their **phone number** (or email if provided).

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, JavaScript/JSX, HTML5, plain CSS3 (no CSS frameworks), React Router DOM 6, Axios, Lucide React icons |
| **Maps** | Leaflet + React Leaflet + OpenStreetMap |
| **Backend** | Java 21, Spring Boot 3.4.5, Spring Web, Spring Data JPA, Hibernate, Spring Security 6, JJWT 0.12.6, Bean Validation, Maven (no Lombok) |
| **Database** | MySQL 8 (`skillconnect_db`) |
| **Testing** | JUnit 5, Mockito |
| **Hosting Ready** | Vercel config (`frontend/vercel.json`, `.env.production.example`) |

---

## 4. Folder Structure

```text
C:\1217\SkillConnect\
├── .gitignore
├── README.md
│
├── database/
│   ├── schema.sql                  # Normalized MySQL 8 schema (7 tables, constraints, indexes)
│   └── seed_dev.sql                # Optional local coordinate template (no fake reviews/stats)
│
├── docs/
│   ├── requirements.md             # Functional & non-functional requirements
│   ├── database-design.md          # Tables, relationships & security notes
│   ├── api-documentation.md        # REST API endpoint reference
│   └── project-documentation.md    # This complete handover document
│
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/skillconnect/
│       │   │   ├── SkillConnectApplication.java
│       │   │   ├── config/
│       │   │   │   ├── SecurityConfig.java          # Stateless JWT, BCrypt, CORS (supports Vercel patterns)
│       │   │   │   └── AdminDataInitializer.java    # Seeds default ADMIN if none exists
│       │   │   ├── entity/                          # User, CustomerProfile, MechanicProfile,
│       │   │   │                                    # MechanicVehicleCategory, Vehicle, Booking, Review + 5 enums
│       │   │   ├── repository/                      # 6 Spring Data JPA repositories (+ Specification filtering)
│       │   │   ├── dto/                             # auth/, customer/, mechanic/, booking/, review/, admin/, common/
│       │   │   ├── security/                        # CustomUserPrincipal (phone-based), CustomUserDetailsService,
│       │   │   │                                    # JwtTokenProvider, JwtAuthenticationFilter, JSON 401/403 handlers
│       │   │   ├── exception/                       # GlobalExceptionHandler, ErrorResponse, custom exceptions
│       │   │   ├── service/                         # DtoMapper, AuthService, MechanicDiscoveryService, CustomerService,
│       │   │   │                                    # MechanicService, BookingService, ReviewService, AdminService
│       │   │   └── controller/                      # Auth, PublicMechanic, Customer, Mechanic, Admin
│       │   └── resources/
│       │       └── application.properties           # Port 8081, MySQL 8, JWT, CORS, Admin seed env vars
│       └── test/java/com/skillconnect/service/
│           ├── AuthServiceTest.java                 # 8 tests (incl. email-less registration & phone login)
│           ├── BookingServiceTest.java              # 6 tests (category match, approval, transitions, ownership)
│           ├── ReviewServiceTest.java               # 3 tests (completed-only, duplicate block, rating calc)
│           └── AdminServiceTest.java                # 3 tests (approve, suspend, no revert to pending)
│
└── frontend/
    ├── package.json
    ├── vite.config.js              # Dev proxy /api -> 127.0.0.1:8081 + react/maps vendor chunks
    ├── vercel.json                 # SPA rewrite for React Router routes
    ├── .env                        # VITE_API_BASE_URL=/api/v1
    ├── .env.production.example     # Template for Vercel env var
    ├── index.html                  # Inter font
    └── src/
        ├── assets/                 # hero-workshop.jpg, two-wheeler.jpg, four-wheeler.jpg
        ├── styles/                 # variables.css, global.css, layout.css, components.css, pages.css, motion.css
        ├── services/               # api.js, authService.js, customerService.js, mechanicService.js,
        │                           # adminService.js, formatUtils.js
        ├── context/                # AuthContext.jsx, BookingDraftContext.jsx
        ├── hooks/                  # useAuth.js
        ├── components/             # AmbientBackground, RouteProgressBar, BrandLogo, BackButton, Breadcrumbs,
        │                           # StatusBadge, BookingTimeline, StarRating, MapView, AlertBanner,
        │                           # ConfirmModal, EmptyState, Loader
        ├── layouts/                # PublicLayout, PortalLayout, CustomerLayout, MechanicLayout, AdminLayout
        ├── routes/                 # AppRoutes.jsx, RoleRoute.jsx
        └── pages/
            ├── public/             # HomePage, NotFoundPage
            ├── auth/               # LoginPage, CustomerRegisterPage, MechanicRegisterPage
            ├── customer/           # CustomerDashboardPage, VehicleSelectionPage, FindMechanicsPage,
            │                       # MechanicDetailsPage, BookServicePage, MyBookingsPage,
            │                       # BookingDetailsPage, MyVehiclesPage, CustomerProfilePage
            ├── mechanic/           # MechanicDashboardPage, ServiceRequestsPage, MyJobsPage,
            │                       # JobDetailsPage, MechanicProfilePage, MechanicReviewsPage
            └── admin/              # AdminDashboardPage, MechanicApprovalsPage, ManageMechanicsPage,
                                    # ManageCustomersPage, ManageBookingsPage, ManageReviewsPage, AdminProfilePage
```

---

## 5. Features Implemented by Phase

### Phase 1 – Planning & Design
- Verified local environment (Java 21, Maven 3.9, Node 24, MySQL 8.0 service `MySQL80`).
- Finalized normalized ERD, REST API contract (`/api/v1`), folder layout, and color palette (`#172B4D` Navy, `#E87524` Orange, `#F7F8FA` Background, `#FFFFFF` Surface, `#667085` Slate Grey, `#16845B` Success Green).

### Phase 2 – Database & Spring Boot Backend
- Created `database/schema.sql` with 7 normalized tables (`users`, `customer_profiles`, `mechanic_profiles`, `mechanic_vehicle_categories`, `vehicles`, `bookings`, `reviews`).
- Built full layered Spring Boot 3.4.5 backend with BCrypt password hashing, stateless JWT auth, role-based access (`ROLE_CUSTOMER`, `ROLE_MECHANIC`, `ROLE_ADMIN`), centralized JSON exception handling, DTO-only responses (passwords/hashes never exposed), and strict server-side booking status transitions.
- Only `TWO_WHEELER` and `FOUR_WHEELER` categories supported; only `APPROVED` and active mechanics appear in customer discovery or accept bookings.

### Phase 3 – Frontend Foundation & Public Home Page
- Built plain CSS3 design system (`variables.css` → `motion.css`).
- Generated and bundled realistic automotive workshop photography (`hero-workshop.jpg`, `two-wheeler.jpg`, `four-wheeler.jpg`).
- Built Public Home Page (navbar, hero, vehicle categories, 4-step workflow, benefits, footer), shared role-strict login/registration pages, distinct desktop/mobile layouts for all 3 roles, `RoleRoute` guards, and Leaflet + OpenStreetMap `MapView` component with custom SVG pins.

### Phase 4 – Customer Module (9 Pages)
- **Dashboard** with live MySQL counts and recent bookings.
- **Vehicle Selection** (Two Wheeler vs Four Wheeler).
- **Find Mechanics** filtered strictly by selected category + city, specialization, experience, rating, availability, and **List / Map View** toggle.
- **Mechanic Details** with experience, categories, availability, workshop map pin, and real customer reviews.
- **Book Service** with `BookingDraftContext` (preserves form inputs when navigating backward), inline **Add Vehicle**, **Home Service vs Workshop Service**, optional map pin, and confirmation reference (`SC-YYYY-XXXXXX`).
- **My Bookings** (filter tabs), **Booking Details & Tracking** (`BookingTimeline`, cancel modal for `PENDING`/`ACCEPTED`, 1–5 star review form after `COMPLETED`), **My Vehicles** (CRUD), and **My Profile**.

### Phase 5 – Mechanic Module (6 Pages)
- **Dashboard** with live stats and one-click **Available / Unavailable** toggle.
- **Service Requests** (`PENDING` requests with Accept / Reject + customer note modal).
- **My Jobs** (filter tabs) and **Job Details** enforcing valid lifecycle (`PENDING → ACCEPTED/REJECTED → IN_PROGRESS → COMPLETED`) plus service map pin.
- **My Profile** (update skills, vehicle categories, workshop address, OpenStreetMap pin) and **My Reviews**.

### Phase 6 – Admin Module (7 Pages)
- **Dashboard** with live platform counts across all users, mechanics, bookings, and reviews.
- **Mechanic Approval Requests** queue with Approve / Reject + optional admin remarks.
- **Manage Mechanics** (filter, approve, reject, suspend, reactivate).
- **Manage Customers** (search, suspend, reactivate).
- **Manage Bookings** (platform-wide monitoring with status filters).
- **Manage Reviews** (delete inappropriate reviews + automatic rating recalculation).
- **Admin Profile**.

### Phase 7 – Enhancements, Fixes & Verification
- **Changed default backend port** from `8080` → **`8081`** (port `8080` was occupied).
- **Fixed frontend API connection** using Vite's `/api/v1` proxy targeting `http://127.0.0.1:8081`.
- **Optional Email & Phone Login** for rural customers and mechanics (nullable `email`, phone-based JWT subject & lookup, phone-or-email login form).
- **Movable UI & Route Transitions**: Subtle drifting engineering grid, mouse-responsive navy/orange ambient layer (`AmbientBackground`), hero parallax & card elevation, top progress sweep bar on every page redirect (`RouteProgressBar`), smooth page-enter transitions, and `prefers-reduced-motion` support.
- **Vercel Hosting Preparation**: Added `frontend/vercel.json`, `frontend/.env.production.example`, Vite `react`/`maps` chunk splitting, and `setAllowedOriginPatterns` CORS support in `SecurityConfig.java`.

---

## 6. Issues Found & Resolved

| Issue | Root Cause | Fix Applied |
|---|---|---|
| Maven `PKIX path building failed` | Windows HTTPS root cert trust | Used `-Djavax.net.ssl.trustStoreType=Windows-ROOT` on initial dependency download |
| MySQL `Access denied for user 'root'` | `DB_PASSWORD` env var not set in terminal | Set `$env:DB_PASSWORD` (or gitignored `application-local.properties`) |
| Port `8080` already in use | External process PID `7500` held port `8080` | Updated backend default port to **`8081`** |
| `npm install` hung / leaf cert error | IPv6 registry timeout + Windows CA trust | Used `NODE_OPTIONS="--use-system-ca --dns-result-order=ipv4first"` |
| Frontend `Unable to connect to server` | Direct cross-origin call / IPv6 localhost | Configured Vite dev proxy `/api` → `http://127.0.0.1:8081` |
| `Email address is required` on phone login | Old backend process running pre-edit bytecode | Restart backend after optional-email update & run `ALTER TABLE users MODIFY email VARCHAR(160) NULL` |

---

## 7. Verification Summary

- **Backend Unit Tests (`mvn -o test`)**: **20 / 20 passed** (`AdminServiceTest`: 3, `AuthServiceTest`: 8, `BookingServiceTest`: 6, `ReviewServiceTest`: 3) — `BUILD SUCCESS`.
- **Frontend Production Build (`npm run build`)**: **1,748 modules transformed in 4.13s**, zero warnings, clean vendor chunks (`react`, `maps`, `index`).
- **Live Integration Checks**:
  - `POST /api/v1/auth/login` (Admin): `200 OK`
  - `GET /api/v1/admin/dashboard` (Authenticated): `200 OK` (live MySQL counts)
  - `GET /api/v1/admin/dashboard` (No token): `401 Unauthorized`
  - `GET http://localhost:5173/api/v1/mechanics` (Vite proxy): `200 OK`

---

## 8. Hosting Online (24/7 Access With Laptop Off)

Vercel hosts the **React frontend** natively; Spring Boot and MySQL 8 must be hosted separately on cloud services:

1. **Database:** Create a cloud MySQL 8 instance (e.g., Aiven, Railway MySQL, or TiDB Serverless) and run `database/schema.sql`.
2. **Backend:** Deploy `backend/` to a Java-compatible host (e.g., Render, Railway, or VPS) with env vars:
   - `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
   - `JWT_SECRET` (strong random 32+ char string)
   - `CORS_ORIGINS=https://your-app.vercel.app,https://*.vercel.app`
   - `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` (change default password)
3. **Frontend (Vercel):**
   - Push `SkillConnect/` to GitHub → import in Vercel.
   - Set **Root Directory** to `frontend`.
   - Set Environment Variable `VITE_API_BASE_URL=https://your-backend-url/api/v1`.
   - Deploy and share your `https://*.vercel.app` link!
