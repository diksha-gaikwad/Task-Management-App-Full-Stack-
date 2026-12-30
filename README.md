# Task Management App (Full Stack)

A full-stack task manager built with Java 21, Spring Boot, Spring Security, JWT, Spring Data JPA, MySQL, React, and Vite.

## Features
- Register and login with JWT authentication
- Create, view, update, and delete personal tasks
- Assign tasks to registered users by email
- Task status: TODO, IN_PROGRESS, DONE
- Task priority: LOW, MEDIUM, HIGH
- Filter tasks by status
- Responsive dashboard

## Requirements
- Java 21+
- Maven 3.9+
- Node.js 20+
- MySQL 8+

## 1. Database
Create a MySQL database:
```sql
CREATE DATABASE task_manager;
```

## 2. Backend configuration
Edit `backend/src/main/resources/application.properties` and set your MySQL username/password.
Default values are `root` / `password`. The application creates tables automatically.

## 3. Run backend
```bash
cd backend
mvn spring-boot:run
```
Backend: http://localhost:8080

## 4. Run frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

## API overview
- `POST /api/auth/register` – register
- `POST /api/auth/login` – login
- `GET /api/tasks` – list tasks visible to the logged-in user
- `POST /api/tasks` – create task
- `PUT /api/tasks/{id}` – update task
- `DELETE /api/tasks/{id}` – delete task
- `GET /api/users` – list users for assignment

All `/api/tasks` and `/api/users` endpoints require `Authorization: Bearer <JWT>`.

## Notes
- Change `app.jwt.secret` to a long random secret before deployment.
- This is a learning/portfolio starter, not a production-hardened deployment.
- The logged-in user can see tasks they created or tasks assigned to them.
