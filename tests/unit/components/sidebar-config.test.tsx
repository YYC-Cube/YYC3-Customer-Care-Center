/**
 * @file sidebar-config.test.tsx
 * @description 侧边栏行为配置与全局 layout-config 同源联动测试
 * @module tests.unit.components.sidebar-config
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ResponsiveLayoutProvider } from '@/components/layout/responsive-layout';
import { SidebarConfig } from '@/components/sidebar-config';
import { PageSkeleton } from '@/components/layout/page-skeleton';
import { defaultLayoutConfig } from '@/lib/responsive-layout';

describe('SidebarConfig（单一配置源）', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  const renderConfig = () => render(
    <ResponsiveLayoutProvider>
      <SidebarConfig />
    </ResponsiveLayoutProvider>,
  );

  it('快速配置写入 layout-config 并即时同步行为模式', () => {
    renderConfig();
    expect(screen.getByRole('combobox').textContent).toContain('智能模式');
    fireEvent.click(screen.getByRole('button', { name: '简洁模式' }));
    const stored = JSON.parse(window.localStorage.getItem('layout-config') || '{}');
    expect(stored.sidebar.autoCollapse).toBe(false);
    expect(stored.sidebar.hoverExpand).toBe(false);
    expect(screen.getByRole('combobox').textContent).toContain('手动模式');

    fireEvent.click(screen.getByRole('button', { name: '始终展开' }));
    expect(screen.getByRole('combobox').textContent).toContain('始终展开');
  });

  it('恢复默认回到设计令牌默认值', () => {
    renderConfig();
    fireEvent.click(screen.getByRole('button', { name: '简洁模式' }));
    fireEvent.click(screen.getByRole('button', { name: '恢复默认' }));
    const stored = JSON.parse(window.localStorage.getItem('layout-config') || '{}');
    expect(stored.sidebar.width).toEqual(defaultLayoutConfig.sidebar.width);
    expect(stored.sidebar.mobileBreakpoint).toBe(defaultLayoutConfig.sidebar.mobileBreakpoint);
  });

  it('自动收缩开关与悬停展开开关联动配置', () => {
    renderConfig();
    const switches = screen.getAllByRole('switch');
    expect(switches.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(switches[0]);
    let stored = JSON.parse(window.localStorage.getItem('layout-config') || '{}');
    expect(stored.sidebar.autoCollapse).toBe(false);
    fireEvent.click(switches[0]);
    stored = JSON.parse(window.localStorage.getItem('layout-config') || '{}');
    expect(stored.sidebar.autoCollapse).toBe(true);
    fireEvent.click(switches[1]);
    stored = JSON.parse(window.localStorage.getItem('layout-config') || '{}');
    expect(stored.sidebar.hoverExpand).toBe(false);
  });
});

describe('PageSkeleton', () => {
  it('渲染可访问加载状态', () => {
    render(<PageSkeleton />);
    expect(screen.getByRole('status', { name: '页面加载中' })).toBeInTheDocument();
  });
});
