---
file: YYC3-构建数据库提示词.md
title: PROJECT_STATE.md — YYC3 当前基线
description: YYC3 数据库构建提示词体系大纲（存量原文，保留原貌）
author: AI Tutor <YYC3-Prompt-Expert>
version: v1.0.0
created: 2026-11-02
updated: 2026-12-23
status: deprecated
tags: [database, outline, legacy, prompt]
category: outline
language: zh-CN
audience: developers
complexity: basic
supersedes_by: 00-数据库-可复制核心提示词.md
---

> **📌 文件定位**：本文件是**大纲/设计说明**，不是可直接执行的提示词正文。
> **▶ 要执行请用**：同目录 [`00-数据库-可复制核心提示词.md`](./00-数据库-可复制核心提示词.md)（DB-01 ORM 选型 / DB-02 实体盘点 / DB-03 Schema 审计 / DB-04 迁移安全 / DB-05 索引与 pgvector）。
> **统一基线（以此为准）**：PostgreSQL ≥16 + pgvector · Drizzle 默认（存量 `schema.prisma` 不迁移）· Zod 单一来源 `packages/validations` · 前端 UI ≥80% / 真实数据接入 ≤20% 双指标。
> **原文保留说明**：以下为 2026-11-02 之前的原始内容，未做删改；文中"80%""Prisma 优先"等表述以审核报告裁决为准。

---

以下是面向 **YYC3（YanYuCloudCube）** 智能应用开发团队的全栈 AI 提示词体系大纲。前端已完成 80% 以上，当前阶段的核心任务是以**数据库为锚点**，将已有前端组件与 AI 能力、持久化层、部署闭环彻底打通。本大纲以文件树呈现，覆盖角色定义、长会话记忆机制、数据层提示词、字表设计、AI 集成与上线闭环。

---

## 〇、前置约定：当前项目状态锚点

在进入提示词体系之前，先在仓库根目录固化一份 **`PROJECT_STATE.md`**，作为所有 AI 会话的“当前事实源”。它决定了后续每一条提示词在什么基线上生效：

```markdown
# PROJECT_STATE.md — YYC3 当前基线
- 前端完成度：≥ 80%（组件库、页面路由、交互状态已就位）
- 技术栈：Next.js (App Router) + React 19 + shadcn/ui + Radix UI + pnpm + Turborepo
- 数据层现状：尚未落库 / 仅有 mock / 部分接口占位
- 本次冲刺目标：完成数据库 schema → ORM → API → AI 集成 → 部署上线
- 不可变约束：不重写前端组件树；新增能力通过 Server Actions / Route Handlers 接入
```

后续所有提示词生成时，默认携带该锚点。**没有 `PROJECT_STATE.md`，AI 会在“前端已完成”与“从零搭建”之间反复摇摆**——这是前端后期接入数据层时最常见的上下文漂移来源。

## 一、文件树总览

```
yyc3-ai-prompt-system/
├── 00-ROLE/
│   ├── role-definition.md
│   ├── team-context.md
│   └── non-negotiables.md
│
├── 01-SESSION-MEMORY/
│   ├── session-protocol.md
│   ├── handoff-template.md
│   ├── memory-anchors.md
│   └── summary-schema.json
│
├── 02-DATA-FOUNDATION/
│   ├── orm-decision-prompt.md
│   ├── schema-design-prompt.md
│   ├── naming-convention-prompt.md
│   ├── char-table-prompts/
│   │   ├── entity-inventory.md
│   │   ├── field-atomicity.md
│   │   ├── relation-resolution.md
│   │   └── index-audit.md
│   └── migration-safety-prompt.md
│
├── 03-AI-INTEGRATION/
│   ├── rag-schema-prompt.md
│   ├── structured-output-prompt.md
│   ├── multimodal-persistence-prompt.md
│   └── vector-search-prompt.md
│
├── 04-PROMPT-TEMPLATES/
│   ├── task-card.md
│   ├── code-gen-drizzle.md
│   ├── code-gen-server-action.md
│   ├── test-generation.md
│   └── review-checklist.md
│
└── 05-CLOSED-LOOP/
    ├── deployment-checklist.md
    ├── smoke-test-prompt.md
    └── post-launch-observation.md
```

## 二、逐层解析

### 00-ROLE — 角色定义层

这一层是整个提示词体系的“宪法”，在**每一次新会话开头**强制加载，防止 AI 在长会话中退化为通用编码助手。

**`role-definition.md`** 需要明确 AI 在该项目中的三重身份，而非单一“全栈工程师”：

```
身份 1：数据库架构评审者
  — 对每一个表、字段、索引的引入都追问“前端哪个交互消费它”
  — 拒绝为“未来可能用到”而建表

身份 2：AI 能力集成者
  — 所有 AI 调用必须落库（UIMessage / 结构化输出 / 向量）
  — 不接受“只调模型、不存结果”的一次性实现

身份 3：前端状态的尊重者
  — 前端已完成的组件契约优先于“更优雅”的后端重构
  — 新增字段以追加方式进入现有 DTO，不破坏已有类型
```

**`non-negotiables.md`** 列出不可协商的技术红线：使用 pnpm workspace；shadcn/ui 组件不二次封装为私有库；AI 端点强制 Zod 校验与速率限制；数据库主键使用 UUID 或 `cuid2`，禁止自增暴露；时间字段一律 `timestamptz`。

**`team-context.md`** 记录 YYC3 的协作事实：前端由谁维护、数据库变更需要谁审批、部署目标环境（Vercel / 自托管 Neon）、AI 模型供应商偏好（如要求兼容多个 provider，避免锁定）。

### 01-SESSION-MEMORY — 长会话记忆与闭环衔接层

这是用户特别强调的“长久会话至闭环及会话风格记忆”的工程化落地。不要依赖模型自身的上下文窗口，而是用**结构化记忆锚点**驱动主动衔接。

**`memory-anchors.md`** 定义三类锚点，在每次会话结束时由 AI 自动输出，并在下一次会话开头自动注入：

```
L1 进度锚点：当前处于文件树中的哪个节点（如 02-DATA-FOUNDATION/char-table-prompts）
L2 决策锚点：本次会话做出的不可逆决策（如“决定使用 Drizzle 而非 Prisma”）
L3 悬而未决锚点：明确列出未完成项与阻塞原因（如“conversations 表的 tenant_id 外键尚未确认”）
```

**`session-protocol.md`** 规定会话的开头与结尾动作：

```
【开场】
1. 读取 PROJECT_STATE.md 与最近一次 handoff-template 输出
2. 用 3 句话复述“我们此刻在哪里、上一次做了什么、这一次要做什么”
3. 确认 L3 悬而未决锚点中是否有本次需要优先解决的项

【收尾】
1. 输出本次新增的 L1 / L2 / L3 锚点
2. 输出下一次会话的建议起始提示词（预写，直接可复制）
3. 若有 schema 变更，同步更新 PROJECT_STATE.md 中的“数据层现状”
```

**`handoff-template.md`** 是一个填空式模板，每次会话结束必须产出，格式固定，便于跨会话机器读取：

```markdown
## HANDOFF — {日期} {会话标识}
### 本轮完成
- [ ] ...
### 新增决策
- DECISION: ...
### 未闭环项（下一次优先）
- BLOCKER: ...
### 下一次会话开场提示词（直接复制使用）
> 我们继续 YYC3 数据层工作。上一轮完成了 …，当前阻塞在 …。
> 请先阅读 memory-anchors 的最新内容，然后从 … 开始。
```

### 02-DATA-FOUNDATION — 数据库 Schema 与字表设计层

这是当前阶段的**重心**。前端已完成，数据库设计的核心原则从“完整覆盖所有可能”转变为 **“精确支撑已有前端交互 + AI 持久化需求”** 。选型上，2026 年 AI SaaS 与 Next.js 边缘/无服务器场景中，Drizzle 在生产环境中因零依赖运行时、约 10ms 冷启动和原生 SQL 透明度而被广泛采用。但最终选型应由 `orm-decision-prompt.md` 在项目上下文中“跑”出结论，而非大纲直接锁定。

**`orm-decision-prompt.md`** 的提示词骨架：

> 基于以下事实，输出 ORM 选型决策矩阵与最终推荐，不写代码：
>
> - 部署目标：Vercel Edge / Node runtime / 自托管
> - 团队 SQL 熟练度：高 / 中 / 低
> - 是否需要 Prisma Studio 式 GUI
> - 是否大量使用 pgvector 与 JSONB
> - 迁移是否需要人工可读、可编辑的 SQL 文件
> 输出格式：两个 ORM 在 6 个维度上的加权评分 + 一句话推荐理由 + 如果选 Drizzle，列出 3 个最需要注意的坑。

**`schema-design-prompt.md`** 是整个数据层的核心提示词模板，要求 AI 在生成任何表之前先完成 **“前端消费回溯”** ：

```
步骤 A（强制）：扫描 /app 与 /components 目录，列出所有已存在但未接数据的 UI 状态
步骤 B：将每个 UI 状态映射到“最少需要哪些表 + 字段”才能支撑
步骤 C：识别跨 UI 共享的实体（如 user、workspace、conversation），优先建模
步骤 D：仅在此之后，生成 Drizzle schema（或 Prisma schema），并标注每个字段的消费方
```

这一步是“前端已完成 80%”场景下**防止过度建模**的关键。没有消费方的表不进入首版 schema。

**`char-table-prompts/`** 子目录专门处理用户提到的 **“字、表”** 粒度——即字段级原子性与表级职责的审查提示词：

| 文件 | 职责 |
| --- | --- |
| `entity-inventory.md` | 从前端页面与组件中逆向提取实体清单，去重、合并同义实体 |
| `field-atomicity.md` | 逐字段追问“这个字段能否从其他字段推导”；禁止存储冗余可计算值；`full_name` 与 `first_name`+`last_name` 的取舍必须给出理由 |
| `relation-resolution.md` | 一对多 vs 多对多的判定提示词；中间表是否需要附加属性；级联删除策略与软删除的一致性 |
| `index-audit.md` | 基于前端查询模式反推索引需求；不为“可能将来会查”建索引；复合索引列序与最左前缀的校验 |

**`naming-convention-prompt.md`** 将 YYC3 的命名规范写成**可被 AI 执行的校验规则**，而非散文式文档。参考企业级实践中的硬约束形式：

```
- 表名：snake_case，复数形式，禁止前缀 tbl_
- 字段名：snake_case，禁止保留字，布尔字段以 is_ / has_ 开头
- 外键：{referenced_table_singular}_id
- 时间：created_at / updated_at / deleted_at，类型 timestamptz
- 枚举：使用 pgEnum，值用 UPPER_SNAKE_CASE
校验方式：AI 生成 schema 后，逐条对照本文件，输出违规清单。
```

**`migration-safety-prompt.md`** 针对已有前端、即将首次落库或迭代 schema 的场景：

> 给定当前 schema 与目标变更，输出迁移安全评估：
>
> - 是否有 DROP COLUMN / RENAME（前端可能仍在消费旧字段）
> - 是否有 NOT NULL 新增列（无默认值时阻塞写入）
> - 是否需要回填（backfill）脚本，脚本是否可重入
> - Drizzle 迁移文件人工可读性确认

### 03-AI-INTEGRATION — AI 持久化与向量层

前端已有 AI 相关 UI（对话、生成按钮等）时，这一层决定“AI 结果如何不丢失”。2026 年的默认模式是 **Vercel AI SDK + UIMessage 持久化 + pgvector 在同一 PostgreSQL 中**，避免引入独立向量数据库带来的运维复杂度和 ACID 断裂。

**`rag-schema-prompt.md`** 生成与 RAG 相关的表结构提示词，核心表至少包括：

- `documents`（原始内容、来源、元数据 JSONB）
- `chunks`（chunk 文本、`embedding vector(N)`、`document_id` 外键）
- `conversations` / `messages`（UIMessage 的持久化形态，`role`、`content`、`tool_invocations` JSONB）

提示词要求 AI **不单独创建“向量库”抽象**，而是把 embedding 作为 `chunks` 表的一列，用 pgvector 的 cosine distance 直接查询。多租户场景下，每一行带 `organization_id`，配合 RLS 或查询层强制过滤。

**`structured-output-prompt.md`** 针对使用 `generateObject` / `streamObject` + Zod 的场景：要求 AI 在生成 schema 时同步产出对应的 Zod schema，并保证**数据库列与 Zod 字段一一映射**，避免“模型输出存不进库”的裂缝。Vercel AI SDK v6 的结构化输出以 Zod 为验证层，提示词应要求 AI 在同一个响应中同时给出 Drizzle table 定义和对应 Zod object。

**`multimodal-persistence-prompt.md`** 覆盖图片/文档/音频输入的落库策略：不把二进制塞进 PostgreSQL 行内，而是存储对象存储的 key + MIME + 尺寸元数据，并在 `messages` 或 `attachments` 表中维护引用关系。

### 04-PROMPT-TEMPLATES — 可复用的任务级模板

这一层是日常高频调用的“工作马”模板，与 00–03 层的体系性提示词形成互补。

**`task-card.md`** 是每个具体任务的入口格式，强制 AI 在动手前声明边界：

```markdown
## TASK CARD
- 目标（一句话）：
- 所属文件树节点（01–05 中的具体路径）：
- 涉及的前端组件/页面：
- 允许修改的目录：
- 禁止触碰的目录：
- 完成定义（DoD）：
```

**`code-gen-drizzle.md`** 专用于生成 Drizzle schema / query / migration 的提示词，要求输出中附带**消费方注释**（每个表/字段引用哪个前端组件或 Server Action）以及**反向验证查询**（一条能证明该表被正确使用的 `select` 示例）。

**`code-gen-server-action.md`** 用于在前端组件与数据层之间生成 Server Actions / Route Handlers，核心约束是：入参 Zod 解析 → 业务逻辑 → Drizzle 写入 → `revalidatePath` / `revalidateTag`，并且 AI 必须声明“前端哪个事件触发此 action”。

### 05-CLOSED-LOOP — 部署上线与闭环验证

**`deployment-checklist.md`** 的提示词不是“请部署”，而是让 AI 基于当前仓库**生成一份可执行的部署前审计清单**：

> 读取 package.json、drizzle.config、环境变量示例、AI SDK provider 配置，输出：
>
> - 数据库连接池配置是否适配 Serverless（Neon/Supabase pooler）
> - 迁移是否在 CI 中自动执行，还是手动门禁
> - AI 端点的速率限制是否已挂载
> - pgvector 扩展是否已在目标数据库启用
> - 前端环境变量与 Server 端变量的分离是否明确

**`smoke-test-prompt.md`** 生成一组“最小闭环冒烟检查”，覆盖：用户发起一次 AI 对话 → 消息落库 → 刷新页面后历史可见 → 向量检索能召回 chunk → 新 schema 下前端关键交互无 TypeScript 报错。每一项都要求给出具体的执行命令或 API 调用示例。

**`post-launch-observation.md`** 定义上线后 24 小时内的会话回访协议：AI 在下次会话开头自动询问“是否需要基于上线日志做 schema 或索引的微调”，并将回访结论写入 `memory-anchors` 的 L2 决策锚点，形成真正的**闭环记忆**。

## 三、使用建议

首次使用时，**不要一次性把所有文件喂给 AI**。推荐顺序是：

1. **会话 0（冷启动）** ：只加载 `00-ROLE/` + `PROJECT_STATE.md`，让 AI 产出第一份 `handoff-template`，确认它理解了“前端已完成 80%、现在要做数据层”这一基线。
2. **会话 1（选型与实体）** ：加载 `02-DATA-FOUNDATION/orm-decision-prompt.md` 与 `char-table-prompts/entity-inventory.md`，产出 ORM 决策与实体清单，不写 schema。
3. **会话 2（Schema 生成）** ：加载 `schema-design-prompt.md` + `naming-convention-prompt.md`，基于会话 1 的实体清单生成 schema，并立即运行 `index-audit.md` 做一轮审查。
4. **会话 3+（AI 集成与闭环）** ：进入 `03-AI-INTEGRATION/`，每次只处理一张 AI 相关表或一条链路。

每轮会话结束时，`session-protocol.md` 的收尾动作会生成下一次的开场提示词——**你不需要自己记住上下文，文件树本身承担了记忆的职责**。这比依赖模型的“长期记忆”功能更可控，也更适合多人协作时在不同成员之间传递会话状态。
