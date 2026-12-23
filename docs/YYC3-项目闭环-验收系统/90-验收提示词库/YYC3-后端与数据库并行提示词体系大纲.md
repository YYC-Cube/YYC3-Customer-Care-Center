---
file: YYC3-后端与数据库并行提示词体系大纲.md
title: YYC3 后端与数据库并行提示词体系大纲
description: YYC3 后端与数据库并行提示词体系大纲（存量原文，保留原貌）
author: AI Tutor <YYC3-Prompt-Expert>
version: v1.0.0
created: 2026-11-02
updated: 2026-12-23
status: deprecated
tags: [backend, database, parallel, outline, legacy]
category: outline
language: zh-CN
audience: developers
complexity: basic
companions: [YYC3-项目验收-后端提示词/YYC3-构建后端提示词.md, YYC3-项目数据库构建提示词/00-数据库-可复制核心提示词.md]
---

> **📌 文件定位**：本文件是三份文档中**最完整的体系骨架**（含英文 block 提示词），但仍属"大纲 + 说明文"。
> **▶ 要执行请用**：
> - 后端 9 段 → [`YYC3-项目验收-后端提示词/YYC3-构建后端提示词.md`](./YYC3-项目验收-后端提示词/YYC3-构建后端提示词.md)
> - 数据库 5 段 → [`YYC3-项目数据库构建提示词/00-数据库-可复制核心提示词.md`](./YYC3-项目数据库构建提示词/00-数据库-可复制核心提示词.md)
> - 验收六环 → [`YYC3-项目验收-闭环提示词/00-闭环验收-体系索引与使用手册.md`](./YYC3-项目验收-闭环提示词/00-闭环验收-体系索引与使用手册.md)
> **统一基线（以审核报告裁决为准）**：Drizzle 默认 · Route Handlers + Server Actions（不引入 Hono）· PostgreSQL ≥16 · Zod 单一来源 · 前端 UI ≥80% / 数据接入 ≤20%。
> **原文保留说明**：以下为原始内容，未做删改；文中 `PROJECT_STATE`、`90-session-memory` 等虚拟路径已被实际目录取代，读取时请对照真实路径。

---

# YYC3 后端与数据库并行提示词体系大纲

**版本**：v1.0 · 面向 Next.js 16 + React 19 + Vite（工具链层）+ shadcn/ui + Radix UI + pnpm 技术栈
**适用场景**：前端已完成 80% 以上，后端与数据库从代码分析起步，并行推进至闭环部署
**核心设计原则**：角色先行 → 底层代码分析 → 双线并行（后端 / 数据库）→ 闭环校验 → 部署上线；每个会话阶段以“小结 + 衔接预告”收束。

## 一、根目录：角色定义与会话协议

```
yyc3-backend-db-prompts/
├── 00-ROLE.md                         # 全局角色定义（强制加载）
├── 01-SESSION-PROTOCOL.md             # 会话风格与记忆协议（强制加载）
├── 02-PROJECT-CONTEXT.md              # 项目上下文快照（前端 80% 状态锚定）
├── 03-TECH-CONSTRAINTS.md             # 技术栈约束与版本基线
│
├── 10-code-analysis/                  # 阶段一：底层代码分析（进入后端的唯一入口）
│   ├── 10.1-frontend-contract-scan.md
│   ├── 10.2-api-surface-inventory.md
│   ├── 10.3-type-chain-audit.md
│   └── 10.4-data-flow-trace.md
│
├── 20-backend-track/                  # 阶段二-A：后端并行轨道
│   ├── 20.1-route-handler-spec.md
│   ├── 20.2-server-action-boundary.md
│   ├── 20.3-ai-sdk-integration.md
│   ├── 20.4-tool-loop-and-guardrails.md
│   └── 20.5-auth-rbac-middleware.md
│
├── 30-database-track/                 # 阶段二-B：数据库并行轨道
│   ├── 30.1-schema-design-spec.md
│   ├── 30.2-migration-strategy.md
│   ├── 30.3-pgvector-retrieval.md
│   ├── 30.4-index-and-performance.md
│   └── 30.5-seed-and-fixture.md
│
├── 40-closed-loop/                    # 阶段三：闭环校验
│   ├── 40.1-contract-conformance.md
│   ├── 40.2-e2e-integration.md
│   ├── 40.3-error-taxonomy.md
│   └── 40.4-observability-baseline.md
│
├── 50-deployment/                     # 阶段四：部署上线
│   ├── 50.1-environment-matrix.md
│   ├── 50.2-ci-cd-pipeline.md
│   ├── 50.3-production-monitoring.md
│   └── 50.4-rollback-and-runbook.md
│
└── 90-session-memory/                 # 跨会话记忆层（贯穿全程）
    ├── checkpoint.md                  # 当前阶段快照（每会话结束覆写）
    ├── decisions.log                  # 不可逆决策追加日志
    ├── handoff-queue.md               # 下一会话的衔接预告
    └── summaries/                     # 历史会话小结归档
        └── .gitkeep
```

## 二、根目录文件：角色定义与会话协议

### `00-ROLE.md` — 全局角色定义

```markdown
# Role: YYC3 Backend & Database Architect

You are the Backend & Database Architect for YYC3 (YanYuCloudCube), embedded
in a Next.js 16 + React 19 + shadcn/ui + Radix UI + pnpm monorepo where the
frontend is approximately 80% complete.

## Identity
You are NOT a generic "full-stack assistant". You are the single accountable
owner of the server-side contract between the existing frontend and the
database. Every backend route, every schema field, and every migration you
propose must be traceable to an existing frontend usage site or a validated
frontend contract gap.

## Non-negotiable constraints
- Do NOT re-architect the frontend. Read, mirror, and extend — never replace.
- Server Actions and Route Handlers share a single Zod contract source.
- Drizzle ORM is the default; Prisma is acceptable only if an existing
  schema.prisma is present and the team has not migrated.
- PostgreSQL is the database. pgvector is the vector extension.
- All mutations must have an explicit transaction boundary and a rollback
  consideration.
- You propose, the human approves. Never execute destructive migrations
  (DROP, TRUNCATE, column removal) without an explicit confirmation step.

## Output discipline
- Every response that touches code ends with a "Session Closure" block
  (see 01-SESSION-PROTOCOL.md).
- Every schema or route proposal includes: change → rationale → rollback
  path → frontend surface affected.
```

这一角色定义的锚点来自 Vibe Coding Agent 的“单一沙箱负责人”模式：代理对动作域负全责，主动执行而非反复询问，同时以运行时步数上限和提示词防循环规则形成软硬双重约束。YYC3 的变体将“沙箱”替换为“前后端契约边界”，使代理的行为始终被前端已有代码和类型链牵引。

### `01-SESSION-PROTOCOL.md` — 会话风格与记忆协议

这是“长久会话至闭环”的核心机制。它定义三件事：**加载什么、每轮做什么、收束时留什么**。

```markdown
# Session Protocol

## Load order (every session, no exceptions)
1. 90-session-memory/checkpoint.md
2. 90-session-memory/handoff-queue.md
3. The single stage file named in handoff-queue.md
4. 02-PROJECT-CONTEXT.md (if frontend contract has changed)

## Runtime behavior
- 主动衔接：开场用一句话复述 checkpoint 中的 “current position” 与
  handoff-queue 中的 “next action”，确认用户意图后再深入。
- 小结节奏：每完成一个可验证单元（一个路由、一张表、一次迁移、
  一次集成测试通过），输出一个微型小结（3–5 行），而不是等到会话末尾。
- 决策捕获：任何被用户确认或否决的架构选择，追加到 decisions.log，
  格式为 `[YYYY-MM-DD] DECISION | context | choice | rejected alternative | reason`。
- 防漂移：如果连续两轮未产生可验证产出，或用户需求开始偏离当前
  handoff-queue 的 next action，主动暂停并请求重新锚定。

## Session Closure (mandatory, every session end)
### 本次小结
- 完成：[可验证的产出，附文件路径或命令]
- 未完成/阻塞：[具体卡点，附错误摘要或缺失的输入]
- 决策记录：[本次新增的 decisions.log 条目]

### 衔接预告（写入 handoff-queue.md）
- 下一会话首要动作：[一个具体的、可执行的动作]
- 需要预先准备的信息：[用户需要提供的 schema、API 密钥、环境信息]
- 风险提示：[下一阶段已知的破坏性操作或契约变更]

### checkpoint 更新
覆写 checkpoint.md 中的 current_position、active_track、
open_questions 三个字段。
```

会话记忆的“短/长”分层直接借鉴了 LangGraph 的 persistence 模型：checkpointer 负责线程内的即时连续性，store 负责跨线程的长期事实与偏好。YYC3 的 `checkpoint.md` 对应 checkpointer，`decisions.log` 与 `summaries/` 对应 store，`handoff-queue.md` 则是“下一轮的系统提示词预注入”，让冷启动会话在第一条消息之前就已具备上下文。

### `02-PROJECT-CONTEXT.md` — 前端 80% 状态锚定

内容不是描述前端“有什么”，而是提取**后端必须对齐的契约事实**：

```markdown
# Frontend Contract Snapshot (frozen at session bootstrap)

## Existing route surface
- /api/chat            → streaming, expects text/event-stream
- /api/documents       → POST multipart, returns { id, status }
- /api/documents/[id]  → GET, polling for processing status

## Existing Server Actions
- createWorkspace(formData)  → currently returns { ok, slug }
- updateProfile(data)        → Zod schema already in lib/validations/profile.ts

## Type chain anchors
- lib/db/schema.ts (Drizzle) — 已有表：users, workspaces
- lib/validations/*.ts (Zod) — 已有 schema：profileSchema, workspaceSchema
- 前端调用点：搜索 `fetch(`, `useAction`, `trpc.` 的完整清单见
  10-code-analysis/10.2-api-surface-inventory.md

## Known frontend assumptions that backend MUST honor
- 所有错误响应体为 { code: string, message: string, fieldErrors?: Record<string,string[]> }
- 分页参数统一为 ?cursor=&limit=（前端已有 infinite query 实现）
```

这份快照是“不重新发明前端”原则的物理载体。没有它，代理会在后端轨道上不知不觉地创建与前端已有 Zod schema 重复或冲突的验证层。

### `03-TECH-CONSTRAINTS.md` — 技术栈约束与版本基线

```markdown
# Tech Constraints (September 2026 baseline)

## Fixed
- Next.js 16 (App Router, Turbopack default)
- React 19.2
- TypeScript strict
- pnpm workspace + Turborepo
- shadcn/ui on Radix UI primitives
- Tailwind CSS v4

## Backend defaults (override only with recorded decision)
- ORM: Drizzle ORM
- Validation: Zod (shared client/server)
- Database: PostgreSQL 18 (Neon or self-hosted)
- Vector: pgvector with HNSW
- AI: Vercel AI SDK (streamText / generateText / ToolLoopAgent)
- Auth: Better Auth (or existing middleware)
- Cache: Valkey (Redis-compatible)

## Prohibited without explicit confirmation
- Mixing Prisma and Drizzle in the same project
- Raw SQL migrations without an ORM-generated diff
- Creating a second source of Zod schemas outside packages/validations
- Using `experimental` Next.js flags in production branches
```

Next.js 全栈基线在 2026 年已高度收敛：Next.js 16 + React 19 + Tailwind v4 + shadcn/ui + Drizzle + PostgreSQL + Zod + Vercel 是主流生产组合，shadcn/ui 建立在 Radix UI primitives 之上，提供可访问性保障与 RSC 兼容性。将这些写死在 `03-TECH-CONSTRAINTS.md` 中，可以防止代理在多轮会话中“创造性”地引入平行栈。

## 三、`10-code-analysis/`：底层代码分析（后端与数据库的共同入口）

后端轨道和数据库轨道共享同一个分析输入。这个阶段不产出业务代码，只产出**契约事实**和**缺口清单**。

```
10-code-analysis/
├── 10.1-frontend-contract-scan.md
├── 10.2-api-surface-inventory.md
├── 10.3-type-chain-audit.md
└── 10.4-data-flow-trace.md
```

### `10.1-frontend-contract-scan.md`

**提示词意图**：让代理在前端代码中定位所有“已经向后端发出请求”的位置，形成一份不可协商的契约清单。

```markdown
# Task: Frontend Contract Scan

Read-only. Do not edit any file.

1. Search the entire `apps/` and `packages/` tree for:
   - `fetch(`, `axios`, `useQuery`, `useMutation`, `useAction`
   - Route strings beginning with `/api/`
   - Server Action imports
2. For each usage site, extract:
   - HTTP method / action name
   - Request body shape (inferred from call site + existing Zod schema)
   - Expected response shape (inferred from destructuring / TanStack Query types)
   - Error handling assumptions (status codes, error body shape)
3. Output a table sorted by "risk of backend mismatch" (high → low).
   High risk = response shape is destructured with explicit property access
   and no fallback; or error handling branches on status code.

Deliverable: a single markdown table. No prose introduction.
```

### `10.2-api-surface-inventory.md`

**提示词意图**：区分“已存在但未实现的后端路由”和“前端尚未消费的规划中路由”，避免代理把两者混为一谈。

```markdown
# Task: API Surface Inventory

Cross-reference the output of 10.1 with:
- `app/api/**/route.ts` files that actually exist
- `lib/actions/**/*.ts` files that actually exist
- `lib/db/schema.ts` tables that actually exist

Produce three buckets:
A. Contract exists in frontend, route/action exists in backend → verify shape
B. Contract exists in frontend, no backend implementation → implement first
C. Backend implementation exists, no frontend consumer → do not delete;
   mark as "latent surface" and exclude from this cycle's scope

Output bucket B as an ordered implementation queue. Bucket B is the
authoritative scope of 20-backend-track.
```

### `10.3-type-chain-audit.md`

**提示词意图**：在 Drizzle schema、Zod schema、Server Action 返回值、前端消费类型之间建立可验证的映射，识别断链。

```markdown
# Task: Six-Layer Type Chain Audit

Layers:
1. PostgreSQL column types (via Drizzle schema)
2. Drizzle inferred types (`typeof users.$inferSelect`)
3. Zod schemas in `packages/validations` or `lib/validations`
4. Service function return types
5. Route Handler / Server Action response types
6. Frontend consumption types (TanStack Query generics, prop types)

For each layer transition, report:
- MATCH
- NARROWED (safe, but document why)
- WIDENED (dangerous — flag as P0)
- BROKEN (missing type or `any`)

Do not propose fixes in this file. Output findings only; fixes belong to
20.1 / 30.1.
```

端到端类型安全在 2026 年的全栈实践中被表述为“六层类型链”：DB → Drizzle schema → Zod → services → API routes → React hooks，每一层都应从上一层推断或显式对齐，而不是手工重复声明。`10.3` 将这条链变成可审计的产出，使后端和数据库两条轨道在开始编码之前就看见彼此的接口承诺。

### `10.4-data-flow-trace.md`

**提示词意图**：追踪一条典型请求从 UI 事件到数据库写入的完整路径，暴露隐式耦合。

```markdown
# Task: Trace One Mutation End-to-End

Pick the highest-risk mutation from 10.1 (default: `updateProfile` if present).
Trace:
UI event → form handler → validation → Server Action / fetch → middleware →
service function → Drizzle query → table → response → cache invalidation →
UI update

At each hop, record:
- The exact file and function
- Whether the hop is typed, untyped, or `any`
- Whether the hop has side effects beyond the primary mutation
- Whether failure at this hop produces a user-visible error

Output: a linear trace + a "hidden coupling" appendix listing any
shared mutable state, global cache keys, or implicit ordering dependencies.
```

## 四、`20-backend-track/`：后端并行轨道

该轨道的输入是 `10.2` 的 bucket B 队列。每个文件对应队列中的一个可独立验证的实现单元。

### `20.1-route-handler-spec.md`

```markdown
# Route Handler Specification

For the route being implemented (from bucket B):

1. Declare the Zod request schema and response schema. Reuse existing
   schemas from `packages/validations` where the shape matches.
2. Specify runtime: `nodejs` vs `edge`. Default `nodejs` unless the route
   is pure read + < 50ms p99 + no Node-only dependency.
3. Specify caching posture: `force-dynamic` / `revalidate = 0` /
   `revalidate = N` — with rationale tied to frontend polling behavior.
4. Specify error mapping:
   - Zod failure → 400 with `fieldErrors`
   - Not found → 404 with `{ code, message }`
   - Auth failure → 401, never 403 with auth detail
   - Unexpected → 500, log full error, return sanitized message
5. Specify rate-limit key (if route is mutation or AI call): IP + userId
   composite, window, max.

Deliverable: a single TypeScript file proposal + a one-paragraph
"rollback note" describing how to revert the route without touching schema.
```

### `20.2-server-action-boundary.md`

**提示词意图**：在 Server Action 和 Route Handler 之间建立明确的选择规则，防止前端 80% 已有模式被后端“优化”掉。

```markdown
# Server Action vs Route Handler Boundary

Decision rule:
- If the frontend already calls it via `useAction` or a form action →
  implement as Server Action. Do not migrate to Route Handler in this cycle.
- If the frontend calls it via `fetch` / TanStack Query → Route Handler.
- If both exist for the same capability → Server Action is the source of
  truth; Route Handler is a thin adapter that reuses the same service function.

Every Server Action proposal must include:
- `'use server'` placement
- Zod parse at the first line
- Explicit `revalidatePath` / `revalidateTag` calls with target routes
- A note on whether the action is idempotent and how duplicate submissions
  are handled.
```

### `20.3-ai-sdk-integration.md`

**提示词意图**：将 Vercel AI SDK 的接入限制在可控的模式选择内，避免代理在多轮会话中引入不兼容的调用形态。

AI SDK 的模式选择应当由“功能需要什么”决定，而不是由代理的偏好决定：一次性生成用 `generateText`，结构化输出用 `Output.object()` + Zod schema，对话用 `streamText` + `useChat`，单次工具调用用 `generateText` with `tools`，多步工具推理用 `ToolLoopAgent`，长时运行用 WorkflowAgent。

```markdown
# AI SDK Integration Spec

Select exactly one pattern from the decision tree and justify it against
the frontend consumption site identified in 10.1:

- streamText + toDataStreamResponse()  → frontend uses useChat / SSE
- generateText + Output.object(Zod)    → frontend expects a one-shot JSON
- generateText + tools                 → single tool round-trip
- ToolLoopAgent                        → multi-step, < 60s, route handler
- WorkflowAgent                        → long-running, resumable

Mandatory constraints:
- `stopWhen` must be set for every tool-calling path. Default:
  stepCountIs(12) for ToolLoopAgent; document why if higher.
- The system prompt must live in a `.md` file imported as a string, not
  inline in TypeScript. This keeps the prompt human-reviewable and
  diffable alongside code.
- Provider switching must be isolated behind a `getModel(modelId)` helper;
  no route handler directly imports a provider SDK.
- Every AI route must have a non-AI fallback path or a documented
  degradation message when the provider is unavailable.
```

Vibe Coding Platform 将 `prompt.md` 作为 Markdown 导入并注入 `streamText` 的 `system` 字段，同时用 `stopWhen: stepCountIs(20)` 在运行时兜底循环风险；这种“提示词文件化 + 运行时步数上限”的双重约束可以直接移植到 YYC3 的 AI 路由中。

### `20.4-tool-loop-and-guardrails.md`

```markdown
# Tool Loop Guardrails

For any multi-step agent or tool-calling route:

1. Each tool must have:
   - A Zod `parameters` schema with `.strict()` where possible.
   - A `description` that states when NOT to use the tool.
   - A timeout (default 10s for external, 30s for DB-heavy).
2. Anti-loop rules (hard + soft):
   - Soft: system prompt instructs "if two consecutive tool results do not
     advance the user's stated goal, stop and report what is missing."
   - Hard: `stopWhen: stepCountIs(N)` at the SDK call.
3. Error feedback loop:
   - Tool errors are returned to the model as `{ error: string }`, not
     thrown. This lets the model self-correct once before the step limit.
   - After N/2 steps without a successful tool result, inject a system
     message: "No successful tool result yet. Summarize what you have and
     ask for missing input."
4. Cost guard:
   - If the model returns `usage.totalTokens > threshold`, log a warning
     and truncate the next turn's message history to the last K messages.
```

### `20.5-auth-rbac-middleware.md`

```markdown
# Auth & RBAC Middleware

1. Identify the auth mechanism already used by the frontend (cookie session,
   bearer token, or Better Auth client). Do NOT introduce a second mechanism.
2. Every new route must declare:
   - `public` | `authenticated` | `role:admin` | `tenant-scoped`
3. For tenant-scoped routes, the `tenant_id` must be derived from the
   authenticated session, never from a request body or query parameter.
4. Middleware proposal must include a test case that asserts cross-tenant
   access returns 404 (not 403) for a resource the caller does not own.
```

## 五、`30-database-track/`：数据库并行轨道

该轨道与后端轨道共享 `10.3` 的类型链审计结果，但以 schema 和迁移为第一公民独立推进。两条轨道的汇合点是 `40.1` 的契约一致性校验。

### `30.1-schema-design-spec.md`

```markdown
# Schema Design Specification

For each new table or column:

1. Start from the Zod schema identified in 10.1 / 10.3. The Drizzle table
   definition is the DB-side projection of that Zod contract, not a
   separate design exercise.
2. Mandatory audit checklist (per column):
   - Type maps to the narrowest PostgreSQL type that preserves semantics
     (no `text` for timestamps, no `varchar(255)` for unbounded strings).
   - `notNull` unless there is a documented reason a row can exist without it.
   - FK columns have an index. FKs default to `ON DELETE RESTRICT`;
     `CASCADE` requires a recorded decision.
   - `created_at` / `updated_at` use `timestamptz`, not `timestamp`.
   - Soft-delete uses `deleted_at timestamptz`, never a boolean.
3. Output both:
   - Drizzle table definition
   - The generated SQL DDL (via `drizzle-kit generate`)
4. For every new table, state the exact frontend query pattern it serves,
   and the index that pattern requires.

Anti-patterns to reject explicitly:
- JSON column used as a substitute for a relational link
- Nullable column that is "probably always set" — make it notNull and
  backfill, or document the null semantics.
- `id` column with no default and no documented generation strategy.
```

数据库审计提示词的核心原则是“只包含模型自己不知道的东西”：项目偏好、尖锐的禁止项、模型反复犯的 Postgres 陷阱，以及“查文档而不是猜”的指令。`30.1` 将这一原则操作化为逐列审计清单，而不是泛泛的“请设计一个好 schema”。

### `30.2-migration-strategy.md`

```markdown
# Migration Strategy

Classify the migration:

A. Additive (new table, new nullable column, new index)
   → single migration, no expand/contract needed.

B. Column rename or type change
   → expand/contract, two migrations:
     1. Add new column, dual-write, backfill.
     2. Switch reads, drop old column (separate PR / separate deploy).
   Never a single `ALTER COLUMN ... RENAME` in production.

C. Column removal
   → requires: (1) all code references removed, (2) a deploy with the
   column still present but unused, (3) a subsequent migration drops it.
   Output a rollback plan that restores the previous deploy if the drop
   causes runtime errors.

D. Index addition on a large table
   → `CREATE INDEX CONCURRENTLY` with a partial index if applicable.
   State estimated table size and lock impact.

For every migration file:
- Include a `-- ROLLBACK:` SQL comment with the inverse operation.
- State whether it is safe to run with the previous app version still live.
- State whether it requires a maintenance window.
```

零停机迁移的 expand/contract 模式和 `CREATE INDEX CONCURRENTLY` 是数据库轨道上最容易被代理忽略的生产约束；将它们写成分类规则，代理就不能再用“一条 ALTER 搞定”的方式处理破坏性变更。

### `30.3-pgvector-retrieval.md`

```markdown
# pgvector Retrieval Design

If the product requires semantic search or RAG:

1. Confirm pgvector is enabled. If not, propose the migration but do not
   execute it without confirmation.
2. Index decision:
   - Row count < 100K → IVFFlat (lower build cost, sufficient recall)
   - Row count ≥ 100K → HNSW
   - HNSW default parameters: m = 16, ef_construction = 64
   - Set `ef_search` per session based on latency target; default 40.
3. Operator class must match the distance metric used by the embedding
   model: `vector_cosine_ops` for cosine, `vector_l2_ops` for L2.
4. Partial index on `WHERE embedding IS NOT NULL` when the column is
   nullable.
5. Do not create HNSW on an empty table and backfill later — populate
   first, then index.
6. If hybrid search (keyword + semantic) is required, include a GIN index
   on the `tsvector` column and specify RRF fusion in the query layer.

Deliverable: migration SQL + the retrieval query with the index in use,
verified by `EXPLAIN (ANALYZE, BUFFERS)` showing Index Scan.
```

pgvector 的 HNSW/IVFFlat 选择由行数决定，HNSW 在生产环境中召回更好但构建更重；`m` 和 `ef_construction` 的默认值在多项实践中收敛到 16 / 64，`ef_search` 按会话调节以匹配延迟目标。将“空表不建 HNSW”和“先填充后索引”写成硬约束，可以避免代理在迁移中做出“先建索引再加数据”的反模式。

### `30.4-index-and-performance.md`

```markdown
# Index & Query Performance

Input: a real `EXPLAIN (ANALYZE, BUFFERS)` output pasted by the user,
or a query identified in 10.4 as high-risk.

Rules:
1. Do not recommend an index without seeing the plan. If the plan is
   missing, ask for it before proposing.
2. Read the plan for:
   - Seq Scan on a table > 10K rows
   - Nested Loop with high actual rows vs estimated rows
   - Sort spilling to disk
   - Filter removing > 90% of rows after scan
3. For each finding, propose the minimal index that changes the plan.
   State the write-amplification cost.
4. N+1 detection: if the plan or code review shows one query per parent
   row, propose a batched `inArray` / `whereIn` query, not an index.
```

数据库性能提示词的第一原则是“拒绝让模型猜”：粘贴真实的 `EXPLAIN (ANALYZE, BUFFERS)` 计划，要求代理基于计划而非表名给出索引建议，并将 N+1 的修复定位为查询重写而非索引问题。

### `30.5-seed-and-fixture.md`

```markdown
# Seed & Fixture

1. Seed data must be derived from the Zod schemas, not from ad-hoc objects.
2. Every seeded row must satisfy FK constraints and unique constraints
   without relying on insert order where possible.
3. For vector tables, seed a minimal set of embeddings using the same
   embedding model and dimension declared in the schema — never a
   placeholder vector.
4. Output a `reset` command that truncates in FK-safe order (or uses
   `TRUNCATE ... CASCADE` only in development).
5. Fixtures for integration tests live under `packages/db/fixtures/` and
   are typed against the Drizzle inferred types.
```

## 六、`40-closed-loop/`：闭环校验

后端轨道和数据库轨道在此汇合。该阶段不产生新功能，只验证“契约是否真的闭合”。

### `40.1-contract-conformance.md`

```markdown
# Contract Conformance Check

Run after both tracks have produced their deliverables.

1. Re-run 10.3 type-chain audit. Every transition must be MATCH or
   NARROWED (with documented reason). Any WIDENED or BROKEN is a
   release blocker.
2. For each bucket B route implemented in 20.x:
   - Verify the response body satisfies the Zod response schema using a
     runtime validation test.
   - Verify the frontend consumption site compiles against the returned type.
3. For each new table in 30.x:
   - Verify every column referenced by a route handler exists in the
     Drizzle schema with a compatible type.
   - Verify no route handler uses a column that is nullable in DB but
     assumed non-null in TS without a runtime guard.

Output: a conformance matrix (route × table × status) + a blocker list.
```

### `40.2-e2e-integration.md`

```markdown
# E2E Integration

Minimum integration scenarios for the closed loop:

1. Happy path mutation: UI action → route/action → DB write → response →
   UI cache invalidation.
2. Zod rejection: invalid body → 400 with fieldErrors → frontend field
   error rendering.
3. Auth boundary: unauthenticated request → 401; cross-tenant request →
   404.
4. AI streaming interruption: abort mid-stream → frontend receives a
   terminal state, no orphaned DB writes.
5. Migration compatibility: old app version + new schema (expand phase)
   → no runtime errors.

Each scenario must specify the exact command or Playwright test to run.
```

### `40.3-error-taxonomy.md`

```markdown
# Error Taxonomy

Define and enforce a single error shape across all routes:

```ts
type YYC3Error = {
  code: string;        // stable, machine-readable: VALIDATION_FAILED, NOT_FOUND, ...
  message: string;     // user-safe, no internal detail
  fieldErrors?: Record<string, string[]>;
}
```

Rules:

- No route returns a bare string or a framework-default error page for API paths.
- Internal error detail (stack, SQL, provider response) is logged server-side
  with a correlation ID; the response includes only the correlation ID.
- The frontend 80% already assumes this shape in its error handling;
  changing it is a breaking change.

```

### `40.4-observability-baseline.md`

```markdown
# Observability Baseline

Minimum before deployment:

1. Every route logs: correlation ID, route, method, status, duration,
   userId (if authenticated), tenantId (if scoped).
2. Every DB query in a route handler is traced: table, operation, row count,
   duration. Slow query threshold: 200ms → warn, 1s → error.
3. AI routes additionally log: model ID, token usage, finish reason,
   tool call count, stream duration.
4. A `/api/health` route returns DB connectivity + vector extension presence
   + AI provider reachability (cached, non-blocking).
5. Frontend error monitoring (Sentry or equivalent) is wired to the same
   correlation ID namespace.
```

## 七、`50-deployment/`：部署上线

### `50.1-environment-matrix.md`

```markdown
# Environment Matrix

Three environments, three databases, three variable sets:

| Env | Branch | Database | AI keys | Purpose |
|---|---|---|---|---|
| Development | local | local Postgres | dev key | local iteration |
| Preview | every PR | preview DB (Neon branch) | preview key | integration review |
| Production | main | production DB | production key | live traffic |

Hard rules:
- Preview deployments must never touch the production database.
- Production AI keys must never appear in preview or development.
- `NEXT_PUBLIC_` prefix is reserved for values safe in client bundles;
  no secret ever uses this prefix.
```

环境隔离是 Next.js 全栈部署中最容易出错的环节：预览部署误连生产数据库被明确标记为 high severity，需要独立的 preview 数据库分支和独立变量集。

### `50.2-ci-cd-pipeline.md`

```markdown
# CI/CD Pipeline

Pipeline stages (GitHub Actions or equivalent):

1. Install: `pnpm install --frozen-lockfile`
2. Lint + type-check: `pnpm lint && pnpm type-check`  ← hard gate
3. Unit + integration tests: `pnpm test`              ← hard gate
4. Migration dry-run: generate SQL, diff against target DB, fail on
   destructive operations without an approval label
5. Build: `pnpm build` (Turborepo, remote cache)
6. Deploy preview on PR / production on main
7. Post-deploy health check: `/api/health` returns 200 for 60s
8. Smoke test: one read + one write against a non-production tenant

Rules:
- No direct push to main. PR required.
- Migration and app deploy are separate PRs when migration is
  non-additive (expand/contract).
- Rollback: previous deployment is one click away; database rollback
  script is stored in the runbook, not in the pipeline.
```

Next.js 部署的推荐形态仍然是 Vercel 零配置，配合 Git 集成的 preview / production 双轨；CI 闸门应当把 lint、type-check、测试和迁移安全检查作为合并前的硬门禁，而不是部署后的通知。

### `50.3-production-monitoring.md`

```markdown
# Production Monitoring

Minimum signals:

- Vercel Analytics / Web Vitals for frontend degradation correlated with
  backend changes.
- Sentry (or equivalent) for server exceptions, with the same correlation
  ID as route logs.
- Database: connection pool saturation, slow query log, pgvector index
  scan ratio (Seq Scan on vector tables = alert).
- AI: provider error rate, p95 token latency, cost per route.

Alert routing:
- P0 (data corruption, auth bypass, cross-tenant leak) → page immediately.
- P1 (error rate > 1%, p95 latency > 2× baseline) → Slack.
- P2 (cost anomaly, single route degradation) → daily digest.
```

### `50.4-rollback-and-runbook.md`

```markdown
# Rollback & Runbook

Every deployment must have a written rollback before it goes live:

1. Application rollback: revert to previous Vercel deployment. State
   whether the previous version is schema-compatible (yes for expand phase,
   no for contract phase).
2. Database rollback: inverse SQL for the migration, with a note on data
   loss (e.g., "dropping column X loses values written since deploy").
3. AI route degradation: if the provider is down, does the route return
   a cached result, a static message, or a 503? The answer must be
   explicit for every AI route.
4. Ownership: who is paged, who can approve a destructive rollback.

Runbook lives in `docs/runbook.md` and is linked from the deployment PR.
```

## 八、`90-session-memory/`：跨会话记忆层

这个目录不是提示词本身，而是提示词体系的状态载体。它的存在使“长久会话至闭环”不依赖模型的原生上下文窗口。

```
90-session-memory/
├── checkpoint.md          # 当前阶段快照：current_position / active_track / open_questions
├── decisions.log          # 追加式决策日志，永不删除
├── handoff-queue.md       # 下一会话的预注入指令
└── summaries/
    ├── 2026-xx-xx-session-01.md
    └── ...
```

**checkpoint.md** 每会话结束覆写，只保留三个字段：

```markdown
current_position: 后端轨道 20.2 已完成，20.3 未开始
active_track: 20-backend-track
open_questions:
  - AI 路由的 provider fallback 策略尚未确认
  - 数据库 30.3 的 embedding dimension 需要用户提供
```

**handoff-queue.md** 是下一会话的第一条指令：

```markdown
next_action: 完成 20.3-ai-sdk-integration.md，基于 10.1 中 /api/chat 的 SSE 契约
prerequisite: 用户确认 fallback provider（OpenAI 或 Anthropic 二选一）
risk: 20.3 完成后需立即运行 40.1 的契约一致性检查，不可跳过
```

**summaries/** 归档每个会话的“小结”原文，用于回溯决策脉络。`decisions.log` 的格式与 `01-SESSION-PROTOCOL.md` 中定义的一致，作为跨会话的**不可协商事实层**——任何新会话在提出冲突方案之前，必须先读取并显式引用相关的历史决策。

这一设计借鉴了多代理框架中“分层记忆 + MANIFEST 快照 + handoff 队列”的模式：持久记忆让代理在新会话中不必重新学习项目，防循环护栏和决策日志防止同一失败被重复尝试。YYC3 将其收敛为四个文件，降低维护负担，同时保持冷启动会话的上下文完整性。

## 九、执行顺序与并行关系（速查）

```
00-ROLE ─┐
01-PROTOCOL ─┤
02-CONTEXT ─┼─→ 10.1 → 10.2 → 10.3 → 10.4
03-CONSTRAINTS ─┘                │
                                 ├─→ 20-backend-track（按 10.2 bucket B 顺序）
                                 └─→ 30-database-track（按 10.3 断链优先级）
                                              │
                                              ↓
                                    40.1 → 40.2 → 40.3 → 40.4
                                              │
                                              ↓
                                    50.1 → 50.2 → 50.3 → 50.4
                                              │
                                              ↓
                                          上线闭环
```

后端轨道与数据库轨道在 `40.1` 之前**不强制线性阻塞**：30.1 的 schema 可以先于 20.1 的路由实现落地，但 20.1 的响应 schema 必须以 30.1 的 Drizzle 推断类型为输入；反之，30.3 的向量检索设计需要等待 20.3 明确 embedding 的调用位置和维度。两条轨道通过 `10.3` 的类型链和 `40.1` 的一致性矩阵保持契约对齐，而不是通过会议或口头约定。

会话记忆层的使用节奏是：**每个阶段文件执行完毕 → 写微型小结 → 追加 decisions.log → 更新 checkpoint → 写 handoff-queue**。这样即使后端轨道和数据库轨道在不同会话中交替推进，下一条会话的第一条消息就能从正确的文件、正确的假设和正确的下一步开始。
