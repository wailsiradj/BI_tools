🔒 STRICT DEVELOPMENT RULES

Before starting development, follow these mandatory rules:

All projects must be created using OFFICIAL CLI commands.

Do NOT manually create folder structures unless unavoidable.

Use only stable, officially supported tools.

Provide exact terminal commands.
use official images for docker
Use latest LTS versions.
All backend services must include:

pyproject.toml (PEP 621 standard)

Alembic migrations

.env config via python-dotenv

Logging configuration

Proper dependency injection pattern
No deprecated libraries.
FORBIDDEN

No manually invented scaffolding frameworks

No custom fake CLI tools


No deprecated libraries

No Kubernetes

No unnecessary complexity


Follow industry best practices.
BI-Platform-Master-Prompt.md
```

---

# 📊 Enterprise Self-Hosted BI Platform

## Microservices Architecture – Full Development Prompt

### Local Deployment (Docker Compose) – No Kubernetes

---

# 1️⃣ PROJECT OVERVIEW

Build a **Professional Enterprise-Grade Self-Hosted Business Intelligence Platform** using a microservices architecture.

The platform must:

* Run fully on a local machine
* Use Docker Compose (no Kubernetes)
* Support multiple companies (multi-tenant)
* Support multiple workspaces per company (departments)
* Provide drag-and-drop data cleaning (non-technical users)
* Connect to multiple SQL and NoSQL databases
* Store and manage files
* Provide dashboards and visual analytics
* Use ReactJS (TypeScript) for frontend
* Use FastAPI (Python) for backend services
* Use PostgreSQL as global metadata database
* Use MinIO for file storage
* Use Redis for caching and background jobs

---

# 2️⃣ GLOBAL ARCHITECTURE

## Architecture Style

* Microservices
* REST APIs
* Event-driven processing for heavy tasks
* API Gateway
* JWT Authentication
* Multi-tenant isolation using tenant_id
* Dockerized services

---

# 3️⃣ MICROSERVICES STRUCTURE

### 1. API Gateway

Responsibilities:

* Route traffic
* Validate JWT
* Rate limiting
* Central logging
* Reverse proxy to services

---

### 2. Auth & Tenant Service

Handles:

* Companies
* Workspaces
* Users
* Roles
* Permissions
* JWT generation

Database: PostgreSQL

---

### 3. File Manager Service

Handles:

* Upload files (CSV, Excel, JSON, XML, Parquet)
* File versioning
* Store in MinIO
* Metadata storage
* File preview

---

### 4. Data Connection Service

Supports:

* MySQL
* PostgreSQL
* SQL Server
* MongoDB
* Cassandra

Features:

* Encrypted credentials
* Schema discovery
* Table preview
* Scheduled sync

---

### 5. Data Cleaning Service

Core BI engine.

Features:

* Drag-and-drop transformation pipeline
* Node-based UI
* JSON pipeline storage
* Async execution (Celery + Redis)
* Step preview
* Logs and errors

Uses:

* Polars (preferred) or Pandas

---

### 6. Visualization Service

Features:

* Chart builder
* Dashboard builder
* Widget system
* Export PDF/PNG
* Auto-refresh datasets

Frontend libraries:

* Apache ECharts or D3.js

---

### 7. Metadata Service

Tracks:

* Dataset lineage
* Pipeline versions
* Job history
* Ownership
* Schema versions

---

# 4️⃣ DATABASE DESIGN STRATEGY

## PostgreSQL (Global Metadata)

Tables:

* companies
* workspaces
* users
* roles
* permissions
* datasets
* pipelines
* dashboards
* jobs
* data_connections

All tables must include:

* tenant_id
* workspace_id (when relevant)

---

## MinIO

Stores:

* Raw files
* Cleaned datasets
* Exported reports

---

## Redis

Used for:

* Background jobs
* Caching previews
* Temporary dataset storage

---

# 5️⃣ MULTI-TENANCY MODEL

Isolation Strategy:

* Shared DB
* tenant_id column
* workspace_id column

Roles:

* Super Admin
* Company Admin
* Workspace Admin
* Analyst
* Viewer

JWT Payload:

```
{
  user_id,
  company_id,
  workspace_id,
  role
}
```

---

# 6️⃣ DRAG-AND-DROP DATA CLEANING ENGINE

## Frontend

Use:

* React Flow
* TypeScript
* TailwindCSS

Each node represents:

* Remove Nulls
* Replace Values
* Rename Column
* Filter Rows
* Group By
* Join
* Pivot
* Split Column
* Type Cast
* Custom Formula

Pipeline stored as JSON:

```json
[
  { "type": "remove_nulls", "column": "age" },
  { "type": "rename_column", "old": "fname", "new": "first_name" }
]
```

---

## Backend Execution Flow

1. Receive pipeline JSON
2. Load dataset from MinIO
3. Convert JSON steps to Polars operations
4. Execute asynchronously
5. Store cleaned dataset
6. Return preview

---

# 7️⃣ FRONTEND ARCHITECTURE

## Tech Stack

* ReactJS
* TypeScript
* Zustand or Redux Toolkit
* TailwindCSS
* React Flow
* Apache ECharts

## Application Modules

* Authentication
* Workspace Selector
* File Manager
* Data Connections
* Data Cleaning Pipeline
* Dataset Explorer
* Dashboard Builder
* Admin Panel

## UI Requirements

* Professional design
* Sidebar navigation
* Top navigation bar
* Workspace switcher
* Dark/Light mode
* Responsive layout

---

# 8️⃣ DOCKER STRUCTURE

docker-compose services:

* api-gateway
* auth-service
* file-service
* data-connection-service
* cleaning-service
* visualization-service
* metadata-service
* postgres
* redis
* minio
* frontend

All services must:

* Use internal Docker network
* Use environment variables
* Mount volumes for persistence

---

# 9️⃣ DEVELOPMENT PHASES (PRIORITY ORDER)

---

# 🔵 PHASE 1 — FOUNDATION & SECURITY

## Objectives

* Core architecture
* Authentication
* Multi-tenancy
* RBAC

## Tasks

1. Setup Docker Compose
2. Setup PostgreSQL
3. Build Auth Service
4. Implement JWT
5. Create companies/workspaces tables
6. Implement role-based permissions
7. API Gateway routing

## Workflow

User → Login → JWT → Select Workspace → Access scoped resources

Deliverables:

* Working auth system
* Workspace isolation
* Permission checks

---

# 🔵 PHASE 2 — FILE MANAGEMENT

## Objectives

* File upload
* Storage
* Preview

## Tasks

1. Setup MinIO
2. Build file upload API
3. Parse CSV/Excel
4. Store metadata
5. Build frontend file manager

## Workflow

Upload → Store in MinIO → Extract schema → Save metadata → Preview data

Deliverables:

* Upload UI
* File listing
* Data preview

---

# 🔵 PHASE 3 — DATABASE CONNECTIONS

## Objectives

* Connect to external databases

## Tasks

1. Build connector abstraction layer
2. Implement MySQL connector
3. Implement PostgreSQL connector
4. Add MongoDB connector
5. Encrypt credentials
6. Table preview endpoint

## Workflow

Create Connection → Test → Discover Schema → Import Table → Store as dataset

Deliverables:

* Connection manager UI
* Secure storage
* Schema preview

---

# 🔵 PHASE 4 — DATA CLEANING ENGINE

## Objectives

* Visual pipeline builder
* Async processing

## Tasks

1. Integrate React Flow
2. Create transformation nodes
3. Build pipeline storage API
4. Implement Polars engine
5. Async job processing with Celery
6. Dataset preview after each node

## Workflow

Dataset → Build pipeline → Save JSON → Execute → Store cleaned dataset → Preview

Deliverables:

* Drag-and-drop UI
* Transformation execution engine
* Logs and error handling

---

# 🔵 PHASE 5 — VISUALIZATION & DASHBOARDS

## Objectives

* Chart builder
* Dashboard builder

## Tasks

1. Integrate Apache ECharts
2. Create chart configuration panel
3. Build dashboard grid system
4. Save dashboard metadata
5. Export as PDF

## Workflow

Select Dataset → Choose Chart → Configure → Add to Dashboard → Save

Deliverables:

* Dashboard builder
* Multiple chart types
* Workspace-specific dashboards

---

# 🔵 PHASE 6 — SECURITY & OPTIMIZATION

## Objectives

* Production-level polish

## Tasks

1. Encrypt credentials (AES)
2. Add audit logs
3. Implement caching
4. Improve performance with Polars
5. Add dataset lineage tracking

Deliverables:

* Secure storage
* Performance optimization
* Monitoring logs

---

# 🔟 FINAL REQUIREMENTS

The generated project must include:

* Full folder structure
* Docker Compose file
* Database schema
* API documentation
* Environment variable template
* Example seeded data
* Example full flow:

  * Upload CSV
  * Clean with pipeline
  * Create dashboard

---

# 🎯 DESIGN REQUIREMENTS

The system must be:

* Modular
* Clean code
* Enterprise-ready
* Scalable
* Maintainable
* Professionally designed UI
* Beginner-friendly for non-technical users

---

# 🚀 END GOAL

Deliver a fully functional local enterprise BI platform that allows:

Company → Workspace → Upload/Connect Data → Clean via Drag & Drop → Visualize → Share Dashboard

---

