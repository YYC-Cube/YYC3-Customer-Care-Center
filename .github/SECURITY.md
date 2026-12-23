# 安全政策

> **YYC³**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

---

## 支持版本

| 版本 | 支持状态 |
| ---- | -------- |
| 1.1.x | :white_check_mark: 当前支持 |
| < 1.1 | :x: 不再支持 |

## 报告漏洞

发现安全漏洞请通过 **[GitHub Security Advisories](https://github.com/YYC-Cube/YYC3-Customer-Care-Center/security/advisories/new)** 私密报告，或发送邮件至 **admin@0379.email**。

- 请勿在公开 Issue / Discussion 中披露未修复的安全漏洞
- 报告后 72 小时内确认收到，7 个工作日内给出评估结论
- 漏洞确认后将通过 GitHub Security Advisory 发布 CVE 与修复版本

## 安全基线

- CI 强制执行 `npm audit --omit=dev --audit-level=high`（生产依赖 0 高危漏洞门禁）
- CI 强制执行 gitleaks 密钥扫描（全历史）
- 禁止提交 `.env` / `.env.development` / `.env.production`（仅 `.env.example` 入库）
- 所有依赖使用精确版本锁定（`save-exact`），升级经 Dependabot PR 审核合并

---

## 变更历史

| 版本 | 日期 | 变更内容 | 作者 |
| ---- | ---- | -------- | ---- |
| v1.1.0 | 2026-12-24 | 从模板占位内容重写为项目实际版本与 YYC³ 标规格式 | YYC³ Team |

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
