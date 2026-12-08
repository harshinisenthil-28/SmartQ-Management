# SmartQ — Smart Queue Management System for Hospitals

Full-stack Hospital OPD Queue Management, Appointment Booking, and Digital Token System built with **React.js + Vite** (frontend) and **Spring Boot 3 + MySQL 8** (backend).

## Features
- **4 Role-Based Portals:** Patient, Receptionist, Doctor, and Hospital Admin with JWT authentication and protected routing.
- **Digital OPD Token & Live Queue:** Doctor-wise sequential token generation, priority handling (Receptionist/Admin), strict consultation state transitions (`WAITING -> CALLED -> IN_CONSULTATION -> COMPLETED`), pause/resume, and real-time estimated waiting time.
- **Appointments & Analytics:** 6-step appointment booking workflow, patient registration, Recharts hospital analytics, and automated notifications.
- **Swagger UI:** Interactive OpenAPI 3 documentation at `/swagger-ui.html`.

## Project Structure
```text
SmartQ/
├── frontend/   # React.js (JavaScript), Vite, Custom CSS, Axios, Recharts, Lucide React
└── backend/    # Spring Boot 3.4.5, Java 21, Spring Security (JWT), Spring Data JPA, MySQL, Swagger
```

## Quick Start

### 1. Backend (Spring Boot + MySQL)
1. Ensure **Java 21**, **Maven**, and **MySQL 8** are running.
2. Copy `backend/src/main/resources/application-local.properties.example` to `backend/src/main/resources/application-local.properties` and set your MySQL username/password (or pass `DB_USERNAME` / `DB_PASSWORD` environment variables).
3. Run:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   - Backend runs on `http://localhost:8080`
   - Swagger UI: `http://localhost:8080/swagger-ui.html`

### 2. Frontend (React + Vite)
1. Copy `frontend/.env.example` to `frontend/.env` if needed (`VITE_API_BASE_URL=http://localhost:8080/api`).
2. Run:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   - Frontend runs on `http://localhost:5173`

## Demo Credentials (Password: `Demo@123`)
- **Patient:** `patient@hospital.com`
- **Receptionist:** `reception@hospital.com`
- **Doctor:** `doctor@hospital.com`
- **Hospital Admin:** `admin@hospital.com`

## Automated Tests
- **Backend (`JUnit 5 + MockMvc + H2`):** `cd backend && mvn test`
- **Frontend (`Queue Logic`):** `cd frontend && npm test`
