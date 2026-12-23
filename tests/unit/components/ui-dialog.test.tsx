/**
 * @file dialog.test.tsx
 * @description components/ui/dialog 交互测试（开关 / Overlay / Close / Footer / 受控模式）
 * @module tests.unit.components.ui.dialog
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

describe('Dialog', () => {
  it('Trigger 点击打开内容', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>打开设置</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>系统设置</DialogTitle>
            <DialogDescription>修改基础偏好</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <button type="button">关闭</button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.queryByText('系统设置')).not.toBeInTheDocument();
    await user.click(screen.getByText('打开设置'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('系统设置')).toBeInTheDocument();
    expect(screen.getByText('修改基础偏好')).toBeInTheDocument();
  });

  it('DialogClose 点击关闭', async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>确认操作</DialogTitle>
          <DialogFooter>
            <DialogClose asChild>
              <button type="button">取消</button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByText('取消'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('Escape 键关闭对话框', async () => {
    const user = userEvent.setup();
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Esc 测试</DialogTitle>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('受控模式：open 属性驱动', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Dialog open={false} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>受控对话框</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.queryByText('受控对话框')).not.toBeInTheDocument();

    rerender(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>受控对话框</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByText('受控对话框')).toBeInTheDocument();
  });

  it('data-slot 语义标记', async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>开</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>标记</DialogTitle>
            <DialogDescription>描述</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByText('开'));

    expect(document.querySelector('[data-slot="dialog-content"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="dialog-header"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="dialog-title"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="dialog-description"]')).toBeInTheDocument();
  });
});
