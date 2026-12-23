# Explainable and Adaptive Cost-Aware Multi-Model Router

An intelligent, cost-aware multi-LLM routing platform designed to select suitable language models based on configured pricing, request constraints, and execution requirements.

The platform integrates multiple LLM providers through a centralized routing architecture and provides cost estimation, budget-aware model selection, provider fallback, authentication, routing history, and analytics.

---

## 1. Project Overview

The **Explainable and Adaptive Cost-Aware Multi-Model Router** is a full-stack AI infrastructure project that provides a centralized interface for interacting with multiple Large Language Model (LLM) providers.

Instead of directly depending on a single LLM provider, the system allows users to submit requests through a unified API. The backend evaluates configured model options, considers budget constraints, selects an eligible model, executes the request, and returns the result with routing and cost information.

The platform is designed to evolve from a cost-aware routing system into an intelligent adaptive routing platform with model evaluation, agentic orchestration, and Model Context Protocol (MCP) integration.

### Primary Objectives

- Integrate multiple LLM providers through a unified interface.
- Reduce unnecessary inference costs.
- Support budget-aware model selection.
- Provide provider fallback capabilities.
- Estimate token consumption and inference costs.
- Explain routing decisions.
- Store request execution history.
- Monitor provider and model performance.
- Support authenticated users.
- Build a foundation for future adaptive and agentic routing.

---

## 2. Current Development Status

| Component | Current Status |
|---|---|
| FastAPI backend | Completed |
| Multi-provider integration | Completed |
| Gemini integration | Completed |
| OpenRouter integration | Completed |
| Model catalogue | Implemented |
| Cost estimation | Implemented |
| USD to INR conversion | Implemented |
| Budget-aware routing | Implemented |
| Provider fallback | Implemented |
| Routing explanation | Implemented |
| Supabase PostgreSQL | Integrated |
| Routing request logging | Implemented |
| Failed request logging | Implemented |
| Analytics API | Implemented |
| Routing history API | Implemented |
| Supabase authentication | Integrated |
| Google OAuth | Integrated |
| Next.js frontend | Integrated |
| Routing dashboard | Integrated |
| Adaptive historical scoring | Planned enhancement |
| Automated model benchmarking | Planned enhancement |
| Multi-agent orchestration | Planned enhancement |
| MCP tool integration | Planned enhancement |
| Production deployment | Planned enhancement |

**Current stage:** Working multi-provider routing foundation with cost-aware selection, fallback, authentication, database persistence, analytics, and frontend integration.

---

## 3. Key Features

### 3.1 Multi-Provider LLM Integration

The platform currently integrates:

- Google Gemini
- OpenRouter

The provider architecture is designed to support additional LLM providers without requiring a complete redesign of the routing API.

### 3.2 Centralized Model Catalogue

The model catalogue maintains configuration information for supported models.

It includes:

- Model identifiers
- Provider information
- Input token pricing
- Output token pricing
- Model availability configuration

### 3.3 Cost Estimation Engine

The application estimates inference costs using input and output token consumption.

Cost estimation formula:

```text
Input Cost =
(Input Tokens / 1,000,000) × Input Price

Output Cost =
(Output Tokens / 1,000,000) × Output Price

Total Estimated Cost =
Input Cost + Output Cost
```

The estimated cost is available in:

- USD
- INR

The INR conversion uses a configurable application conversion rate.

### 3.4 Budget-Aware Model Selection

Users can specify a maximum cost for a routing request.

The routing engine evaluates eligible configured models against the budget constraint.

Expected behaviour:

1. Receive the user request and budget.
2. Read configured model pricing.
3. Estimate eligible model costs.
4. Exclude models that exceed the budget.
5. Select an eligible model.
6. Return a budget-related failure when no configured model satisfies the constraint.

### 3.5 Provider Fallback

The platform includes fallback orchestration using LangChain.

If the primary provider fails, the system can attempt execution through an alternative configured provider.

Fallback helps improve request reliability when a provider encounters an execution failure.

### 3.6 Explainable Routing

The routing response provides information about the selected execution path.

It includes:

- Request ID
- Selected provider
- Selected model
- Input tokens
- Output tokens
- Total tokens
- Estimated cost in USD
- Estimated cost in INR
- Execution latency
- Routing explanation

### 3.7 Supabase Database Integration

Supabase PostgreSQL stores routing execution records.

The `routing_logs` table maintains:

- Record ID
- Request ID
- Selected provider
- Selected model
- Input token count
- Output token count
- Total token count
- Estimated USD cost
- Estimated INR cost
- Latency
- Request status
- Error message
- Creation timestamp

Both successful and failed routing requests are logged.

### 3.8 Authentication and Authorization

The platform integrates Supabase Auth.

Current authentication capabilities:

- Supabase authentication
- Google OAuth login
- Frontend session management
- Bearer access-token handling
- Backend access-token validation
- Protected routing and analytics endpoints

### 3.9 Analytics and Monitoring

The analytics API provides aggregated routing information.

Current analytics include:

- Total requests
- Successful requests
- Failed requests
- Failure rate
- Total token consumption
- Total estimated cost in USD
- Total estimated cost in INR
- Average execution latency
- Provider-level analytics
- Model-level analytics

### 3.10 Routing History

The routing history endpoint supports:

- Pagination
- Limit and offset
- Provider filtering
- Request-status filtering
- Date-based filtering

This enables users to inspect previous routing executions and analyze application usage.

---

## 4. Technology Stack

### Backend

| Technology | Purpose |
|---|---|
| Python 3.11 | Backend programming language |
| FastAPI | REST API framework |
| Uvicorn | ASGI server |
| LangChain | LLM integration and fallback orchestration |
| Google Gemini | LLM provider |
| OpenRouter | Multi-model API provider |
| Pydantic | Request validation and schemas |
| SQLAlchemy | Database interaction |
| AsyncPG | Asynchronous PostgreSQL driver |
| Supabase PostgreSQL | Database |
| Supabase Auth | Authentication |
| Pytest | Automated testing |

### Frontend

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | UI development |
| TypeScript | Type-safe frontend development |
| Supabase Client | Authentication and session integration |
| CSS / project styling | User interface styling |

### Development Tools

- Git
- GitHub
- Visual Studio Code
- Postman
- Swagger UI
- PowerShell

---

## 5. System Architecture

### Architecture Pattern

The project follows a **Monorepo + Client-Server Architecture with a Modular Monolith Backend**.

It is not currently a microservices architecture.

The frontend and backend are separate applications within one repository. The backend is organized into independent logical modules that operate within a single FastAPI application.

### High-Level Architecture

```text
                    USER
                     |
                     v
          +----------------------+
          |   Next.js Frontend   |
          |                      |
          | Login / OAuth        |
          | Dashboard            |
          | Routing Interface    |
          | Analytics            |
          | Routing History      |
          +----------------------+
                     |
                     | HTTP / REST API
                     | Bearer Token
                     v
          +----------------------+
          |    FastAPI Backend   |
          |                      |
          | Authentication       |
          | API Layer            |
          | Routing Engine       |
          | Model Catalogue      |
          | Pricing Engine       |
          | Fallback Logic       |
          | Analytics            |
          +----------------------+
                     |
          +----------+-----------+
          |                      |
          v                      v
 +------------------+   +------------------+
 |  Google Gemini   |   |    OpenRouter    |
 |                  |   |                  |
 | LLM Inference    |   | LLM Inference    |
 +------------------+   +------------------+
          |
          v
 +---------------------------+
 |     Supabase Platform     |
 |                           |
 | PostgreSQL Database       |
 | Authentication            |
 | Routing Logs              |
 +---------------------------+
```

### Why Modular Monolith?

A modular monolith is suitable for the current development stage because:

- The application is still evolving.
- Routing and provider execution share application-level logic.
- Development and debugging are simpler.
- Deployment is less complex than managing several independent services.
- Modules can be developed and tested separately.

Microservices can be considered later if independent scaling, deployment isolation, or workload requirements justify the added complexity.

---

## 6. Project Folder Structure

### Root Directory

```text
cloud_multi_model_router/
│
├── backend/
│
├── frontend/
│
├── docs/
│
└── README.md
```

### Backend Structure

```text
backend/
│
├── app/
│   │
│   ├── adaptive/
│   │
│   ├── agents/
│   │
│   ├── analytics/
│   │
│   ├── api/
│   │   └── router/
│   │       ├── health.py
│   │       ├── models.py
│   │       ├── router.py
│   │       └── analytics.py
│   │
│   ├── auth/
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   ├── exceptions.py
│   │   └── logging.py
│   │
│   ├── database/
│   │   ├── connection.py
│   │   ├── models.py
│   │   └── repositories/
│   │
│   ├── evaluation/
│   │
│   ├── mcp/
│   │
│   ├── orchestration/
│   │
│   ├── providers/
│   │
│   ├── schemas/
│   │
│   ├── utils/
│   │
│   └── main.py
│
├── scripts/
│
├── tests/
│
├── .env
├── .gitignore
├── pytest.ini
├── requirements.txt
└── server.py
```

### Frontend Structure

```text
frontend/
│
├── app/
│
├── components/
│
├── hooks/
│
├── lib/
│
├── public/
│
├── services/
│
├── types/
│
├── .env.local
├── .env.local.example
├── next.config.ts
├── eslint.config.mjs
└── package.json
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| `adaptive/` | Adaptive routing logic and future scoring capabilities |
| `agents/` | Agent-based orchestration capabilities |
| `analytics/` | Routing analytics and usage analysis |
| `api/` | REST API endpoints |
| `auth/` | Authentication-related functionality |
| `core/` | Configuration, security and common application logic |
| `database/` | Database connection, models and repositories |
| `evaluation/` | Model and response evaluation |
| `mcp/` | Model Context Protocol integration |
| `orchestration/` | Provider execution and fallback coordination |
| `providers/` | LLM provider integrations |
| `schemas/` | Request and response validation |
| `utils/` | Shared utility functions |

**Implementation note:** The folder structure represents the current module organization. A directory's existence does not automatically mean all its planned functionality is implemented or connected to the live routing workflow.

---

## 7. Supported Models

The current configured model catalogue includes:

| Provider | Model |
|---|---|
| Google Gemini | `gemini-3.5-flash-lite` |
| OpenRouter | `openai/gpt-4o-mini` |

### Configured Pricing Snapshot

| Provider | Model | Input / 1M Tokens | Output / 1M Tokens |
|---|---|---:|---:|
| Gemini | `gemini-3.5-flash-lite` | $0.30 | $2.50 |
| OpenRouter | `openai/gpt-4o-mini` | $0.15 | $0.60 |

These are application-configured pricing values, not guaranteed live provider prices. Verify the provider pricing before production use.

---

## 8. Environment Configuration

Sensitive configuration is maintained in environment variables.

### Backend Environment Variables

Create the backend `.env` file inside the `backend/` directory.

```env
GEMINI_API_KEY=your_gemini_api_key

OPENROUTER_API_KEY=your_openrouter_api_key

DATABASE_URL=your_supabase_postgresql_connection_string

SUPABASE_URL=https://your-project-ref.supabase.co

SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

API_ACCESS_KEY=your_application_access_key
```

### Backend Variable Description

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API credential |
| `OPENROUTER_API_KEY` | OpenRouter API credential |
| `DATABASE_URL` | Supabase PostgreSQL connection string |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase publishable API key |
| `API_ACCESS_KEY` | Application access-key configuration |

### Frontend Environment Variables

Create `.env.local` inside the `frontend/` directory.

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1

NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co

NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

### Security Guidelines

- Never commit `.env` or `.env.local`.
- Never expose provider secret keys in frontend code.
- Never expose database credentials in client-side code.
- Use environment variables for sensitive configuration.
- Rotate credentials if they have been accidentally exposed.
- Do not use production credentials in public examples.
- Keep frontend publishable keys separate from backend secrets.

---

## 9. Supabase Authentication Setup

The project uses Supabase Auth for user authentication.

### Authentication Flow

```text
User
 |
 v
Next.js Login Page
 |
 v
Supabase Authentication
 |
 v
Google OAuth
 |
 v
Authentication Callback
 |
 v
Frontend Session
 |
 v
Supabase Access Token
 |
 v
FastAPI Protected Endpoint
 |
 v
Backend Token Validation
 |
 v
Authorized API Response
```

### Google OAuth Configuration

1. Create or configure a Google OAuth application in Google Cloud Console.
2. Configure the Google OAuth client ID and client secret in Supabase.
3. Add the Supabase callback URL to the authorized redirect URIs in Google Cloud.

```text
https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
```

4. Configure the frontend callback URL in Supabase redirect URL settings.

```text
http://localhost:3000/auth/callback
```

5. Configure the required Supabase environment variables.
6. Test login and session handling from the frontend.

### Backend Authentication

Protected backend endpoints accept a Supabase Bearer access token.

The backend validates the token using Supabase Auth before allowing access to protected resources.

---

## 10. API Documentation

### Backend Base URL

```text
http://127.0.0.1:8000
```

### API Prefix

```text
/api/v1
```

### Swagger Documentation

```text
http://127.0.0.1:8000/docs
```

### Current API Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/v1/health` | Backend health check | Public |
| GET | `/api/v1/models` | Retrieve configured models | Public |
| POST | `/api/v1/router/route` | Execute model routing | Protected |
| GET | `/api/v1/analytics/` | Retrieve routing analytics | Protected |
| GET | `/api/v1/analytics/history` | Retrieve routing history | Protected |

### Routing Request Example

```json
{
  "prompt": "Explain artificial intelligence",
  "max_cost_usd": 0.001
}
```

The actual request schema should be checked in Swagger because available optional fields and validation rules depend on the implemented Pydantic schema.

### Routing Response Information

The routing response includes fields such as:

```json
{
  "request_id": "example-request-id",
  "provider": "openrouter",
  "model": "openai/gpt-4o-mini",
  "input_tokens": 100,
  "output_tokens": 50,
  "total_tokens": 150,
  "estimated_cost_usd": 0.000045,
  "estimated_cost_inr": 0.00416385,
  "latency_ms": 1579.81,
  "explanation": "Model selected based on configured routing constraints."
}
```

This is an illustrative response format. Actual values and explanation text depend on the request and execution.

---

## 11. Database Design

### Database Platform

Supabase PostgreSQL.

### Main Table

`routing_logs`

| Column | Data Type | Description |
|---|---|---|
| `id` | Integer | Primary record identifier |
| `request_id` | Varchar | Unique request identifier |
| `selected_provider` | Varchar | Selected LLM provider |
| `selected_model` | Varchar | Selected LLM model |
| `input_tokens` | Integer | Input token count |
| `output_tokens` | Integer | Output token count |
| `total_tokens` | Integer | Total token count |
| `estimated_cost_usd` | Numeric | Estimated cost in USD |
| `estimated_cost_inr` | Numeric | Estimated cost in INR |
| `latency_ms` | Numeric | Execution latency |
| `status` | Varchar | Request execution status |
| `error_message` | Text | Error information |
| `created_at` | Timestamp | Record creation timestamp |

### Logging Behaviour

The database records successful and failed routing requests.

This provides a historical foundation for:

- Cost analysis
- Provider reliability analysis
- Model usage analysis
- Latency analysis
- Failure monitoring
- Future adaptive routing improvements

---

## 12. Analytics

The analytics module aggregates information from routing history.

### Overall Analytics

- Total requests
- Successful requests
- Failed requests
- Failure percentage
- Total tokens
- Total estimated USD cost
- Total estimated INR cost
- Average latency

### Provider Analytics

Provider-level usage and execution statistics.

### Model Analytics

Model-level usage and execution statistics.

### Routing History

The history endpoint supports pagination and filtering by configured parameters, including:

- Provider
- Status
- Date range
- Limit
- Offset

---

## 13. Installation and Execution

### Prerequisites

Install the following:

- Python 3.11
- Node.js and npm
- Git
- Supabase account
- Gemini API access
- OpenRouter API access

### Step 1: Clone Repository

```powershell
git clone https://github.com/Ragul-S-2025/cloud-multi-model-router.git

cd cloud_multi_model_router
```

### Step 2: Backend Setup

Navigate to the backend directory.

```powershell
cd backend
```

Create a virtual environment.

```powershell
python -m venv venv
```

Activate the environment.

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies.

```powershell
python -m pip install -r requirements.txt
```

Configure the `.env` file with the required credentials.

### Step 3: Start Backend

```powershell
python server.py
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger URL:

```text
http://127.0.0.1:8000/docs
```

### Step 4: Frontend Setup

Open another terminal.

Navigate to the frontend directory.

```powershell
cd frontend
```

Install dependencies.

```powershell
npm install
```

Configure `.env.local`.

Start the development server.

```powershell
npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

### Step 5: Verify Backend Tests

From the backend directory:

```powershell
python -m pytest -v
```

---

## 14. Testing

The project uses Pytest for backend testing.

The test suite covers implemented functionality such as:

- API behaviour
- Analytics
- Routing logic
- Cost calculation
- Provider fallback
- Configuration
- Database logging
- Exception handling

### Latest Verified Test Result

```text
23 passed
```

This is the last verified result from the development environment, not a guarantee that tests will pass on every machine or after future code changes.

Run the test suite again after making changes.

---

## 15. Explainability and Cost-Aware Routing Design

The project's core routing objective is to make model selection more transparent and cost-conscious.

### Current Routing Foundation

```text
Incoming Request
       |
       v
Request Validation
       |
       v
Model Catalogue
       |
       v
Budget Eligibility
       |
       v
Eligible Model Selection
       |
       v
Provider Execution
       |
       +------ Failure ------+
       |                     |
       v                     v
Cost Calculation       Fallback Provider
       |                     |
       +----------+----------+
                  |
                  v
           Routing Logging
                  |
                  v
          Routing Response
```

The current implementation provides configured cost-based selection and provider fallback.

A more advanced adaptive scoring algorithm based on historical performance is a planned enhancement.

---

## 16. Future Development Roadmap

### Phase 1 – Core Multi-Model Routing

- FastAPI backend
- Gemini integration
- OpenRouter integration
- Centralized model catalogue
- Cost estimation
- Budget-aware model selection
- Provider fallback
- Explainable routing response

**Status: Completed**

### Phase 2 – Authentication and Full-Stack Integration

- Supabase PostgreSQL
- Supabase Auth
- Google OAuth
- Protected API endpoints
- Next.js frontend
- Routing dashboard
- Analytics dashboard
- Routing history

**Status: Completed**

### Phase 3 – Intelligent Adaptive Routing

Planned improvements:

- Historical provider-performance analysis
- Dynamic model-selection scoring
- Cost optimization
- Latency-aware selection
- Reliability-based routing
- Model availability monitoring
- Adaptive routing decisions

**Status: Planned**

### Phase 4 – LLM Evaluation and Benchmarking

Planned improvements:

- Automated model evaluation
- Response-quality scoring
- Latency benchmarking
- Cost-versus-quality analysis
- Model comparison reports
- Evaluation datasets
- Historical benchmark tracking

**Status: Planned**

### Phase 5 – Agentic AI Integration

Planned improvements:

- Agent-based routing assistance
- Planning agent
- Model-selection agent
- Evaluation agent
- Cost optimization agent
- LangGraph orchestration
- Multi-agent coordination

**Status: Planned**

### Phase 6 – Model Context Protocol Integration

Planned improvements:

- MCP server
- MCP client
- Tool discovery
- Tool execution
- External tool integration
- Tool permission management

**Status: Planned**

### Phase 7 – Production Security and Reliability

Planned improvements:

- API rate limiting
- User-level request quotas
- Retry policies
- Circuit breakers
- Improved audit logging
- Security hardening
- Provider failure monitoring
- Better error observability

**Status: Planned**

### Phase 8 – Deployment and Monitoring

Planned improvements:

- Backend deployment
- Frontend deployment
- CI/CD pipeline
- Environment-specific configuration
- Centralized application logging
- OpenTelemetry integration
- Performance monitoring
- Production documentation

**Status: Planned**

---

## 17. Future Architecture Direction

The intended evolution is:

```text
Current Platform
       |
       v
Cost-Aware Multi-Model Router
       |
       v
Adaptive Routing Engine
       |
       v
LLM Evaluation and Benchmarking
       |
       v
Agentic AI Orchestration
       |
       v
MCP Tool Integration
       |
       v
Production-Ready AI Routing Platform
```

The system will continue to use a modular architecture while the platform is evolving.

Microservices may be introduced later if independent scaling, deployment isolation, or operational requirements justify the additional complexity.

---

## 18. Development Workflow

The project follows a feature-branch-based Git workflow.

```text
main
 |
 v
Create Feature Branch
 |
 v
Implement Feature
 |
 v
Run Tests
 |
 v
Commit Changes
 |
 v
Push Feature Branch
 |
 v
Create Pull Request
 |
 v
Review and Merge
 |
 v
Update Local Main
```

Example commands:

```powershell
git switch main

git pull origin main

git switch -c feature/adaptive-routing

# Implement changes

python -m pytest -v

git add .

git commit -m "feat: implement adaptive routing"

git push -u origin feature/adaptive-routing
```

After merging the pull request:

```powershell
git switch main

git pull origin main
```

---

## 19. Security Considerations

- Keep all provider credentials server-side.
- Never expose database credentials to the frontend.
- Validate authentication tokens on protected backend endpoints.
- Avoid logging secrets or access tokens.
- Use environment variables for application configuration.
- Configure appropriate CORS policies.
- Apply request validation and error handling.
- Add rate limiting and user quotas before public production deployment.
- Rotate credentials that have been exposed accidentally.

---

## 20. Current Limitations

The following are important distinctions in the current implementation:

1. Routing decisions are based on implemented model configuration and cost constraints; a complete historical-performance adaptive scoring engine is not yet established.
2. Model-quality benchmarking is a planned capability.
3. Multi-agent workflows are not yet a verified end-to-end routing feature.
4. MCP integration is planned and should not be presented as completed tool execution.
5. Production deployment and operational monitoring remain future work.
6. Configured pricing and currency conversion values require maintenance.

---

## 21. Author

**Ragul S**

AI & Data Science | Data Science | Machine Learning | Generative AI | Agentic AI

- GitHub: https://github.com/Ragul-S-2025
- LinkedIn: https://linkedin.com/in/ragul-s-ai

---

## 22. License

This project is currently maintained as a personal AI engineering and development project.

Add an explicit open-source license before distributing the project under an open-source license.

---

**Project:** Explainable and Adaptive Cost-Aware Multi-Model Router

**Architecture:** Monorepo + Client-Server + Modular Monolith

**Backend:** FastAPI

**Frontend:** Next.js

**Database and Authentication:** Supabase

**LLM Providers:** Google Gemini and OpenRouter
