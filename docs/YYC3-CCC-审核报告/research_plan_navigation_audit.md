# 研究计划：导航栏分类菜单/子菜单逐页审核 + 路由链路协同 + 全局 UI/UX 统一

## 目标
1. 逐页面审核所有 `app/**/page.tsx` 的导航壳体（Sidebar / Header / ResponsiveLayout）与菜单活跃态。
2. 定位并修复「部门子菜单点击对应页面后无导航栏」类缺陷（即跳转目标页缺失导航壳体或布局断裂）。
3. 分析完整路由链路：菜单项 → 路径 → page.tsx → 活跃模块映射 → proxy/静态导出 → 跳转与返回，消除 404、错配、重复和死链。
4. 全局 UI/UX 组件与令牌统一：页面容器、标题层级、背景、卡片/按钮、响应式断点、加载态，形成唯一事实源。

## 查询类型
广度优先（Breadth-first）+ 深度链路分析：可拆为「页面壳体清单」「路由链路」「UI/UX 一致性」三条独立研究流，最后综合裁决。

## 子任务分配（并行 3 个 general-purpose 子代理）
- Agent A（页面壳体逐页审核）：枚举全部 `app/**/page.tsx`，逐页记录是否使用 ResponsiveLayout / showSidebar / showHeader / 裸 Sidebar / 自定义布局、是否含 h1、背景类、容器宽度，输出结构化矩阵 + 异常页清单。
- Agent B（路由链路与菜单映射）：枚举 `components/sidebar.tsx` menuItems、pathToModule、Header 的 router.push、全项目 `router.push`/`href`/`window.location`、next.config/proxy.ts/scripts/build-static-export.mjs，交叉比对实际路由，输出断裂/重复/错配清单。
- Agent C（UI/UX 与组件一致性）：检查 `lib/responsive-layout.ts`、`lib/design-tokens.ts`、`components/layout/*`、`components/mobile/mobile-layout.tsx`、全局样式与页面壳层差异，输出统一化改造方案与风险点。

## 信息检索策略
- 主要证据源为本地代码库（SSOT），以 `Grep`/`Glob`/`Read` 逐文件核验；辅以 `docs/YYC3-CCC-审核报告/` 与 `docs/logs/` 历史审计结论交叉验证。
- 微信公众号文章检索（`wechat-article-search`）针对 Next.js App Router 布局与导航一致性最佳实践作方法论补充；本项目为内部代码修复，外部资料仅作实现参考，不作为事实来源，且需与本地实测结果区分。
- 综合方式：三份清单交叉比对 → 定位根因 → 建立唯一导航配置源与统一页面壳 → 逐页修复 → 类型检查/单测/构建/运行时路由实测闭环。

## 验收标准
- 所有可达路由均 200 且保留完整导航栏（Sidebar + Header），活跃菜单项与 URL 一致。
- 路由映射与菜单配置单一事实源，无 404、无重复语义入口冲突、无孤立映射。
- UI/UX 壳层统一，type-check / lint / vitest / next build 全绿。
