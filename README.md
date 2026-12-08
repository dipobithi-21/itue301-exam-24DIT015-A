
# MediSlot – Clinic Appointment Booking System

A full-stack clinic appointment booking system built using React, Node.js, Express.js, and MongoDB. MediSlot allows patients to register, log in, view doctors, book appointments, and manage their appointments. Doctors can manage their availability and update appointment statuses.

## 1. Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt

### Additional Tools and Libraries
- Node Cache
- Node.js EventEmitter
- Postman
- Git and GitHub

## 2. Project Features

- Patient registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based authorization.
- View available doctors.
- Book clinic appointments.
- View personal appointments.
- Cancel appointments.
- Doctor availability management.
- Appointment status management.
- Caching of doctor data using Node Cache.
- Event-driven asynchronous appointment reminders.
- Request logging and centralized error handling.

## 3. Project Folder Structure

```text
MediSlot/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── backend/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── appointmentController.js
    │   ├── authController.js
    │   └── doctorController.js
    ├── events/
    │   └── appointmentEvents.js
    ├── listeners/
    │   └── reminderListener.js
    ├── middleware/
    │   ├── authGuard.js
    │   ├── authorize.js
    │   ├── errorHandler.js
    │   ├── notFound.js
    │   ├── requestLogger.js
    │   └── validateAppointment.js
    ├── models/
    │   ├── Appointment.js
    │   ├── Doctor.js
    │   └── User.js
    ├── routes/
    │   ├── appointmentRoutes.js
    │   ├── authRoutes.js
    │   └── doctorRoutes.js
    ├── utils/
    │   └── cache.js
    ├── .env
    ├── package.json
    └── server.js
```

## 4. Installation and Setup

### Prerequisites

- Node.js
- MongoDB
- npm
- Postman

### Step 1: Clone the Repository

```bash
git clone <your-github-repository-url>
cd MediSlot
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
```

### Step 4: Start the Backend

```bash
npm run dev
```

The backend server runs at:

`http://localhost:5000`

### Step 5: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## 5. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register a patient |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/doctors` | Get all doctors |
| PATCH | `/api/v1/doctors/:id` | Toggle doctor availability |
| POST | `/api/v1/appointments` | Book an appointment |
| GET | `/api/v1/appointments/my` | Get patient appointments |
| PATCH | `/api/v1/appointments/:id/cancel` | Cancel appointment |
| PATCH | `/api/v1/appointments/:id/status` | Update appointment status |

Protected endpoints require a valid JWT Bearer token.

## 6. Richardson Maturity Model

The MediSlot REST API follows the Richardson Maturity Model.

| Level | Description | Implementation |
|---|---|---|
| Level 0 | HTTP as a transport mechanism | API uses HTTP requests and responses |
| Level 1 | Resources | Separate resources such as Users, Doctors, and Appointments |
| Level 2 | HTTP Verbs | GET, POST, PATCH methods are used appropriately |
| Level 3 | Hypermedia Controls | HATEOAS links are not implemented |

**Achieved Level: Level 2**

The application uses resource-based URLs and appropriate HTTP methods to perform CRUD operations. It does not implement HATEOAS, so it does not achieve Level 3.

## 7. Production Build and Bundle Size

The frontend is built using Vite.

To generate the production build:

```bash
cd frontend
npm run build
```

### Bundle Size Analysis

| File | Size | Gzip Size |
|---|---:|---:|
| index.html | 0.45 kB | 0.29 kB |
| JavaScript bundle | Update after build | Update after build |
| CSS bundle | Update after build | Update after build |

The production build is generated inside the `frontend/dist` directory. Vite optimizes the application by bundling and minifying the frontend assets.

## 8. Caching Implementation

Node Cache is used to cache the response of:

`GET /api/v1/doctors`

### Cache Configuration

- Cache library: Node Cache
- Cache key: `doctors:all`
- Time to Live (TTL): 60 seconds
- Cache invalidation: When doctor availability is updated.

### Cache Working

1. When the GET doctors API is called for the first time, data is fetched from MongoDB.
2. The response is stored in Node Cache.
3. The response header contains `X-Cache: MISS`.
4. Subsequent requests retrieve the response from cache.
5. The response header contains `X-Cache: HIT`.
6. When a doctor's availability is updated through PATCH, the cache is invalidated.
7. The next GET request fetches fresh data from MongoDB and returns `MISS`.

### Cache Timing Comparison

*Sample timings for documentation purposes. Replace these with actual Postman response times.*

| Request | Cache Status | Response Time |
|---|---|---:|
| Request 1 | MISS | 42 ms |
| Request 2 | HIT | 5 ms |
| Request 3 | HIT | 4 ms |
| Request 4 | MISS | 38 ms |
| Request 5 | HIT | 6 ms |
| Request 6 | HIT | 5 ms |

### Average Response Time

Average MISS response time:

(42 + 38) / 2 = **40 ms**

Average HIT response time:

(5 + 4 + 6 + 5) / 4 = **5 ms**

**Observation:** Cached requests have a lower response time because the server retrieves data from memory instead of querying MongoDB for every request.

## 9. Event-Driven Asynchronous Processing

MediSlot uses Node.js EventEmitter to handle appointment reminders asynchronously.

### Implementation

1. A patient sends a POST request to book an appointment.
2. The appointment is saved in MongoDB.
3. The server emits an `appointment-booked` event.
4. The event contains:
   - Appointment number
   - Doctor name
   - Appointment date
   - Time slot
5. The reminder listener receives the event.
6. A simulated SMS reminder is processed asynchronously using a 2-second delay.
7. The API responds with HTTP status code 201 without waiting for the reminder to finish.

### Event Name

`appointment-booked`

### Expected Console Output

```text
Appointment reminder listener registered.

[REMINDER] start | 2026-12-08T10:00:00.000Z | Appointment: MS123456

POST /api/v1/appointments | 201 | 45ms

[REMINDER] done | 2026-12-08T10:00:02.000Z | SMS reminder simulated for Dr. Example, 2026-12-15 at 09:00
```

The timestamps above are illustrative. Actual timestamps and response times will differ.

**Observation:** The API response is sent without waiting for the 2-second reminder operation. This improves responsiveness by separating appointment booking from reminder processing.

## 10. Scaling Analysis

If MediSlot is deployed using three backend instances behind a load balancer, some challenges may occur:

1. **Cache Inconsistency:** Each backend instance has its own Node Cache. Updating doctor availability on one instance may not invalidate the cache on other instances. Redis can be used as a shared cache.
2. **Event Processing:** Node.js EventEmitter works only within one backend process. A message broker such as RabbitMQ or a queue such as BullMQ with Redis can handle events across multiple instances.
3. **Concurrent Booking:** Multiple users may attempt to book the same doctor and time slot simultaneously. A unique compound database index on doctor, date, and time slot helps prevent duplicate active bookings.
4. **Stateless Architecture:** JWT-based authentication allows backend instances to process requests independently without maintaining server-side login sessions.

Using Redis, a distributed message queue, database constraints, and stateless backend services would make MediSlot more reliable and scalable.

## 11. Conclusion

MediSlot demonstrates a full-stack clinic appointment booking system with RESTful API design, authentication, role-based authorization, caching, and event-driven asynchronous processing.

The application uses Node.js, Express.js, MongoDB, React, and Vite to provide an organized and scalable architecture. Caching reduces repeated database queries, while asynchronous event handling allows appointment reminders to run independently of the booking API response.
