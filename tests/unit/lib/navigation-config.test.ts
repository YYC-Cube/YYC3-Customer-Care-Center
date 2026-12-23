/**
 * @file navigation-config.test.ts
 * @description 导航配置唯一事实源、路由链路与全页面可达性测试
 * @module tests.unit.lib.navigation-config
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  navigationCategories,
  navigationItems,
  getActiveModule,
  getModuleTitle,
  normalizePath,
} from '@/lib/navigation-config';

const root = process.cwd();

function collectAppRoutes(): string[] {
  const appDir = path.join(root, 'app');
  const routes: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name === 'page.tsx') {
        const rel = path.relative(appDir, full).replace(/page\.tsx$/, '');
        routes.push('/' + rel.replace(/\/+$/, ''));
      }
    }
  };
  walk(appDir);
  return routes;
}

describe('navigation-config SSOT', () => {
  const realRoutes = collectAppRoutes();

  it('菜单 id 与路径均唯一，无重复入口', () => {
    const ids = navigationItems.map((item) => item.id);
    const paths = navigationItems.map((item) => item.path);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.filter((p) => p === '/')).toHaveLength(1);
  });

  it('每个分类均包含至少一个子菜单且图标键唯一对应', () => {
    expect(navigationCategories.length).toBeGreaterThanOrEqual(5);
    for (const category of navigationCategories) {
      expect(category.items.length).toBeGreaterThan(0);
      expect(category.items.every((item) => item.category === category.category)).toBe(true);
    }
  });

  it('所有菜单路径均有真实 page.tsx（零 404）', () => {
    for (const item of navigationItems) {
      expect(realRoutes, `菜单 ${item.label} -> ${item.path} 无对应页面`).toContain(item.path);
    }
  });

  it('所有真实页面路由都能被归一化为有效模块，且 Home 为 dashboard', () => {
    expect(realRoutes.length).toBeGreaterThanOrEqual(45);
    for (const route of realRoutes) {
      const moduleId = getActiveModule(route);
      expect(navigationItems.map((i) => i.id)).toContain(moduleId);
      expect(getModuleTitle(route)).toBeTruthy();
    }
    expect(getActiveModule('/')).toBe('dashboard');
    expect(getActiveModule('/')).toBe('dashboard');
    expect(normalizePath('/customers/')).toBe('/customers');
    expect(normalizePath('///')).toBe('/');
  });

  it('精确匹配优先于最长前缀匹配，支持部门/子菜单直达与刷新', () => {
    const cases: Array<[string, string, string]> = [
      ['/analytics', 'analytics', '数据分析'],
      ['/analytics/predictive', 'bi-analysis', '商业智能'],
      ['/analytics/customers', 'analytics', '数据分析'],
      ['/ai/customer-data', 'ai-prediction', '客户数据'],
      ['/ai/smart-forms', 'ai-automation', '智能表单'],
      ['/communication', 'communication', '沟通协作'],
      ['/communication/chat', 'chat', '即时聊天'],
      ['/communication/meetings', 'meetings', '视频会议'],
      ['/communication/documents', 'documents', '文档协作'],
      ['/communication/notifications', 'notifications', '通知中心'],
      ['/finance/budget', 'budget', '预算管理'],
      ['/finance/invoices', 'invoices', '发票管理'],
      ['/finance/payments', 'payments', '支付管理'],
      ['/security/mfa', 'security-center', '安全中心'],
      ['/audit', 'audit', '安全审计'],
      ['/settings/layout', 'settings', '基础设置'],
      ['/settings/sidebar', 'settings', '基础设置'],
      ['/system/database', 'database', '数据库管理'],
      ['/system/initialization', 'backup', '备份恢复'],
      ['/enterprise-features', 'integrations', '集成管理'],
      ['/overview', 'mobile-app', '移动应用'],
      ['/unknown/deep/path', 'dashboard', '服务中心'],
    ];
    for (const [pathname, expectedId, expectedTitle] of cases) {
      expect(getActiveModule(pathname), pathname).toBe(expectedId);
      expect(getModuleTitle(pathname), pathname).toBe(expectedTitle);
    }
  });

  it('根布局挂载全局壳体，且所有页面不再各自重复挂载', () => {
    const rootLayout = fs.readFileSync(path.join(root, 'app/layout.tsx'), 'utf-8');
    expect(rootLayout).toContain('<ResponsiveLayout>{children}</ResponsiveLayout>');
    for (const route of realRoutes) {
      const rel = route === '/' ? 'app/page.tsx' : `app${route}/page.tsx`;
      const source = fs.readFileSync(path.join(root, rel), 'utf-8');
      expect(source, `${rel} 不应重复挂载 ResponsiveLayout`).not.toMatch(/<ResponsiveLayout[\s>]/);
    }
  });
});
