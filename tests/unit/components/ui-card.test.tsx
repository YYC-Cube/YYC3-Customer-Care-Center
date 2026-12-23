/**
 * @file card.test.tsx
 * @description components/ui/card 全子组件渲染测试（Header/Title/Description/Action/Content/Footer）
 * @module tests.unit.components.ui.card
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

describe('Card', () => {
  it('渲染全部子组件组合', () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>季度报表</CardTitle>
          <CardDescription>2026 年 Q4 客户数据分析</CardDescription>
          <CardAction>
            <button type="button">导出</button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p>内容区域</p>
        </CardContent>
        <CardFooter>
          <span>页脚区域</span>
        </CardFooter>
      </Card>,
    );

    expect(screen.getByTestId('card')).toBeInTheDocument();
    expect(screen.getByText('季度报表')).toBeInTheDocument();
    expect(screen.getByText('2026 年 Q4 客户数据分析')).toBeInTheDocument();
    expect(screen.getByText('导出')).toBeInTheDocument();
    expect(screen.getByText('内容区域')).toBeInTheDocument();
    expect(screen.getByText('页脚区域')).toBeInTheDocument();
  });

  it('data-slot 语义标记正确', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>T</CardTitle>
          <CardDescription>D</CardDescription>
          <CardAction>A</CardAction>
        </CardHeader>
        <CardContent>C</CardContent>
        <CardFooter>F</CardFooter>
      </Card>,
    );

    expect(document.querySelector('[data-slot="card"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card-header"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card-title"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card-description"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card-action"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card-content"]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="card-footer"]')).toBeInTheDocument();
  });

  it('独立渲染各子组件', () => {
    render(
      <div>
        <CardTitle>独立标题</CardTitle>
        <CardDescription>独立描述</CardDescription>
        <CardContent>独立内容</CardContent>
        <CardFooter>独立页脚</CardFooter>
      </div>,
    );
    expect(screen.getByText('独立标题')).toBeInTheDocument();
    expect(screen.getByText('独立描述')).toBeInTheDocument();
    expect(screen.getByText('独立内容')).toBeInTheDocument();
    expect(screen.getByText('独立页脚')).toBeInTheDocument();
  });
});
