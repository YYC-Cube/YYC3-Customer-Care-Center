/**
 * @file select.test.tsx
 * @description components/ui/select 交互测试（受控值 / 选项渲染 / 禁用 / 分组与分隔符）
 * @module tests.unit.components.ui.select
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function renderSelect(props: { value?: string; onValueChange?: (v: string) => void; disabled?: boolean } = {}) {
  const onChange = props.onValueChange ?? vi.fn();
  return {
    onChange,
    ...render(
      <Select value={props.value} onValueChange={onChange} disabled={props.disabled}>
        <SelectTrigger aria-label="框架选择">
          <SelectValue placeholder="请选择" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>前端</SelectLabel>
            <SelectItem value="react">React</SelectItem>
            <SelectItem value="vue">Vue</SelectItem>
            <SelectSeparator />
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>后端</SelectLabel>
            <SelectItem value="node">Node.js</SelectItem>
            <SelectItem value="python" disabled>
              Python
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>,
    ),
  };
}

describe('Select', () => {
  it('渲染触发器与占位符', () => {
    renderSelect();
    expect(screen.getByRole('combobox', { name: '框架选择' })).toBeInTheDocument();
    expect(screen.getByText('请选择')).toBeInTheDocument();
  });

  it('禁用时触发器不可交互', () => {
    renderSelect({ disabled: true });
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('受控模式显示当前值', async () => {
    renderSelect({ value: 'react' });
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('点击打开并选择选项触发 onValueChange', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelect();

    await user.click(screen.getByRole('combobox'));
    // 打开后面板渲染分组标签与选项
    expect(screen.getByRole('option', { name: 'Vue' })).toBeInTheDocument();
    expect(screen.getByText('前端')).toBeInTheDocument();

    await user.click(screen.getByRole('option', { name: 'Vue' }));
    expect(onChange).toHaveBeenCalledWith('vue');
  });

  it('禁用选项不可选中', async () => {
    const user = userEvent.setup();
    const { onChange } = renderSelect();

    await user.click(screen.getByRole('combobox'));
    const disabledOption = screen.getByRole('option', { name: 'Python' });
    expect(disabledOption).toHaveAttribute('aria-disabled', 'true');

    await user.click(disabledOption);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('键盘导航：Enter 打开，Escape 关闭', async () => {
    const user = userEvent.setup();
    renderSelect();

    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('option', { name: 'React' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('option', { name: 'React' })).not.toBeInTheDocument();
  });
});
