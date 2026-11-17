# Assignaura API


<img width="445" height="142" alt="image" src="https://github.com/user-attachments/assets/2cd830f2-4d1b-4e30-961b-ca14ea743e00" />


### Backend infrastructure for Assignaura — The Academic Operating System for Schools.

The Assignaura API is the backend application powering Assignaura, a multi-tenant academic operations platform designed for schools.

It provides the core business logic, authentication, authorization, academic workflows and data management required by the Assignaura web and mobile applications.

## Overview

Assignaura aims to connect everyday academic operations within schools through a unified platform.

The backend is responsible for managing:

- School and user administration.
- Authentication and authorization.
- Academic years, terms and classrooms.
- Student enrollments and teaching assignments.
- Assignment creation, submissions and evaluations.
- Online and physical examinations.
- Attendance management.
- Academic records and report cards.
- Classroom resources and communication.
- AI-assisted academic capabilities (planned).

The API is designed to serve multiple client applications through a shared backend.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | HTTP framework |
| TypeScript | Application language |
| PostgreSQL | Relational database |
| Prisma | ORM and database access |
| LLM APIs | Future AI integration |

## Architecture

The backend follows a **Modular Monolith** architecture.

Business domains are organized into independent modules within a single deployable application.

### Architectural Principles

- Separation of concerns.
- Domain-based modularization.
- Dependency injection.
- Repository and service patterns where appropriate.
- Role-based access control.
- Multi-tenant data isolation.
- Centralized error handling.
- Input validation and data integrity.
- Maintainable and testable application logic.

## Project Structure

```text
src/
├── modules/
│   ├── auth/
│   ├── schools/
│   ├── users/
│   ├── academics/
│   ├── classrooms/
│   ├── assignments/
│   ├── examinations/
│   ├── attendance/
│   ├── report-cards/
│   ├── notifications/
│   └── ai/
│
├── shared/
│   ├── middleware/
│   ├── errors/
│   ├── database/
│   └── utils/
│
├── config/
└── src/
    ├── app.ts
    └── server.ts
```

*The structure represents the intended organization and may evolve during development.*

## Multi-Tenancy

Assignaura is designed as a multi-tenant application where multiple schools share the same application infrastructure.

The backend enforces logical school-level data isolation.

Key considerations include:

- School-scoped data access.
- Role-based permissions.
- Tenant-aware business operations.
- Secure authentication and authorization.
- Protection against cross-school data access.

## API Modules

| Module | Responsibility |
|---|---|
| Auth | Authentication and session management |
| Schools | School configuration and administration |
| Users | User and role management |
| Academics | Academic years, terms and subjects |
| Classrooms | Classroom and enrollment management |
| Assignments | Assignment creation, submissions and evaluation |
| Examinations | Online and physical examination workflows |
| Attendance | Student attendance |
| Report Cards | Academic results and grading |
| Notifications | Academic notifications and communication |
| AI | AI-assisted academic capabilities (planned) |

## Getting Started

### Prerequisites

- Node.js
- PostgreSQL
- npm
- Git

### Installation

```bash
git clone <repository-url>

cd assignaura-api

npm install
```

### Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/assignaura"
```

Add other required variables as the application develops.

Never commit your actual `.env` file or secrets to version control.

### Database Setup

Generate the Prisma client:

```bash
npx prisma generate
```

Apply migrations:

```bash
npx prisma migrate dev
```

### Running the Application

Use the development script configured in `package.json`.

For example:

```bash
npm run dev
```

## Development Roadmap

- [ ] Finalize backend architecture.
- [ ] Implement authentication and authorization.
- [ ] Establish multi-tenant data isolation.
- [ ] Implement school and user management.
- [ ] Develop academic management modules.
- [ ] Implement assignment workflows.
- [ ] Develop examination management.
- [ ] Implement attendance and report cards.
- [ ] Introduce AI-assisted academic features.
- [ ] Add comprehensive testing.
- [ ] Prepare for initial school deployment.

## Project Status

**Currently under active development.**

The API is being developed incrementally, with an initial focus on core backend infrastructure, academic workflows, data integrity and secure multi-tenant operations.

## Vision

To provide a reliable backend foundation for an academic platform that connects schools, teachers and students through well-structured digital workflows.

---

*Part of the Assignaura project.*
