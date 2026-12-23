/**
 * @file checkbox.test.tsx
 * @description components/ui/checkbox 交互测试（三态 / 受控切换 / 禁用 / ref indeterminate）
 * @module tests.unit.components.ui.checkbox
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, vi } from 'vitest';
import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Checkbox } from '@/components/ui/checkbox';

describe('Checkbox', () => {
  it('默认未选中', () => {
    render(<Checkbox aria-label="同步" />);
    const cb = screen.getByRole('checkbox', { name: '同步' });
    expect(cb).not.toBeChecked();
    expect(cb).toHaveAttribute('aria-checked', 'false');
  });

  it('checked 受控显示选中', () => {
    render(<Checkbox aria-label="x" checked readOnly />);
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
  });

  it('indeterminate 态 aria-checked=mixed 且 DOM 未选中', () => {
    render(<Checkbox aria-label="批量" checked="indeterminate" readOnly />);
    const cb = screen.getByRole('checkbox');
    expect(cb).toHaveAttribute('aria-checked', 'mixed');
    expect(cb).not.toBeChecked();
  });

  it('点击触发 onCheckedChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="订阅" onCheckedChange={onChange} />);

    await user.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('禁用时不可交互', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox aria-label="锁定" disabled onCheckedChange={onChange} />);

    const cb = screen.getByRole('checkbox');
    expect(cb).toBeDisabled();
    await user.click(cb);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ref 可设置 DOM indeterminate（批量操作依赖）', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox ref={ref} aria-label="ref 测试" />);

    ref.current!.indeterminate = true;
    expect(ref.current!.indeterminate).toBe(true);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });
});
