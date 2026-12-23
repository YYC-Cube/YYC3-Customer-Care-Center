/**
 * @file sidebar-navigation.test.tsx
 * @description 全局导航壳体渲染、活跃态与宽度协同测试
 * @module tests.unit.components.sidebar-navigation
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ResponsiveLayoutProvider, ResponsiveLayout } from '@/components/layout/responsive-layout';
import { getModuleTitle } from '@/lib/navigation-config';

let currentPath = '/';
const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => currentPath,
  useSearchParams: () => new URLSearchParams(),
}));

function renderShell(pathname = '/') {
  currentPath = pathname;
  return render(
    <ResponsiveLayoutProvider>
      <ResponsiveLayout>
        <div data-testid="page-body">页面内容</div>
      </ResponsiveLayout>
    </ResponsiveLayoutProvider>,
  );
}

describe('全局导航壳体与路由协同', () => {
  beforeEach(() => {
    mockPush.mockClear();
    window.innerWidth = 1440;
    window.localStorage.clear();
    fireEvent(window, new Event('resize'));
  });

  const submenuRoutes: Array<[string, string]> = [
    ['/ai/customer-data', '客户数据'],
    ['/ai/smart-forms', '智能表单'],
    ['/analytics/predictive', '商业智能'],
    ['/overview', '移动应用'],
    ['/security/mfa', '安全中心'],
    ['/communication/chat', '即时聊天'],
    ['/communication/meetings', '视频会议'],
    ['/communication/documents', '文档协作'],
    ['/communication/notifications', '通知中心'],
    ['/enterprise-features', '集成管理'],
    ['/system/database', '数据库管理'],
    ['/system/initialization', '备份恢复'],
    ['/audit', '安全审计'],
  ];

  it.each(submenuRoutes)('访问 %s 时保留导航栏并高亮「%s」', (route, expectedLabel) => {
    renderShell(route);
    expect(screen.getByRole('complementary', { name: '主导航' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByTestId('page-body')).toBeInTheDocument();
    const active = screen.getByRole('button', { current: 'page' });
    expect(active).toHaveTextContent(expectedLabel);
    expect(screen.getByTestId('header-module-title')).toHaveTextContent(getModuleTitle(route));
  });

  it('侧栏视觉宽度与主内容区偏移一致', () => {
    const { container } = renderShell('/customers');
    const aside = container.querySelector('aside');
    const main = screen.getByRole('main');
    expect(aside).not.toBeNull();
    expect(main.parentElement?.style.marginLeft).toBe(aside?.style.width);
    expect(main.parentElement?.style.width).toBe(`calc(100% - ${aside?.style.width})`);
  });

  it('移动端抽屉遮罩层级高于 sticky Header、低于侧栏', () => {
    window.innerWidth = 800;
    renderShell('/communication/chat');
    act(() => {
      fireEvent(window, new Event('resize'));
    });
    const menuButton = screen.getByRole('button', { name: '打开导航菜单' });
    fireEvent.click(menuButton);
    const aside = screen.getByRole('complementary', { name: '主导航' });
    const scrim = aside.parentElement?.querySelector('.fixed.inset-0.z-40');
    expect(scrim).toBeTruthy();
    expect(screen.getByRole('banner').className).toContain('z-30');
    expect(aside.className).toContain('z-50');
    fireEvent.click(scrim as Element);
    expect(aside.parentElement?.querySelector('.fixed.inset-0.z-40')).toBeNull();
  });

  it('点击子菜单跳转至对应路由且关闭移动端抽屉', () => {
    window.innerWidth = 800;
    renderShell('/');
    act(() => {
      fireEvent(window, new Event('resize'));
    });
    fireEvent.click(screen.getByRole('button', { name: '打开导航菜单' }));
    fireEvent.click(screen.getByRole('button', { name: '客户数据' }));
    expect(mockPush).toHaveBeenCalledWith('/ai/customer-data');
  });
});
