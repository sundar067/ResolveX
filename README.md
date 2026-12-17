# ResolveX – Smart Complaint & Issue Management System

**A MERN Stack Application for Complaint Management, Assignment, and Resolution Tracking.**

ResolveX is a web-based service desk application designed for colleges, campuses, and small organizations. It provides a centralized platform where users can report complaints, administrators can assign them to employees, and employees can track and resolve assigned issues.

The main goal is to replace scattered communication through emails and messages with an organized, transparent, and trackable complaint management system.

## 1. Problem & Solution

In many organizations, complaints are managed through informal communication, making it difficult to track their status, assign responsibilities, and monitor resolution time.

ResolveX solves this problem by providing a centralized complaint management platform with role-based access, complaint assignment, status tracking, and activity history.

## 2. User Roles

| Role | Responsibilities |
|---|---|
| **Requester** | Register, submit complaints, select priority, and track progress. |
| **Admin** | Manage complaints, assign employees, and monitor pending or overdue tickets. |
| **Employee** | View assigned complaints, start work, update status, and resolve issues. |

## 3. Key Features

- **User Authentication:** Registration and login using JWT authentication.
- **Role-Based Access:** Separate permissions for Requesters, Admins, and Employees.
- **Complaint Management:** Create, view, and manage complaints.
- **Employee Assignment:** Admins can assign complaints to employees.
- **Status Workflow:** Controlled complaint transitions to prevent invalid updates.
- **Priority-Based Targets:** High – 8 hours, Medium – 24 hours, Low – 72 hours.
- **Past Target Filter:** Helps administrators identify overdue complaints.
- **Activity Timeline:** Maintains a history of complaint creation, assignment, and status changes.
- **Dashboard:** Displays complaint statistics based on user roles.

## 4. How the Application Works

1. **Requester:** Registers and submits a complaint with its priority.
2. **Admin:** Reviews the complaint and assigns it to an employee.
3. **Employee:** Opens the assigned complaint, starts working, and resolves it.
4. **Requester:** Tracks the updated status and views the activity timeline.

The backend validates every important operation. For example, unassigned complaints cannot be started, and pending complaints cannot directly move to resolved.

Resolution targets are calculated using elapsed hours from complaint creation. These are demonstration rules, not contractual SLAs.

## 5. Technology Stack

| Layer | Technologies | Purpose |
|---|---|---|
| Frontend | React 18, Vite | User interface and application pages |
| Styling | Tailwind CSS | Responsive design |
| API Communication | Axios | Frontend-backend communication |
| Routing | React Router | Page navigation |
| Backend | Node.js, Express.js | Server and REST APIs |
| Database | MongoDB, Mongoose | Data storage and management |
| Authentication | JWT, Bcrypt | User authentication and password hashing |
| Icons | Lucide | UI icons |

## 6. System Architecture

ResolveX follows a client-server architecture.

```text
React Frontend
      |
      | Axios (HTTP Requests)
      v
Express REST API
      |
      v
Authentication & Authorization
      |
      v
Controllers & Business Logic
      |
      v
Mongoose Models
      |
      v
MongoDB Database
```

**How the components connect:**

- React handles the user interface and user interactions.
- Axios sends requests to the backend.
- Express routes receive and process API requests.
- Middleware checks authentication and user permissions.
- Controllers handle application operations.
- Business logic validates complaint workflows and resolution targets.
- Mongoose communicates with MongoDB to store and retrieve data.

Important business rules are enforced on the backend, not just in the frontend.

## 7. Project Structure

```text
ResolveX/
│
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── App.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── domain/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── test/
│
├── docs/
├── .github/
├── .gitignore
└── README.md
```

## 8. Database & Security

The application uses two main Mongoose models:

- **User:** Stores user information, roles, and hashed passwords.
- **Complaint:** Stores complaint details, priority, assignment, status, resolution timestamps, and activity history.

Security features include:
- Password hashing using Bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Protected frontend routes.
- Backend validation for restricted operations.
- Environment variables for sensitive configuration.

## 9. API Overview

| Method | Endpoint | Function |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Current user details |
| GET/POST | `/api/complaints` | List and create complaints |
| GET/PUT/DELETE | `/api/complaints/:id` | Manage complaint details |
| PATCH | `/api/complaints/:id/assign` | Assign employee |
| PATCH | `/api/complaints/:id/status` | Update complaint status |
| GET | `/api/complaints/stats/summary` | Dashboard statistics |
| GET | `/api/users/employees` | List employees |

## 10. Installation & Setup

**Prerequisites:** Node.js 22+, npm, and MongoDB (local or Atlas).

### Backend

```bash
cd server
npm ci
```

Create the environment file:

```powershell
Copy-Item .env.example .env
```

Configure `MONGO_URI`, `JWT_SECRET`, `SEED_ADMIN_PASSWORD`, and `SEED_EMPLOYEE_PASSWORD` in `server/.env`.

Generate a JWT secret:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Create demo accounts and start the server:

```bash
npm run seed:admin
npm run seed:employee
npm run dev
```

Backend: `http://localhost:5000`

### Frontend

Open another terminal:

```bash
cd client
npm ci
npm run dev
```

Frontend: `http://localhost:5173`

## 11. Testing

The project includes:
- Workflow tests for complaint status transitions and business rules.
- API integration tests for authentication, authorization, assignment, and activity history.
- Frontend production build verification.

Run backend tests:

```bash
cd server
npm test
```

Run frontend build:

```bash
cd client
npm run build
```

For integration testing, configure a dedicated `MONGO_TEST_URI` as described in the project documentation.

## 12. Screenshots & Demo

Application screenshots are available in the `docs/` directory.

- [Demo Walkthrough](docs/DEMO.md)
- [Verification Notes](docs/VERIFICATION.md)
- [Code0 Development Log](docs/CODE0.md)

## 13. AI-Assisted Development – Code0

Code0 was included as part of the technical assessment's development workflow.

The development log documents 3–5 actual Code0-assisted activities, the changes made, and the independent testing performed to verify the results.

Only completed and verified activities should be recorded.

## 14. Future Improvements

- Email notifications for complaint updates.
- File and image attachments.
- Advanced analytics and reporting.
- Employee workload management.
- Business-hour-based SLA calculations.
- Production-grade session management and deployment.

---

**Project:** ResolveX – Smart Complaint & Issue Management System  
**Technology:** MongoDB, Express.js, React.js, Node.js (MERN)  
**Repository:** [GitHub – ResolveX](https://github.com/sundar067/ResolveX)
