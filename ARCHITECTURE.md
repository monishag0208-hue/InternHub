# InternHub Architecture

Flow: **Screens → Components → Context (state) → Services → Data**

```mermaid
flowchart TB
  subgraph UI["UI layer (src/screens + src/components)"]
    S1["Onboarding, Login, Signup"]
    S2["Dashboard, Tasks, Task Details"]
    S3["Add Task, Submit Work, Submissions"]
    S4["Updates, Profile"]
    C["Reusable components: AppButton, AppInput, TaskCard, StatusBadge, ScreenHeader, LoadingView, ErrorView, EmptyState, SyncBanner, AiPlanCard"]
    T["Theme: src/constants/theme.ts"]
  end

  subgraph STATE["State layer (src/context)"]
    A["AuthContext: user, role, session"]
    K["TasksContext: tasks, offline queue, sync state"]
  end

  subgraph SVC["Service layer (src/services)"]
    AS["authService"]
    API["api.ts: GET, POST, PATCH"]
    ST["storage.ts: cache and queue"]
    SY["syncService + backgroundSync"]
    N["notifications.ts"]
    AI["aiService.ts"]
  end

  subgraph DATA["Data and external"]
    AST[("AsyncStorage on phone")]
    DB[("json-server db.json REST API")]
    AIS["AI proxy server ai-server.js"]
    CL["Claude API"]
    OS["Android notifications"]
  end

  S1 --> C
  S2 --> C
  S3 --> C
  S4 --> C
  C --> T

  S1 --> A
  S2 --> K
  S3 --> K
  S4 --> K

  A --> AS
  K --> API
  K --> ST
  K --> SY
  K --> N
  S2 --> AI

  AS --> AST
  ST --> AST
  SY --> API
  API --> DB
  N --> OS
  AI --> AIS
  AIS --> CL
  AI -. "offline fallback" .-> AST
```

## Layers
| Layer | Folder | Job |
|---|---|---|
| UI | `src/screens`, `src/components` | Screens built only from reusable components and theme |
| State | `src/context` | Shared state for auth and tasks |
| Services | `src/services` | All data access (REST, storage, sync, notifications, AI) |
| Data | `db.json`, AsyncStorage, AI proxy | Server data, offline cache, AI |

## Roles
- **Intern**: Dashboard, Tasks, Updates, Profile (can submit work)
- **Mentor**: Submissions, Add Task, Tasks, Updates, Profile (can approve)

## Offline flow
1. Action (add, submit, approve) saves to the phone and joins the offline queue.
2. When internet or the server is back, `syncService` sends the queue to the API.
3. The app then refreshes tasks from the server and updates the cache.

## Why a proxy for AI
The API key stays on the laptop server (`.env`). The app never contains the key.