# Halleyx Workflow Engine — Backend

Node.js + Express + MongoDB backend for the Halleyx Full Stack Engineer Challenge.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Rule Engine**: Custom dynamic evaluator (no eval, safe Function constructor)

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env .env.local
# Edit MONGO_URI if needed
```

`.env` defaults:
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/halleyx_workflow
```

### 3. Seed sample data (optional)
```bash
node seed.js
```

### 4. Start server
```bash
npm run dev   # development (nodemon)
npm start     # production
```

---

## API Reference

### Workflows
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/workflows` | Create workflow |
| GET | `/api/workflows` | List (pagination + search) |
| GET | `/api/workflows/:id` | Get with steps & rules |
| PUT | `/api/workflows/:id` | Update (increments version) |
| DELETE | `/api/workflows/:id` | Delete with cascade |

### Steps
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/workflows/:workflow_id/steps` | Add step |
| GET | `/api/workflows/:workflow_id/steps` | List steps |
| PUT | `/api/steps/:id` | Update step |
| DELETE | `/api/steps/:id` | Delete step |

### Rules
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/steps/:step_id/rules` | Add rule |
| GET | `/api/steps/:step_id/rules` | List rules |
| PUT | `/api/rules/:id` | Update rule |
| DELETE | `/api/rules/:id` | Delete rule |

### Executions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/workflows/:workflow_id/execute` | Start execution |
| GET | `/api/executions` | Audit log |
| GET | `/api/executions/:id` | Get with logs |
| POST | `/api/executions/:id/cancel` | Cancel |
| POST | `/api/executions/:id/retry` | Retry failed step |
| POST | `/api/executions/:id/approve` | Approve pending step |
| DELETE | `/api/executions/:id` | Delete Execution Log |

---

## Rule Engine

Rules support:
- Comparison: `==`, `!=`, `<`, `>`, `<=`, `>=`
- Logical: `&&`, `||`
- String functions: `contains(field, "val")`, `startsWith(field, "val")`, `endsWith(field, "val")`
- Special: `DEFAULT` (always matches, used as fallback)

Rules are evaluated in **priority order** (lowest = highest priority). First match wins.
Max loop iterations: **50** (configurable in `executionService.js`).

---

## Sample Execution

```json
POST /api/workflows/<workflow_id>/execute
{
  "data": {
    "amount": 250,
    "country": "US",
    "department": "Finance",
    "priority": "High"
  },
  "triggered_by": "user-001"
}
```

Expected flow: `Manager Approval → Finance Notification → END`
