# Refo List

An Asana-like task management application built with Java Spring Boot and React TypeScript.

## Project Structure

```
refo-list/
├── backend/          # Spring Boot REST API (Java 21, Maven)
│   └── src/main/java/com/refolist/
│       ├── task/
│       │   ├── domain/           # Domain layer (entities, value objects, repository interfaces)
│       │   ├── application/      # Application layer (use cases, DTOs, mappers)
│       │   └── infrastructure/   # Infrastructure layer (JPA, controllers)
│       ├── project/
│       │   ├── domain/
│       │   ├── application/
│       │   └── infrastructure/
│       └── shared/               # Shared utilities, exceptions, config
├── frontend/         # React + TypeScript UI (Vite)
│   └── src/
│       ├── api/                  # API client and service modules
│       ├── components/           # React components
│       └── types/                # TypeScript type definitions
└── pom.xml           # Parent POM
```

## Architecture

- **Onion Architecture** — Domain at the core, infrastructure at the outer layer
- **Domain-Driven Design (DDD)** — Aggregates, Value Objects, Repository pattern
- **SOLID Principles** — Dependency inversion, interface segregation, etc.

## Getting Started

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 18+

### Backend

```bash
cd backend
mvn spring-boot:run
```

The API will be available at `http://localhost:8080`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The UI will be available at `http://localhost:5173`.

## API Endpoints

### Tasks

| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| GET    | /api/tasks            | List all tasks     |
| GET    | /api/tasks?projectId= | List by project    |
| GET    | /api/tasks/{id}       | Get task by ID     |
| POST   | /api/tasks            | Create a task      |
| PUT    | /api/tasks/{id}       | Update a task      |
| DELETE | /api/tasks/{id}       | Delete a task      |

### Projects

| Method | Endpoint            | Description         |
|--------|---------------------|---------------------|
| GET    | /api/projects       | List all projects   |
| GET    | /api/projects/{id}  | Get project by ID   |
| POST   | /api/projects       | Create a project    |
| DELETE | /api/projects/{id}  | Delete a project    |

## Development

- H2 in-memory database is used for development (console at `/h2-console`)
- PostgreSQL support is included for production
- CORS is configured to allow the frontend dev server

