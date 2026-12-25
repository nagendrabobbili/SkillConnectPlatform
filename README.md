# SkillConnect – Vehicle Mechanic Discovery and Service Booking Platform

Monolithic full-stack web application built with **React 18 (Vite + plain CSS3 + Leaflet)**, **Spring Boot 3.4.5 (Java 21 + Spring Security + JWT)**, and **MySQL 8**.

## Supported Vehicle Categories
- **Two Wheeler** – Bikes and Scooters
- **Four Wheeler** – Cars and SUVs

## How to Run Locally (Windows PowerShell)

### 1. Start the Backend (Port `8081`)
```powershell
cd C:\1217\SkillConnect\backend
$env:DB_PASSWORD="your_mysql_root_password"
mvn spring-boot:run
```
- The database `skillconnect_db` and tables are created automatically (or import `database/schema.sql` in MySQL Workbench first).
- Default seeded **Admin** login: `admin@skillconnect.com` / `Admin@123` (override via `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars).
- To avoid retyping `DB_PASSWORD`, save `spring.datasource.password=...` inside the gitignored file `backend/src/main/resources/application-local.properties` and run `mvn spring-boot:run "-Dspring-boot.run.profiles=local"`.

### 2. Start the Frontend (Port `5173`)
```powershell
cd C:\1217\SkillConnect\frontend
npm run dev
```
- Open **`http://localhost:5173`** in your browser.
- Vite proxies `/api/*` requests directly to `http://127.0.0.1:8081` so there are no CORS or IPv6 issues during local development.

## Run Automated Backend Tests
```powershell
cd C:\1217\SkillConnect\backend
mvn test
```

## Hosting the Frontend on Vercel
Vercel hosts the **React + Vite frontend** natively (`frontend/vercel.json` is preconfigured for React Router SPA rewrites).

1. Push `SkillConnect/` to a GitHub repository.
2. In **Vercel** → **Add New Project**, import your repository.
3. Set **Root Directory** to `frontend`.
4. Build Command: `npm run build` · Output Directory: `dist` (auto-detected).
5. Add Environment Variable:
   - `VITE_API_BASE_URL` = `https://your-deployed-spring-boot-api.com/api/v1`
6. On your deployed Spring Boot backend, set:
   - `CORS_ORIGINS` = `https://your-app.vercel.app,https://*.vercel.app`

> Note: Vercel does not run long-lived Java/Spring Boot or MySQL servers. Host the Spring Boot API and MySQL 8 separately on a Java/database host, then connect it via `VITE_API_BASE_URL`.

## Documentation
- Requirements: [`docs/requirements.md`](docs/requirements.md)
- Database schema: [`database/schema.sql`](database/schema.sql)
- Database design: [`docs/database-design.md`](docs/database-design.md)
- API reference: [`docs/api-documentation.md`](docs/api-documentation.md)
