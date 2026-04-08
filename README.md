# Finance Data Processing and Access Control Backend

A role-based finance dashboard backend built with **Node.js**, **Express**, **MongoDB**, and **JWT authentication**. The system allows companies to track financial records (income/expenses), manage user access through three permission tiers, and serve aggregated analytics for a dashboard.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Setup Instructions](#setup-instructions)
- [API Documentation](#api-documentation)
- [Design Decisions and Assumptions](#design-decisions-and-assumptions)

---

## Tech Stack

| Technology   | Purpose                              |
| ------------ | ------------------------------------ |
| Node.js      | JavaScript runtime                   |
| Express.js   | Web framework for REST APIs          |
| MongoDB      | NoSQL document database              |
| Mongoose     | ODM for MongoDB (schema + queries)   |
| JWT          | Stateless authentication tokens      |
| Bcrypt.js    | Password hashing                     |
| Joi          | Request body validation              |
| Morgan       | HTTP request logging (development)   |
| Docker       | Containerization for easy deployment |

---

## Architecture Overview

The backend follows a **layered modular architecture** with clear separation of concerns:

```
Request → Middleware (Auth → Role Guard → Validator) → Controller → Service → Repository → MongoDB
```

**Layers explained:**

- **Middleware**: Handles cross-cutting concerns (authentication, authorization, validation)
- **Controller**: Thin HTTP layer — extracts data from req, calls service, sends response
- **Service**: Contains all business logic and rules
- **Repository**: Data access layer — all database queries live here
- **Model**: Mongoose schemas defining data structure

Each module (auth, user, record, dashboard) is self-contained with its own routes, controller, service, and repository.

---

## Project Structure

```
finance-backend/
├── src/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js                  # JWT token verification
│   │   ├── roleGuard.js             # Role-based access control
│   │   ├── validate.js              # Joi schema validation
│   │   └── errorHandler.js          # Global error handler
│   ├── models/
│   │   ├── User.js                  # User schema + password hashing
│   │   └── Record.js                # Financial record schema
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js       # POST /register, /login, GET /me
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js      # Register, login, token generation
│   │   │   └── auth.validation.js   # Joi schemas for auth
│   │   ├── user/
│   │   │   ├── user.routes.js       # GET /users, PATCH role/status
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js      # User management logic
│   │   │   ├── user.repository.js   # User DB queries
│   │   │   └── user.validation.js
│   │   ├── record/
│   │   │   ├── record.routes.js     # CRUD for financial records
│   │   │   ├── record.controller.js
│   │   │   ├── record.service.js    # Record business logic
│   │   │   ├── record.repository.js # Record DB queries + filters
│   │   │   └── record.validation.js
│   │   └── dashboard/
│   │       ├── dashboard.routes.js  # Summary, trends, category totals
│   │       ├── dashboard.controller.js
│   │       └── dashboard.service.js # MongoDB aggregation pipelines
│   ├── utils/
│   │   ├── asyncHandler.js          # Async error wrapper
│   │   ├── ApiError.js              # Custom error class
│   │   └── ApiResponse.js           # Standardized response format
│   ├── app.js                       # Express setup and route mounting
│   └── seed.js                      # Database seeder script
├── server.js                        # Entry point (DB connect + start)
├── package.json
├── Dockerfile
├── docker-compose.yml
├── .env
├── .env.example
├── .dockerignore
├── .gitignore
└── README.md
```

---

## Setup Instructions

### Option A: Local Setup (without Docker)

**Prerequisites:** Node.js (v18+), MongoDB (running locally or Atlas URI)

```bash
# 1. Clone the repository
git clone <repo-url>
cd finance-backend

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 4. Seed the database with sample data
npm run seed

# 5. Start the server
npm run dev
```

The API will be available at `http://localhost:5000`

### Option B: Docker Setup

**Prerequisites:** Docker and Docker Compose installed

```bash
# 1. Clone the repository
git clone <repo-url>
cd finance-backend

# 2. Start everything (builds app + spins up MongoDB)
docker-compose up --build

# 3. In another terminal, seed the database
docker exec -it finance-api node src/seed.js
```

The API will be available at `http://localhost:5000`

```bash
# Useful Docker commands
docker-compose down          # Stop all containers
docker-compose up -d         # Run in background
docker-compose logs -f app   # Follow app logs
```

### After Setup: Verify

```bash
# Health check
curl http://localhost:5000/api/health
```

### Seeded Test Credentials

| Role    | Email                | Password    |
| ------- | -------------------- | ----------- |
| Admin   | admin@example.com    | password123 |
| Analyst | analyst@example.com  | password123 |
| Viewer  | viewer@example.com   | password123 |

---

## API Documentation

### Base URL: `http://localhost:5000/api`

### Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

---

### Auth Endpoints

#### Register User
```
POST /api/auth/register
Access: Public
```
Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```
POST /api/auth/login
Access: Public
```
Body:
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```
Response includes JWT token to use for all subsequent requests.

#### Get Profile
```
GET /api/auth/me
Access: Any authenticated user
```

---

### User Management Endpoints (Admin Only)

#### List All Users
```
GET /api/users?page=1&limit=10
Access: Admin
```

#### Get Single User
```
GET /api/users/:id
Access: Admin
```

#### Change User Role
```
PATCH /api/users/:id/role
Access: Admin
```
Body:
```json
{
  "role": "analyst"
}
```
Valid roles: `viewer`, `analyst`, `admin`

#### Change User Status
```
PATCH /api/users/:id/status
Access: Admin
```
Body:
```json
{
  "isActive": false
}
```

---

### Financial Record Endpoints

#### List Records (with filters)
```
GET /api/records
Access: All authenticated users
```
Query Parameters:
| Param     | Type   | Description                        |
| --------- | ------ | ---------------------------------- |
| type      | string | Filter by `income` or `expense`    |
| category  | string | Filter by category (partial match) |
| startDate | string | Filter from date (ISO format)      |
| endDate   | string | Filter to date (ISO format)        |
| page      | number | Page number (default: 1)           |
| limit     | number | Records per page (default: 10)     |
| sortBy    | string | Sort field (default: `date`)       |
| order     | string | `asc` or `desc` (default: `desc`)  |

Example: `GET /api/records?type=expense&category=rent&page=1&limit=5`

#### Get Single Record
```
GET /api/records/:id
Access: All authenticated users
```

#### Create Record
```
POST /api/records
Access: Admin only
```
Body:
```json
{
  "amount": 50000,
  "type": "expense",
  "category": "Rent",
  "date": "2025-03-01",
  "description": "Office rent for March"
}
```

#### Update Record
```
PUT /api/records/:id
Access: Admin only
```
Body: Any subset of create fields (at least one required)

#### Delete Record (Soft Delete)
```
DELETE /api/records/:id
Access: Admin only
```

---

### Dashboard Endpoints

#### Financial Summary
```
GET /api/dashboard/summary
Access: All authenticated users
```
Returns: `totalIncome`, `totalExpenses`, `netBalance`, `recordCount`

#### Category Totals
```
GET /api/dashboard/category-totals?type=expense
Access: Analyst, Admin
```
Returns: Array of categories with totals and counts

#### Monthly Trends
```
GET /api/dashboard/trends?months=6
Access: Analyst, Admin
```
Returns: Monthly income vs expense over last N months

#### Recent Activity
```
GET /api/dashboard/recent
Access: All authenticated users
```
Returns: Last 10 records

---

### Standard Response Format

**Success:**
```json
{
  "success": true,
  "message": "Records fetched successfully",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Amount is required", "Type is required"]
}
```

### HTTP Status Codes Used

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Success               |
| 201  | Created               |
| 400  | Bad request / Invalid input |
| 401  | Unauthorized (no/bad token) |
| 403  | Forbidden (wrong role) |
| 404  | Resource not found    |
| 409  | Conflict (duplicate)  |
| 500  | Internal server error |

---

## Design Decisions and Assumptions

### Architecture Choices

1. **Layered modular architecture**: Each module (auth, user, record, dashboard) is self-contained. This makes the codebase navigable — you can find everything related to records in `src/modules/record/`.

2. **Repository pattern**: Database queries are isolated in repository files. If we switched from MongoDB to PostgreSQL, only the repository layer would change — services and controllers remain untouched.

3. **asyncHandler wrapper**: Instead of writing try-catch in every controller, a higher-order function catches async errors and forwards them to the global error handler. This reduces boilerplate significantly.

4. **Global error handler**: All errors (validation, auth, database, unknown) are handled in one place with consistent formatting. Development mode includes stack traces for debugging.

### Security

1. **JWT stored in client, verified per request**: Stateless authentication — the server doesn't track sessions. The token contains only the user ID, and we fetch fresh user data on every request.

2. **Passwords hashed with bcrypt (10 salt rounds)**: Industry-standard hashing. Even if the database is compromised, passwords cannot be reversed.

3. **Password excluded from queries by default**: Mongoose `select: false` ensures the password field is never accidentally sent in API responses.

4. **Admin self-protection**: Admins cannot change their own role or deactivate their own account, preventing accidental lockout.

### Data Handling

1. **Soft delete over hard delete**: Records are never permanently removed. This preserves data integrity and allows recovery. All queries automatically filter `isDeleted: false`.

2. **MongoDB aggregation for analytics**: Dashboard endpoints use aggregation pipelines instead of fetching all records into JavaScript. This is significantly more efficient at scale.

3. **Database indexing**: Compound index on `(type, category, date)` optimizes the most common filter and sort operations.

### Assumptions Made

1. New users register with the `viewer` role by default. Only an admin can promote them.
2. Categories are free-text strings (not a fixed enum) to allow flexibility.
3. All amounts are stored as positive numbers. The `type` field (`income`/`expense`) determines direction.
4. The `date` field represents when the transaction occurred, while `createdAt` tracks when the record was entered into the system.
5. Deactivated users cannot log in or access any endpoint.
