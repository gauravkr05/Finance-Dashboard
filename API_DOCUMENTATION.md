# API Documentation

**Base URL:** `http://localhost:5000/api` (local) or `http://localhost/api` (Docker with Nginx)

**Authentication:** All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

**Response Format:** Every response follows a consistent structure:

```json
{
  "success": true,
  "message": "Descriptive message",
  "data": { ... }
}
```

**Rate Limiting:**
- All routes: 100 requests per 15 minutes per IP
- Auth routes: 20 requests per 15 minutes per IP
- Exceeding the limit returns `429 Too Many Requests`

---

## Health Check

### `GET /api/health`

Check if the server is running. No authentication needed.

**Response (200):**

```json
{
  "success": true,
  "message": "Finance Dashboard API is running",
  "timestamp": "2025-04-15T10:30:00.000Z"
}
```

---

## Auth Endpoints

### `POST /api/auth/register`

Register a new user account. Default role is `viewer`.

**Access:** Public

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

| Field    | Type   | Required | Rules                          |
|----------|--------|----------|--------------------------------|
| name     | string | Yes      | 2-50 characters                |
| email    | string | Yes      | Valid email, unique             |
| password | string | Yes      | Minimum 6 characters           |

**Response (201):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "662f1a2b3c4d5e6f7a8b9c0d",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "viewer",
      "isActive": true
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Errors:**

| Code | Condition                     |
|------|-------------------------------|
| 400  | Missing or invalid fields     |
| 409  | Email already registered      |

---

### `POST /api/auth/login`

Login with existing credentials and receive a JWT token.

**Access:** Public

**Request Body:**

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "662f1a2b3c4d5e6f7a8b9c0d",
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin",
      "isActive": true
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Errors:**

| Code | Condition                                    |
|------|----------------------------------------------|
| 400  | Missing email or password                    |
| 401  | Wrong email or password                      |
| 401  | Account deactivated                          |

---

### `GET /api/auth/me`

Get the profile of the currently authenticated user.

**Access:** All authenticated users

**Headers:** `Authorization: Bearer <token>`

**Response (200):**

```json
{
  "success": true,
  "message": "User profile fetched",
  "data": {
    "_id": "662f1a2b3c4d5e6f7a8b9c0d",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "isActive": true,
    "createdAt": "2025-04-15T10:00:00.000Z",
    "updatedAt": "2025-04-15T10:00:00.000Z"
  }
}
```

---

## User Management Endpoints (Admin Only)

All endpoints in this section require admin role. Non-admin users receive `403 Forbidden`.

### `GET /api/users`

List all users with pagination.

**Access:** Admin only

**Query Parameters:**

| Param | Type   | Default | Description            |
|-------|--------|---------|------------------------|
| page  | number | 1       | Page number            |
| limit | number | 10      | Users per page         |

**Response (200):**

```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": {
    "users": [
      {
        "_id": "662f1a2b3c4d5e6f7a8b9c0d",
        "name": "Admin User",
        "email": "admin@example.com",
        "role": "admin",
        "isActive": true,
        "createdAt": "2025-04-15T10:00:00.000Z"
      }
    ],
    "total": 3,
    "page": 1,
    "totalPages": 1
  }
}
```

---

### `GET /api/users/:id`

Get a single user by their MongoDB ObjectId.

**Access:** Admin only

**Response (200):** Single user object.

**Errors:**

| Code | Condition                     |
|------|-------------------------------|
| 400  | Invalid ObjectId format       |
| 404  | User not found                |

---

### `PATCH /api/users/:id/role`

Change a user's role.

**Access:** Admin only

**Request Body:**

```json
{
  "role": "analyst"
}
```

| Field | Type   | Required | Allowed Values                 |
|-------|--------|----------|--------------------------------|
| role  | string | Yes      | `viewer`, `analyst`, `admin`   |

**Business Rules:**
- Admin cannot change their own role (prevents lockout)

**Errors:**

| Code | Condition                     |
|------|-------------------------------|
| 400  | Trying to change own role     |
| 400  | Invalid role value            |
| 404  | User not found                |

---

### `PATCH /api/users/:id/status`

Activate or deactivate a user account.

**Access:** Admin only

**Request Body:**

```json
{
  "isActive": false
}
```

**Business Rules:**
- Admin cannot deactivate their own account
- Deactivated users cannot login or access any endpoint

---

## Financial Records Endpoints

### `GET /api/records`

List all financial records with filtering, pagination, and sorting.

**Access:** All authenticated users (viewer, analyst, admin)

**Query Parameters:**

| Param     | Type   | Default | Description                              |
|-----------|--------|---------|------------------------------------------|
| type      | string | —       | Filter by `income` or `expense`          |
| category  | string | —       | Filter by category (case-insensitive partial match) |
| startDate | date   | —       | Records from this date (YYYY-MM-DD)      |
| endDate   | date   | —       | Records up to this date (YYYY-MM-DD)     |
| page      | number | 1       | Page number                              |
| limit     | number | 10      | Records per page                         |
| sortBy    | string | date    | Field to sort by                         |
| order     | string | desc    | `asc` or `desc`                          |

**Example Requests:**

```
GET /api/records?type=expense&page=1&limit=5
GET /api/records?category=Salary
GET /api/records?startDate=2025-01-01&endDate=2025-03-31&sortBy=amount&order=desc
GET /api/records?type=income&category=Client&page=1&limit=10
```

**Response (200):**

```json
{
  "success": true,
  "message": "Records fetched successfully",
  "data": {
    "records": [
      {
        "_id": "662f1b3c4d5e6f7a8b9c1a2b",
        "amount": 500000,
        "type": "income",
        "category": "Client Payment",
        "date": "2025-01-15T00:00:00.000Z",
        "description": "Payment from Acme Corp for consulting",
        "createdBy": {
          "_id": "662f1a2b3c4d5e6f7a8b9c0d",
          "name": "Admin User",
          "email": "admin@example.com"
        },
        "isDeleted": false,
        "createdAt": "2025-04-15T10:00:00.000Z"
      }
    ],
    "total": 20,
    "page": 1,
    "totalPages": 2
  }
}
```

---

### `GET /api/records/:id`

Get a single financial record by ID.

**Access:** All authenticated users

---

### `POST /api/records`

Create a new financial record.

**Access:** Admin only

**Request Body:**

```json
{
  "amount": 75000,
  "type": "expense",
  "category": "Software",
  "date": "2025-05-01",
  "description": "Annual GitHub Enterprise subscription"
}
```

| Field       | Type   | Required | Rules                          |
|-------------|--------|----------|--------------------------------|
| amount      | number | Yes      | Must be positive               |
| type        | string | Yes      | `income` or `expense`          |
| category    | string | Yes      | Max 30 characters              |
| date        | date   | No       | ISO format, defaults to now    |
| description | string | No       | Max 200 characters             |

**Response (201):**

```json
{
  "success": true,
  "message": "Record created successfully",
  "data": {
    "_id": "662f1c4d5e6f7a8b9c2b3c4d",
    "amount": 75000,
    "type": "expense",
    "category": "Software",
    "date": "2025-05-01T00:00:00.000Z",
    "description": "Annual GitHub Enterprise subscription",
    "createdBy": {
      "_id": "662f1a2b3c4d5e6f7a8b9c0d",
      "name": "Admin User",
      "email": "admin@example.com"
    },
    "isDeleted": false
  }
}
```

---

### `PUT /api/records/:id`

Update an existing financial record. At least one field must be provided.

**Access:** Admin only

**Request Body (partial update):**

```json
{
  "amount": 80000,
  "description": "Updated: GitHub Enterprise + Copilot"
}
```

---

### `DELETE /api/records/:id`

Soft-delete a financial record. Sets `isDeleted: true` instead of permanent removal.

**Access:** Admin only

**Response (200):**

```json
{
  "success": true,
  "message": "Record deleted successfully",
  "data": null
}
```

**Note:** The record remains in the database but is excluded from all queries. This preserves data integrity and allows recovery.

---

## Dashboard Analytics Endpoints

These endpoints use MongoDB aggregation pipelines to compute analytics directly in the database for efficient processing.

### `GET /api/dashboard/summary`

Get the overall financial summary.

**Access:** All authenticated users (viewer, analyst, admin)

**Response (200):**

```json
{
  "success": true,
  "message": "Summary fetched successfully",
  "data": {
    "totalIncome": 2080000,
    "totalExpenses": 1145000,
    "netBalance": 935000,
    "recordCount": 20
  }
}
```

**How it works:** Uses a single MongoDB `$group` aggregation with `$cond` to calculate income and expense totals in one database query, rather than fetching all records into memory.

---

### `GET /api/dashboard/category-totals`

Get income/expense totals grouped by category.

**Access:** Analyst and Admin only (viewers get `403`)

**Query Parameters:**

| Param | Type   | Default | Description                              |
|-------|--------|---------|------------------------------------------|
| type  | string | —       | Optional: filter by `income` or `expense`|

**Example:** `GET /api/dashboard/category-totals?type=expense`

**Response (200):**

```json
{
  "success": true,
  "message": "Category totals fetched successfully",
  "data": [
    { "category": "Salary", "type": "expense", "total": 800000, "count": 4 },
    { "category": "Rent", "type": "expense", "total": 180000, "count": 4 },
    { "category": "Marketing", "type": "expense", "total": 60000, "count": 1 },
    { "category": "Software", "type": "expense", "total": 35000, "count": 1 }
  ]
}
```

**How it works:** Uses `$group` by `{ category, type }` with `$sum` aggregation, sorted by total descending.

---

### `GET /api/dashboard/trends`

Get monthly income vs expense comparison over time.

**Access:** Analyst and Admin only

**Query Parameters:**

| Param  | Type   | Default | Description                       |
|--------|--------|---------|-----------------------------------|
| months | number | 6       | Number of months to look back     |

**Example:** `GET /api/dashboard/trends?months=12`

**Response (200):**

```json
{
  "success": true,
  "message": "Trends fetched successfully",
  "data": [
    { "year": 2025, "month": 1, "income": 500000, "expense": 260000 },
    { "year": 2025, "month": 2, "income": 450000, "expense": 280000 },
    { "year": 2025, "month": 3, "income": 530000, "expense": 282000 },
    { "year": 2025, "month": 4, "income": 600000, "expense": 323000 }
  ]
}
```

**How it works:** Uses `$group` by `{ $year: '$date', $month: '$date' }` with `$cond` to separate income/expense within each month. Only includes records from the last N months.

---

### `GET /api/dashboard/recent`

Get the 10 most recently created records (activity feed).

**Access:** All authenticated users

**Response (200):**

```json
{
  "success": true,
  "message": "Recent activity fetched successfully",
  "data": [
    {
      "_id": "662f1b3c4d5e6f7a8b9c1a2b",
      "amount": 600000,
      "type": "income",
      "category": "Client Payment",
      "date": "2025-04-01T00:00:00.000Z",
      "description": "Annual contract payment from Delta Corp",
      "createdBy": { "name": "Admin User", "email": "admin@example.com" }
    }
  ]
}
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["field-level error 1", "field-level error 2"]
}
```

### HTTP Status Codes

| Code | Meaning               | When Used                                    |
|------|-----------------------|----------------------------------------------|
| 200  | OK                    | Successful GET, PUT, PATCH, DELETE            |
| 201  | Created               | Successful POST (new resource)                |
| 400  | Bad Request           | Validation errors, invalid ObjectId           |
| 401  | Unauthorized          | Missing, invalid, or expired JWT token        |
| 403  | Forbidden             | User's role doesn't have access               |
| 404  | Not Found             | Resource or route doesn't exist               |
| 409  | Conflict              | Duplicate entry (e.g., email already exists)  |
| 429  | Too Many Requests     | Rate limit exceeded                           |
| 500  | Internal Server Error | Unexpected server errors                      |

### Error Examples

**Validation Error (400):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "Amount must be a positive number",
    "Type must be either income or expense"
  ]
}
```

**Unauthorized (401):**

```json
{
  "success": false,
  "message": "Not authorized, no token provided",
  "errors": []
}
```

**Forbidden (403):**

```json
{
  "success": false,
  "message": "Role 'viewer' is not allowed to access this resource",
  "errors": []
}
```

**Rate Limit Exceeded (429):**

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again after 15 minutes"
}
```

---

## Role-Based Access Control Matrix

| Endpoint                          | Viewer | Analyst | Admin |
|-----------------------------------|--------|---------|-------|
| `POST   /auth/register`          | Public | Public  | Public|
| `POST   /auth/login`             | Public | Public  | Public|
| `GET    /auth/me`                 | Yes    | Yes     | Yes   |
| `GET    /records`                 | Yes    | Yes     | Yes   |
| `GET    /records/:id`            | Yes    | Yes     | Yes   |
| `POST   /records`                | No     | No      | Yes   |
| `PUT    /records/:id`            | No     | No      | Yes   |
| `DELETE /records/:id`            | No     | No      | Yes   |
| `GET    /dashboard/summary`      | Yes    | Yes     | Yes   |
| `GET    /dashboard/recent`       | Yes    | Yes     | Yes   |
| `GET    /dashboard/category-totals`| No   | Yes     | Yes   |
| `GET    /dashboard/trends`       | No     | Yes     | Yes   |
| `GET    /users`                  | No     | No      | Yes   |
| `GET    /users/:id`             | No     | No      | Yes   |
| `PATCH  /users/:id/role`        | No     | No      | Yes   |
| `PATCH  /users/:id/status`      | No     | No      | Yes   |
