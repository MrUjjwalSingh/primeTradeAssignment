# Scalability Notes — TaskFlow API

## Current Architecture

The current implementation is a monolithic Express application backed by MongoDB. It's designed with clear separation of concerns (config / models / controllers / routes / validators / middleware) so that it can be broken apart into microservices or scaled horizontally with minimal changes.

---

## Horizontal Scaling

Since this API is **stateless** (JWTs, not server-side sessions), multiple instances can run behind a load balancer without sticky sessions.

```
[Client]
    │
[Load Balancer (nginx / AWS ALB)]
    │          │          │
[API Node 1] [API Node 2] [API Node 3]
    │
[MongoDB Replica Set]
```

Steps to scale horizontally:
1. Containerize with Docker (`Dockerfile` + `docker-compose.yml`)
2. Run `N` replicas behind nginx or a managed load balancer
3. Use a shared MongoDB replica set or MongoDB Atlas

---

## Caching (Redis)

High-frequency read endpoints like `GET /api/v1/admin/users` and `GET /api/v1/tasks` can be cached in Redis:

```js
// Pseudo-code for route-level cache middleware
const cache = (ttl) => async (req, res, next) => {
  const key = `cache:${req.user.id}:${req.path}`;
  const cached = await redis.get(key);
  if (cached) return res.json(JSON.parse(cached));

  res.sendResponse = res.json.bind(res);
  res.json = (data) => {
    redis.setex(key, ttl, JSON.stringify(data));
    res.sendResponse(data);
  };
  next();
};
```

Cache invalidation should happen on any write to the affected resource.

---

## Microservices Path

If the app grows, the logical split is:

| Service | Responsibility |
|---|---|
| **auth-service** | Registration, login, JWT issuance/validation |
| **task-service** | CRUD for tasks, ownership checks |
| **admin-service** | User/task management, audit logs |
| **notification-service** | Email/push on task status changes (future) |

Services communicate via an internal HTTP gateway or a message broker (RabbitMQ / Kafka) for async events.

---

## Database Indexing

Indexes already defined in the schema:

```js
// Task model
taskSchema.index({ owner: 1, createdAt: -1 }); // fast per-user queries
// User model
userSchema — unique index on email (via Mongoose `unique: true`)
```

For larger datasets, consider:
- Text index on `task.title` for search: `taskSchema.index({ title: "text" })`
- TTL index if tasks should auto-expire

---

## Logging

Replace `console.error` calls with a structured logger (e.g. **Winston** or **Pino**):

```bash
npm install pino pino-pretty
```

Pipe logs to a centralized system (Datadog, Grafana Loki, ELK stack) in production.

---

## Docker Deployment (Quick Start)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: "3.9"
services:
  api:
    build: ./backend
    ports: ["5000:5000"]
    env_file: ./backend/.env
    depends_on: [mongo]
  mongo:
    image: mongo:7
    volumes: ["mongo_data:/data/db"]
volumes:
  mongo_data:
```

---

## Rate Limiting

Add `express-rate-limit` to prevent brute-force attacks on auth endpoints:

```bash
npm install express-rate-limit
```

```js
const rateLimit = require("express-rate-limit");
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 10,
  message: "Too many login attempts, please try again later",
});
app.use("/api/v1/auth/login", loginLimiter);
```
