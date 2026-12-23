/**
 * @file header-interactions.test.tsx
 * @description Header 搜索/主题/通知/菜单等交互逻辑与操作一致性测试
 * @module tests.unit.components.header-interactions
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '@/components/header';
import { ThemeProvider } from '@/components/theme-provider';

let currentPath = '/';
const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: vi.fn(), prefetch: vi.fn(), back: vi.fn() }),
  usePathname: () => currentPath,
  useSearchParams: () => new URLSearchParams(),
}));

function renderHeader() {
  return render(
    <ThemeProvider defaultTheme="light" enableSystem={false}>
      <Header onMenuClick={vi.fn()} />
    </ThemeProvider>,
  );
}

describe('Header 操作逻辑统一', () => {
  beforeEach(() => {
    mockPush.mockClear();
    currentPath = '/';
    window.localStorage.clear();
  });

  it('搜索建议来自导航唯一事实源，选中后真实跳转', () => {
    renderHeader();
    const input = screen.getByRole('searchbox', { name: '搜索导航功能' });
    fireEvent.change(input, { target: { value: '客户数据' } });
    const option = screen.getByRole('option', { name: /客户数据/ });
    fireEvent.mouseDown(option);
    expect(mockPush).toHaveBeenCalledWith('/ai/customer-data');
  });

  it('搜索表单回车跳转到首个匹配项', () => {
    renderHeader();
    const input = screen.getByRole('searchbox', { name: '搜索导航功能' });
    fireEvent.change(input, { target: { value: '/security/mfa' } });
    fireEvent.submit(input.closest('form') as HTMLFormElement);
    expect(mockPush).toHaveBeenCalledWith('/security/mfa');
  });

  it('深色主题切换持久化到 yyc3-theme', () => {
    renderHeader();
    const toggle = screen.getByRole('button', { name: '切换深色模式' });
    fireEvent.click(toggle);
    expect(window.localStorage.getItem('yyc3-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: '切换浅色模式' }));
    expect(window.localStorage.getItem('yyc3-theme')).toBe('light');
  });

  it('在线客服、通知中心与用户菜单均执行真实路由跳转', async () => {
    const user = userEvent.setup();
    renderHeader();
    await user.click(screen.getByRole('button', { name: '在线客服' }));
    expect(mockPush).toHaveBeenCalledWith('/communication/chat');

    await user.click(screen.getByRole('button', { name: '通知中心' }));
    await user.click(await screen.findByText('查看所有通知'));
    expect(mockPush).toHaveBeenCalledWith('/communication/notifications');

    await user.click(screen.getByRole('button', { name: '用户菜单' }));
    await user.click(await screen.findByText('帮助支持'));
    expect(mockPush).toHaveBeenCalledWith('/docs/api');
  });

  it('退出登录仅清理会话数据并保留布局与主题配置', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('layout-config', '{}');
    window.localStorage.setItem('yyc3-theme', 'dark');
    window.localStorage.setItem('session-token', 'secret');
    renderHeader();
    await user.click(screen.getByRole('button', { name: '用户菜单' }));
    await user.click(await screen.findByText('退出登录'));
    expect(window.localStorage.getItem('layout-config')).toBe('{}');
    expect(window.localStorage.getItem('yyc3-theme')).toBe('dark');
    expect(window.localStorage.getItem('session-token')).toBeNull();
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('刷新与全屏按钮可安全触发', () => {
    renderHeader();
    expect(() => fireEvent.click(screen.getByRole('button', { name: '刷新页面' }))).not.toThrow();
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: '全屏' }));
    });
    expect(screen.getByRole('button', { name: '全屏' })).toBeInTheDocument();
  });
});
