# DevOpsFlow — Cloud Deployment & Service Health Console

A full-stack MERN (**MongoDB Atlas, Express.js, React.js, Node.js**) cloud infrastructure and deployment management console built for monitoring microservices across **AWS**, **GCP**, and **Azure**.

## Key Features
- **JWT Authentication & Workspace Isolation:** Secure registration, login, and role-protected service management.
- **Multi-Cloud Service Registry:** Full CRUD lifecycle for cloud services across AWS, GCP, and Azure (`production`, `staging`, `development`).
- **Live Health & Latency Probing:** Automated background probe engine (60s interval) + on-demand HTTP health checks measuring status and latency (`ms`).
- **Deployment Rollout & Audit Logs:** One-click semantic version rollout bumps (`v1.0.0` -> `v1.0.1`) and real-time operational activity tracking.
- **Automated Integration Testing:** Jest + Supertest test suite validating health, authentication, and protected service CRUD endpoints (`5/5 passing`).

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), BcryptJS
- **Database:** MongoDB Atlas
- **Testing & AI Workflow:** Jest, Supertest, Code-Zero VS Code Extension

## Architecture & Project Structure
```text
devopsflow/
├── client/          # React + Vite + Tailwind CSS dashboard UI
├── server/          # Express REST API, JWT auth, health probe engine, Jest tests
└── docs/            # Verification screenshots (live UI, Code-Zero workflow, tests)
