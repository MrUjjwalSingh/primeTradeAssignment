# primeTradeAssignment

REST API with JWT auth, role-based access (user/admin), and a React frontend.

**Stack:** Node.js + Express + MongoDB + React (Vite)

---

## Setup

### Requirements
- Node.js ≥ 18
- MongoDB running locally

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Runs on `http://localhost:5000`  
Swagger docs: `http://localhost:5000/api-docs`

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

### Seed Admin User
```bash
cd backend
npm run seed
```

---

## Test Accounts

| Role  | Email                    | Password  |
|-------|--------------------------|-----------|
| Admin | admin@primetrade.com     | admin123  |
| User  | (register via UI)        |           |

Admin can view all users/tasks and delete users.  
Users can only manage their own tasks.

---

## API Endpoints

| Method | Endpoint                  | Access |
|--------|---------------------------|--------|
| POST   | /api/v1/auth/register     | Public |
| POST   | /api/v1/auth/login        | Public |
| GET    | /api/v1/auth/me           | Auth   |
| GET    | /api/v1/tasks             | Auth   |
| POST   | /api/v1/tasks             | Auth   |
| PUT    | /api/v1/tasks/:id         | Auth   |
| DELETE | /api/v1/tasks/:id         | Auth   |
| GET    | /api/v1/admin/users       | Admin  |
| DELETE | /api/v1/admin/users/:id   | Admin  |
| GET    | /api/v1/admin/tasks       | Admin  |

---

## Scalability Notes

See [SCALABILITY.md](./SCALABILITY.md)
