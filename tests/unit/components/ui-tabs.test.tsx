/**
 * @file tabs.test.tsx
 * @description components/ui/tabs 交互测试（tab 切换 / 键盘导航 / 受控模式）
 * @module tests.unit.components.ui.tabs
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function ControlledTabs() {
  const [tab, setTab] = useState('overview');
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList aria-label="视图切换">
        <TabsTrigger value="overview">总览</TabsTrigger>
        <TabsTrigger value="detail">明细</TabsTrigger>
        <TabsTrigger value="stats" disabled>
          统计
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview">总览内容</TabsContent>
      <TabsContent value="detail">明细内容</TabsContent>
      <TabsContent value="stats">统计内容</TabsContent>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('渲染 tablist 与全部 tab', () => {
    render(<ControlledTabs />);
    expect(screen.getByRole('tablist', { name: '视图切换' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '总览' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '明细' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '统计' })).toBeInTheDocument();
  });

  it('默认激活第一个 tab 并显示对应内容', () => {
    render(<ControlledTabs />);
    expect(screen.getByRole('tab', { name: '总览' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('总览内容')).toBeInTheDocument();
    expect(screen.queryByText('明细内容')).not.toBeInTheDocument();
  });

  it('点击切换 tab 激活对应面板', async () => {
    const user = userEvent.setup();
    render(<ControlledTabs />);

    await user.click(screen.getByRole('tab', { name: '明细' }));
    expect(screen.getByRole('tab', { name: '明细' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('明细内容')).toBeInTheDocument();
    expect(screen.queryByText('总览内容')).not.toBeInTheDocument();
  });

  it('禁用 tab 不可激活', async () => {
    const user = userEvent.setup();
    render(<ControlledTabs />);

    const disabled = screen.getByRole('tab', { name: '统计' });
    expect(disabled).toBeDisabled();

    await user.click(disabled);
    expect(disabled).toHaveAttribute('aria-selected', 'false');
    expect(screen.queryByText('统计内容')).not.toBeInTheDocument();
  });

  it('键盘 ArrowRight 循环聚焦切换', async () => {
    const user = userEvent.setup();
    render(<ControlledTabs />);

    const first = screen.getByRole('tab', { name: '总览' });
    first.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: '明细' })).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(screen.getByText('明细内容')).toBeInTheDocument();
  });
});

describe('Tabs 非受控模式', () => {
  it('defaultValue 生效且点击可切换', async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">内容A</TabsContent>
        <TabsContent value="b">内容B</TabsContent>
      </Tabs>,
    );

    expect(screen.getByText('内容A')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'B' }));
    expect(screen.getByText('内容B')).toBeInTheDocument();
  });
});
