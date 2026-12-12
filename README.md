# DevOpsFlow — Cloud Deployment & Service Health Console

A full-stack MERN (**MongoDB Atlas, Express.js, React.js, Node.js**) cloud infrastructure and deployment management console built for registering, monitoring, and managing microservices across **AWS**, **GCP**, and **Azure**.

## Key Features
- **JWT Authentication & Workspace Isolation:** Secure user registration, login, and bearer-token route protection isolating each engineer's cloud workspace.
- **Multi-Cloud Service Registry:** Full CRUD lifecycle for cloud services across **AWS**, **GCP**, and **Azure** (`production`, `staging`, `development`).
- **Live Health & Latency Probing:** Automated background probe engine (60-second interval) plus on-demand HTTP health checks measuring endpoint availability and response latency (`ms`).
- **Deployment Rollout & Audit Logs:** One-click semantic version rollout bumps (`v1.0.0` -> `v1.0.1`) with real-time operational activity tracking.
- **Automated Integration Testing:** Jest + Supertest integration test suite validating API health, user authentication, and protected service CRUD workflows (`5/5 passing`).

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), BcryptJS
- **Database:** MongoDB Atlas
- **Testing & AI Workflow:** Jest, Supertest, Code0 VS Code Extension (`frigga.code0`)

## Application Architecture & Project Structure
```text
devopsflow/
├── client/                  # React + Vite + Tailwind CSS dashboard UI
│   ├── src/
│   │   ├── pages/           # Login & Cloud Infrastructure Dashboard views
│   │   └── App.jsx          # Client routing & authenticated layout
│   └── package.json
├── server/                  # Node.js + Express REST API
│   ├── config/              # MongoDB Atlas connection setup
│   ├── controllers/         # Auth & Service business logic
│   ├── middleware/          # JWT auth guard & centralized error handler
│   ├── models/              # Mongoose schemas (User, Service, DeploymentLog)
│   ├── routes/              # Modular Express API routes
│   ├── tests/               # Jest + Supertest integration test suite
│   ├── utils/               # HTTP latency & health probe engine
│   └── server.js            # Express app entry point & background scheduler
└── docs/                    # Verification screenshots (UI, Code0 workflow, tests)
