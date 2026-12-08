# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 Practical Examination Project

## 1. Project Overview

**MediSlot** is a full-stack Clinic Appointment Booking System built using the MERN stack (MongoDB, Express.js, React.js with Vite, and Node.js). Patients can authenticate securely, browse clinic specialists, book in-person or video consultation slots (with automatic 20% discount calculation on video consultations), filter their appointments client-side, and cancel booked visits. Doctors have access to a lazy-loaded Doctor Panel to manage consultation queues and advance appointment statuses forward (`booked` → `checked-in` → `in-consultation` → `completed`). The backend incorporates JWT authentication, `bcrypt` password hashing, custom middleware pipelines, MongoDB compound indexing, in-memory doctor caching with `node-cache`, and asynchronous event-driven SMS reminder simulation via Node.js `EventEmitter`.

---

## 2. Technologies Used

- **Frontend:** React.js (`18.3.1`), Vite (`6.x`), React Router DOM (`7.x`), Axios
- **Backend:** Node.js, Express.js (`4.x`)
- **Database:** MongoDB with Mongoose (`8.x`)
- **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`, 1-hour expiry), `bcrypt` password hashing, `cors`, `dotenv`
- **Caching & Async Events:** `node-cache` (60s TTL), Node.js `events` (`EventEmitter`)

---

## 3. Complete Folder Structure

```text
MediSlot/
├── backend/
│   ├── config/
│   │   └── db.js                        # Mongoose MongoDB connection
│   ├── controllers/
│   │   ├── appointmentController.js     # Booking, listing, cancel & forward status logic
│   │   ├── authController.js            # Register (patient) & login with JWT
│   │   └── doctorController.js          # Cached doctor listing & updates
│   ├── events/
│   │   └── appointmentEvents.js         # Shared AppointmentEventEmitter instance
│   ├── listeners/
│   │   └── reminderListener.js          # Async appointment-booked SMS reminder listener
│   ├── middleware/
│   │   ├── authGuard.js                 # JWT Bearer verification middleware
│   │   ├── authorize.js                 # Role-based access control middleware
│   │   ├── errorHandler.js              # Global error handler (400, 401, 403, 404, 409, 500)
│   │   ├── notFound.js                  # 404 route-not-found middleware
│   │   ├── requestLogger.js             # Request/response logger via res.on('finish')
│   │   └── validateAppointment.js       # Pre-DB validation for booking requests
│   ├── models/
│   │   ├── Appointment.js               # Appointment schema + compound indexes
│   │   ├── Doctor.js                    # Doctor schema (fee bounds & availability)
│   │   └── User.js                      # User schema (bcrypt hook, phone regex, roles)
│   ├── routes/
│   │   ├── appointmentRoutes.js         # /api/v1/appointments routes
│   │   ├── authRoutes.js                # /api/v1/auth routes
│   │   └── doctorRoutes.js              # /api/v1/doctors routes
│   ├── utils/
│   │   ├── cache.js                     # Shared node-cache instance (stdTTL: 60)
│   │   └── seedData.js                  # Startup idempotent seeding helper
│   ├── .env                             # Backend environment variables (gitignored)
│   ├── .env.example                     # Backend environment variable template
│   ├── package.json
│   ├── seed.js                          # Standalone database seed script
│   └── server.js                        # Express server entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx      # Reusable card (DD/MM/YYYY, status badges, VIDEO tag)
│   │   │   ├── NavBar.jsx               # React Router Link navigation bar
│   │   │   └── ProtectedRoute.jsx       # Token & role-based route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx          # Global auth state (user, token, role, login, logout)
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx  # Controlled booking form + render-time fee summary
│   │   │   ├── DoctorPanel.jsx          # Lazy-loaded doctor consultation queue
│   │   │   ├── LoginPage.jsx            # Email/password login page
│   │   │   └── MyAppointmentsPage.jsx   # Patient appointments, client filters & cancellation
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx                      # Routes + React.lazy & Suspense for DoctorPanel
│   │   ├── index.css                    # Responsive clinic UI styles
│   │   └── main.jsx                     # React root with BrowserRouter & AuthProvider
│   ├── .env                             # Frontend environment variables (gitignored)
│   ├── .env.example                     # Frontend environment variable template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 4. Installation Instructions

1. Clone or open the `MediSlot` project directory.
2. Install backend dependencies:
   ```bash
   cd MediSlot/backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

---

## 5. MongoDB Configuration

### Local MongoDB / MongoDB Compass
1. Start the local MongoDB service (`127.0.0.1:27017`).
2. Connect in **MongoDB Compass** using `mongodb://127.0.0.1:27017` to inspect the `medislot` database (`users`, `doctors`, and `appointments` collections, plus compound indexes on `appointments`).

### MongoDB Atlas
1. Create a free/shared cluster in **MongoDB Atlas** and create a database user.
2. Under **Network Access → IP Access List**, add your current public IP address.
3. Copy the Atlas SRV connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/medislot?retryWrites=true&w=majority`) into `backend/.env` as `MONGO_URI`.

### Seed Initial Data
Run the standalone seed script from `MediSlot/backend` to insert 4 doctors (including 1 unavailable doctor) and sample user accounts:
```bash
node seed.js
```
Seeded test accounts:
- **Patient:** `patient@medislot.com` / `password123`
- **Doctor:** `doctor@medislot.com` / `password123`
- **Admin:** `admin@medislot.com` / `password123`

---

## 6. `.env` Configuration

### Backend (`MediSlot/backend/.env`)
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=1h
```

### Frontend (`MediSlot/frontend/.env`)
Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000
```

---

## 7. Frontend Run Instructions

From `MediSlot/frontend`:
```bash
# Start Vite development server (default: http://localhost:5173)
npm run dev

# Build production bundle
npm run build
```

---

## 8. Backend Run Instructions

From `MediSlot/backend`:
```bash
node server.js
```
The Express API server starts on the port specified by `PORT` in `backend/.env` (default `5000`).

---

## 9. REST API Endpoints (All 8 Required Endpoints)

| # | Method & Endpoint | Access | Description | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `POST /api/v1/auth/register` | Public | Registers a new user (always assigned `patient` role), hashes password with `bcrypt`, returns 1h JWT. | `201`, `400`, `409`, `500` |
| 2 | `POST /api/v1/auth/login` | Public | Verifies credentials with `bcrypt.compare` and returns 1h JWT (`{ id, role }`) without password hash. | `200`, `400`, `401`, `500` |
| 3 | `GET /api/v1/doctors` | Authenticated (`authGuard`) | Returns all doctors from MongoDB or `node-cache` (`doctors:all`, `X-Cache: HIT`/`MISS`). | `200`, `401`, `500` |
| 4 | `PATCH /api/v1/doctors/:id` | Doctor / Admin (`authGuard`, `authorize`) | Updates doctor fields/availability and invalidates the `doctors:all` cache key. | `200`, `400`, `401`, `403`, `404`, `500` |
| 5 | `POST /api/v1/appointments` | Authenticated (`authGuard`, `validateAppointment`) | Validates payload, checks doctor availability & slot conflicts, calculates fee server-side, generates `MS-...` `appointmentNo`, emits `appointment-booked`. | `201`, `400`, `401`, `409`, `500` |
| 6 | `GET /api/v1/appointments/my` | Authenticated (`authGuard`) | Returns the logged-in patient's appointments sorted newest date first, populated with doctor `name` and `specialization`. | `200`, `401`, `500` |
| 7 | `PATCH /api/v1/appointments/:id/cancel` | Authenticated (`authGuard`) | Cancels an appointment only if current status is `booked` and owned by the patient (or doctor). | `200`, `400`, `401`, `403`, `404`, `500` |
| 8 | `PATCH /api/v1/appointments/:id/status` | Doctor (`authGuard`, `authorize('doctor')`) | Performs forward-only status transitions (`booked` → `checked-in` → `in-consultation` → `completed`). | `200`, `400`, `401`, `403`, `404`, `500` |

*(Additional internal clinic route: `GET /api/v1/appointments/doctor` protected by `authGuard` and `authorize('doctor')` for the Doctor Panel queue.)*

---

## 10. Authentication & Authorization

- **Password Hashing:** `User.js` hashes passwords using `bcrypt` (`genSalt(10)`) in a Mongoose `pre('save')` hook and sets `select: false` plus a `toJSON` transform so password hashes are never returned in API responses.
- **JWT Generation:** On login or registration, `authController.js` signs a JWT containing `{ id, role }` with `expiresIn: '1h'` using `process.env.JWT_SECRET`.
- **Backend Middleware:**
  - `authGuard.js` extracts the `Authorization: Bearer <token>` header, verifies the JWT, and attaches `{ id, role }` to `req.user` (returning `401` on missing/invalid/expired tokens).
  - `authorize.js` accepts allowed roles (`authorize(...roles)`) and returns `403` when `req.user.role` lacks permission.
- **Frontend Protection:** `AuthContext.jsx` stores `{ user, token, role }` and exposes `login()` / `logout()`. `ProtectedRoute.jsx` redirects unauthenticated users to `"/"` and redirects non-doctor users accessing `"/doctor"` to `"/my-appointments"`. API responses with status `401` trigger `logout()` and redirect to `"/"`.

---

## 11. Richardson Maturity Model Level

**Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

The API exposes distinct resource-oriented endpoints (`/api/v1/doctors`, `/api/v1/appointments/my`, `/api/v1/appointments/:id/cancel`) paired with appropriate HTTP methods (`GET`, `POST`, `PATCH`) instead of tunneling actions through a single endpoint. It also returns semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) without implementing Level 3 HATEOAS hypermedia links.

---

## 12. Lazy Loading Bundle Size Comparison

`DoctorPanel.jsx` is code-split using `React.lazy()` and `<Suspense fallback={...}>` in `frontend/src/App.jsx` so patient users do not download doctor workspace code during initial page load.

| Build Mode | Main Entry Chunk (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) | Total Initial JS Loaded | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Without `React.lazy()`** *(Baseline)* | `<record_without_lazy_kB>` | `0 kB` (bundled in main) | `<record_without_lazy_total_kB>` | Run build with eager import to record baseline |
| **With `React.lazy()`** *(Current `vite build`)* | `260.38 kB` *(gzip: `87.56 kB`)* | `4.61 kB` *(gzip: `1.44 kB`)* | `260.38 kB` | `DoctorPanel` loads on demand at `/doctor` |

---

## 13. Cache Performance Table (`GET /api/v1/doctors`)

Measure 3 `X-Cache: MISS` requests (first call, after 60s TTL expiration, or after `PATCH /api/v1/doctors/:id` invalidation) and 3 `X-Cache: HIT` requests using Postman or `requestLogger` console output, then record the observed values below:

| Request # | `X-Cache: MISS` Response Time (ms) | `X-Cache: HIT` Response Time (ms) |
| :--- | :--- | :--- |
| **Trial 1** | `<MISS_1_ms>` | `<HIT_1_ms>` |
| **Trial 2** | `<MISS_2_ms>` | `<HIT_2_ms>` |
| **Trial 3** | `<MISS_3_ms>` | `<HIT_3_ms>` |

---

## 14. Average MISS and HIT Response Times

| Metric | Formula | Recorded Average |
| :--- | :--- | :--- |
| **Average MISS Time** | `(MISS_1 + MISS_2 + MISS_3) / 3` | `<AVG_MISS_ms>` |
| **Average HIT Time** | `(HIT_1 + HIT_2 + HIT_3) / 3` | `<AVG_HIT_ms>` |

---

## 15. EventEmitter Background Processing

- `events/appointmentEvents.js` defines `class AppointmentEventEmitter extends EventEmitter {}` and exports a single shared instance.
- In `controllers/appointmentController.js`, after saving a new appointment in MongoDB, `appointmentEvents.emit('appointment-booked', { appointmentNo, doctorName, date, timeSlot })` is triggered and the controller immediately responds with **HTTP `201`**.
- `listeners/reminderListener.js` is registered once at startup in `server.js`. It listens for `appointment-booked`, logs `[TIMESTAMP] [REMINDER] start`, awaits a non-blocking 2-second `setTimeout` simulating SMS delivery, and logs `[TIMESTAMP] [REMINDER] done` inside a `try/catch` block (with an `'error'` listener attached) so background failures never crash the server. Because processing is asynchronous, `requestLogger` outputs the `201` response log before `[REMINDER] done`.

---

## 16. Scaling Analysis (3 Load-Balanced Backend Instances)

When three Node.js instances run behind a load balancer, each process maintains its own isolated `node-cache` and in-memory `EventEmitter`, causing stale or inconsistent `doctors:all` responses across instances and lost background reminders on process restarts. Concurrent booking requests routed to different instances can also bypass application-level slot checks and cause double-booking race conditions. To preserve **stateless service design**, replace `node-cache` with a shared **Redis** cache, replace in-process `EventEmitter` with a **distributed message queue** (e.g., BullMQ/RabbitMQ), and enforce slot exclusivity via **atomic database operations or MongoDB unique compound indexes**. Because no instance holds mutable local state, any instance behind the load balancer can serve requests interchangeably and scale horizontally.
=======
ITUE301 Practical Examination Project.

## Tech Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT) & bcrypt password hashing

## Project Structure

```text
MediSlot/
├── frontend/       # React + Vite client application
├── backend/        # Node.js + Express REST API server
├── .gitignore      # Git ignored files and directories
└── README.md       # Project documentation
```

## Setup (To Be Configured)

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

