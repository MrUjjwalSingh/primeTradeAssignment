# TaskFlow — Primetrade.ai Intern Assignment

A scalable REST API with JWT authentication, role-based access control, and a React frontend.

---

## 📁 Project Structure

```
PrimeTrade.ai/
├── backend/         # Node.js + Express REST API
│   ├── src/
│   │   ├── config/          # DB + Swagger configuration
│   │   ├── controllers/     # Business logic for each resource
│   │   ├── middleware/      # Auth, validation, error handler
│   │   ├── models/          # Mongoose schemas (User, Task)
│   │   ├── routes/v1/       # Versioned API routes with Swagger JSDoc
│   │   └── validators/      # express-validator input chains
│   ├── server.js
│   └── .env.example
│
└── frontend/        # React (Vite) SPA
    └── src/
        ├── api/             # Axios instance with interceptors
        ├── context/         # AuthContext (JWT + user state)
        ├── components/      # Navbar, PrivateRoute, TaskCard, Toast
        └── pages/           # Login, Register, Dashboard, AdminPanel
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js ≥ 18
- MongoDB running locally (or a MongoDB Atlas URI)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # Edit MONGO_URI and JWT_SECRET
npm run dev
```

Backend runs at: `http://localhost:5000`  
Swagger docs at: `http://localhost:5000/api-docs`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## 🔐 API Versioning

All endpoints are prefixed with `/api/v1/`. Adding v2 requires no changes to existing routes — just create a new `routes/v2/` folder and register it in `app.js`.

---

## 📡 API Endpoints

### Auth — `/api/v1/auth`

| Method | Endpoint      | Auth Required | Description           |
|--------|---------------|---------------|-----------------------|
| POST   | `/register`   | ❌            | Create user account   |
| POST   | `/login`      | ❌            | Login, returns JWT    |
| GET    | `/me`         | ✅ User       | Get current user info |

### Tasks — `/api/v1/tasks`

| Method | Endpoint  | Auth Required | Description                   |
|--------|-----------|---------------|-------------------------------|
| GET    | `/`       | ✅ User       | List user's tasks (paginated) |
| POST   | `/`       | ✅ User       | Create a task                 |
| GET    | `/:id`    | ✅ User       | Get single task               |
| PUT    | `/:id`    | ✅ User       | Update task (owner only)      |
| DELETE | `/:id`    | ✅ User       | Delete task (owner only)      |

### Admin — `/api/v1/admin`

| Method | Endpoint        | Auth Required | Description                   |
|--------|-----------------|---------------|-------------------------------|
| GET    | `/users`        | ✅ Admin      | List all users                |
| DELETE | `/users/:id`    | ✅ Admin      | Delete user + their tasks     |
| GET    | `/tasks`        | ✅ Admin      | List all tasks with owners    |

---

## 🔑 Authentication

1. Register or log in to receive a JWT.
2. Pass the token as `Authorization: Bearer <token>` header.
3. Tokens expire after 7 days.

To create an **admin** user, register normally then update the `role` field in MongoDB:

```js
db.users.updateOne({ email: "admin@test.com" }, { $set: { role: "admin" } })
```

---

## 🛡️ Security Practices

- Passwords hashed with **bcryptjs** (12 salt rounds)
- Input sanitized with **express-validator** (`.escape()` on text fields)
- HTTP headers hardened with **Helmet.js**
- CORS restricted to frontend origin
- JSON body size capped at 10kb
- Ownership check on every task mutation

---

## 📖 API Documentation

Swagger UI is auto-generated from JSDoc annotations in route files.

> `http://localhost:5000/api-docs`

Click **Authorize** → paste your JWT → try any endpoint interactively.

---

## 🧪 Testing the API (Quick)

```bash
# Register
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@mail.com","password":"pass123"}'

# Login (save the token)
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@mail.com","password":"pass123"}'

# Create task (replace TOKEN)
curl -X POST http://localhost:5000/api/v1/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My first task","priority":"high"}'
```

---

## 🏗️ Scalability

See [SCALABILITY.md](./SCALABILITY.md) for notes on horizontal scaling, caching, and microservices.
# primeTradeAssignment
