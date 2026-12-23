/**
 * @file switch.test.tsx
 * @description components/ui/switch 交互测试（受控/非受控切换 / 禁用 / 键盘操作）
 * @module tests.unit.components.ui.switch
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Switch } from '@/components/ui/switch';

describe('Switch', () => {
  it('渲染为 switch 角色且默认未选中', () => {
    render(<Switch aria-label="通知开关" />);
    const sw = screen.getByRole('switch', { name: '通知开关' });
    expect(sw).toBeInTheDocument();
    expect(sw).not.toBeChecked();
  });

  it('checked 属性受控显示选中态', () => {
    render(<Switch aria-label="x" checked onCheckedChange={() => {}} />);
    expect(screen.getByRole('switch')).toBeChecked();
  });

  it('点击触发 onCheckedChange(true)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="开关" onCheckedChange={onChange} />);

    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('已选中时点击触发 onCheckedChange(false)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="开关" defaultChecked onCheckedChange={onChange} />);

    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('禁用时无交互响应', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="禁用开关" disabled onCheckedChange={onChange} />);

    const sw = screen.getByRole('switch');
    expect(sw).toBeDisabled();
    await user.click(sw);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('Space 键切换状态', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="键盘开关" onCheckedChange={onChange} />);

    const sw = screen.getByRole('switch');
    sw.focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
