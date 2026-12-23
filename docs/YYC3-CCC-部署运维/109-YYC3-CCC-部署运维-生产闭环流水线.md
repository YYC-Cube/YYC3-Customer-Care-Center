---
file: 109-YYC3-CCC-部署运维-生产闭环流水线.md
title: YYC³ CCC 生产闭环流水线——从代码提交到生产运维的全链路
description: 覆盖代码提交→评审→构建→测试→安全扫描→预发验证→生产发布→监控告警→故障回滚→迭代优化的完整生产闭环操作手册
author: YYC³ Team <admin@0379.email>
version: v1.0.0
created: 2026-12-24
updated: 2026-12-24
status: published
tags: [生产闭环, CICD, 发布, 监控, 回滚, 运维]
category: operations
language: zh-CN
audience: developers,managers
complexity: intermediate
---

# YYC³ CCC 生产闭环流水线——从代码提交到生产运维的全链路

> **YYC³**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 一、全链路架构总览

```mermaid
flowchart LR
    A[代码提交<br/>feature branch] --> B[代码评审<br/>CODEOWNERS + PR]
    B -->|CI 门禁| C[自动构建<br/>ci.yml Build]
    B -->|CI 门禁| D[单元测试<br/>vitest + 覆盖率门禁]
    B -->|CI 门禁| E[集成测试<br/>API 集成]
    B -->|CI 门禁| F[安全扫描<br/>audit + gitleaks + CodeQL]
    C --> G{合并 main<br/>分支保护}
    D --> G
    E --> G
    F --> G
    G --> H[打 tag vX.Y.Z]
    H --> I[发布流水线<br/>release.yml]
    I --> J[verify 复核<br/>type+test+audit]
    J --> K[Docker 构建<br/>GHCR 三标签]
    K --> L[预发验证<br/>staging 容器+冒烟+Lighthouse]
    L -->|通过| M[生产发布<br/>Production 门禁+GH Release]
    M --> N[监控告警<br/>monitor.yml 15min 巡检]
    N -->|异常| O[告警 issue<br/>自动创建]
    O --> P[故障回滚<br/>rollback.yml]
    P -->|恢复| N
    N -->|正常| Q[迭代优化<br/>新 PR 循环]
    Q --> A
```

## 二、流水线组件清单

| 节点 | 实现载体 | 触发条件 | 门禁标准 |
| ---- | -------- | -------- | -------- |
| 代码提交 | feature branch + PR | 开发者推送 | 分支保护开启（禁直推 main） |
| 代码评审 | CODEOWNERS + required_reviews | PR 创建 | 5 项必需状态检查全绿 |
| 自动构建 | `ci.yml` Build (standalone) | PR/push | next build 成功 + API 冒烟 200 |
| 单元测试 | `ci.yml` Test | PR/push | vitest 全过 + 覆盖率阈值 80/70/80/80 |
| 集成测试 | `ci.yml` Test | PR/push | API 集成测试全过 |
| 安全扫描 | `ci.yml` Security + gitleaks + CodeQL | PR/push | 0 高危漏洞 + 0 密钥泄漏 |
| 预发验证 | `release.yml` Staging Verify | tag `v*.*.*` | 容器健康 + 5 端点 200 + Lighthouse |
| 生产发布 | `release.yml` Production Release | 预发通过 | Production 环境门禁 + GH Release |
| 监控告警 | `monitor.yml` | 每 15 分钟 cron | 异常→issue；恢复→自动关闭 |
| 故障回滚 | `rollback.yml` | 手动 dispatch | 版本白名单 + ROLLBACK 确认词 |
| 迭代优化 | 新 PR → 新 tag | 循环 | 全链路复检 |

## 三、操作手册

### 3.1 日常发布（标准路径）

```bash
# 1. 创建特性分支开发
git checkout -b feat/your-feature
# ... 开发 + 本地验证：npm run type-check && npm run test:unit
git push -u origin feat/your-feature

# 2. 创建 PR（自动触发 CI 门禁 + CODEOWNERS 评审）
gh pr create --title "feat: xxx" --body "..."

# 3. CI 10 项检查全绿 + 评审通过后合并
gh pr merge <N> --merge

# 4. 打版本 tag 触发完整发布流水线
git tag -a v1.1.2 -m "Release v1.1.2: <变更摘要>"
git push origin v1.1.2
# → release.yml 自动执行：verify → 镜像 → staging 验证 → Production 发布
```

### 3.2 生产部署（Docker 环境）

```bash
# release.yml 完成后拉取指定版本
docker pull ghcr.io/yyc-cube/yyc3-customer-care-center:1.1.1
docker compose up -d app
# 健康检查：curl http://localhost:3200/api/health
```

### 3.3 监控告警处置

- **自动巡检**：每 15 分钟（`monitor.yml` cron），端点含 Pages 首页/核心页面/占位图/manifest
- **异常**：自动创建 `monitoring-alert` 标签 issue（含失败明细 + 处置指引）
- **恢复**：下轮巡检 200 后自动评论 + 关闭 issue
- **手动巡检**：`gh workflow run monitor.yml`（可自定义端点 `-f endpoints="url1,url2"`）

### 3.4 故障回滚

```bash
# workflow_dispatch 触发（需 Production 环境权限）
gh workflow run rollback.yml -f target_version=1.1.1 -f confirm=ROLLBACK
# 自动执行：版本白名单校验 → GHCR 镜像重打 latest → Pages 从 tag 重部署 → 健康验证
```

回滚保护：版本号正则白名单（`^[0-9]+\.[0-9]+\.[0-9]+$`）+ 确认词 `ROLLBACK`，防误操作与注入。

### 3.5 分支保护配置（当前生效）

| 规则 | 值 |
| ---- | -- |
| 必需状态检查 | Quality / Test / Build / Security / gitleaks（strict 模式） |
| 必需批准评审数 | 0（单人维护；多人协作时改回 1） |
| 禁止 force push | 是 |
| 禁止删除分支 | 是 |
| CODEOWNERS | 全局 + CI/CD + 安全路径 + 设计令牌 |

## 四、首次全链路验证记录（2026-12-24）

| 节点 | 验证结果 |
| ---- | -------- |
| 代码评审流程 | PR #34 经分支保护 + 10 项检查全绿后合并 ✓ |
| 发布流水线 | run 51410357173 四阶段全 success（Verify→Image→Staging→Production）✓ |
| GH Release | v1.1.1 发布成功 ✓ |
| 镜像推送 | GHCR latest/1.1.1/sha 三标签 ✓ |
| 预发冒烟 | health/customers/tasks/home/placeholder 全 200 ✓ |
| 监控巡检 | 首检发现静态架构端点 404（真实问题）→ PR #35 修复 → 复检全 200 ✓ |
| 告警闭环 | 模拟故障 → issue #36 自动创建 → 恢复自动评论+关闭 ✓ |

## 五、故障处置速查

| 症状 | 排查 | 处置 |
| ---- | ---- | ---- |
| monitor 告警 issue | 查看 issue 内失败端点与状态码 | 5xx → rollback.yml；4xx → 检查最近 release 变更 |
| Pages 站点 404 | 确认 deploy-pages.yml 最新 run | 重跑 `gh run rerun <id>` |
| Docker 容器不健康 | `docker logs` + `/api/health` | 回滚镜像版本 |
| CI 突然全红 | 查 Dependabot 是否升了 major | 回退依赖或适配 |

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.0.0 | 2026-12-24 | 生产闭环流水线手册首发（11 节点 + 首次全链路验证记录） | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
