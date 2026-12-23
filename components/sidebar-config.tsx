/**
 * @file sidebar-config.tsx
 * @description 侧边栏行为配置：直接写入全局 layout-config（与布局设置页同源）
 * @module components.sidebar-config
 * @author YYC³ Team
 * @version 2.0.0
 * @created 2026-01-23
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

'use client';

import { useState, useEffect } from 'react';
import { Settings, Monitor, Smartphone, Tablet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useLayoutContext } from '@/components/layout/responsive-layout';
import { defaultLayoutConfig, type LayoutConfig } from '@/lib/responsive-layout';

interface SidebarConfigProps {
  onConfigChange?: (config: LayoutConfig) => void
}

type Behavior = 'smart' | 'manual' | 'always-expanded' | 'always-collapsed';

function toBehavior(config: LayoutConfig): Behavior {
  const { autoCollapse, hoverExpand, width } = config.sidebar;
  if (autoCollapse && hoverExpand) return 'smart';
  if (!autoCollapse && !hoverExpand) return 'manual';
  if (hoverExpand && !autoCollapse) return 'always-expanded';
  return 'always-collapsed';
}

function applyBehavior(config: LayoutConfig, behavior: Behavior): LayoutConfig {
  const sidebar = { ...config.sidebar };
  switch (behavior) {
  case 'smart':
    sidebar.autoCollapse = true;
    sidebar.hoverExpand = true;
    break;
  case 'manual':
    sidebar.autoCollapse = false;
    sidebar.hoverExpand = false;
    break;
  case 'always-expanded':
    sidebar.autoCollapse = false;
    sidebar.hoverExpand = true;
    sidebar.width = { expanded: defaultLayoutConfig.sidebar.width.expanded, collapsed: defaultLayoutConfig.sidebar.width.expanded };
    break;
  case 'always-collapsed':
    sidebar.autoCollapse = true;
    sidebar.hoverExpand = false;
    sidebar.width = { expanded: defaultLayoutConfig.sidebar.width.collapsed, collapsed: defaultLayoutConfig.sidebar.width.collapsed };
    break;
  }
  return { ...config, sidebar };
}

export function SidebarConfig({ onConfigChange }: SidebarConfigProps) {
  const { layoutConfig, updateLayoutConfig, isMobile } = useLayoutContext();
  const [currentScreenSize, setCurrentScreenSize] = useState<'mobile' | 'desktop'>('desktop');

  useEffect(() => {
    const checkScreenSize = () => {
      setCurrentScreenSize(window.innerWidth < layoutConfig.sidebar.mobileBreakpoint ? 'mobile' : 'desktop');
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [layoutConfig.sidebar.mobileBreakpoint]);

  const commit = (next: LayoutConfig) => {
    updateLayoutConfig(next);
    onConfigChange?.(next);
  };

  const patchSidebar = (patch: Partial<LayoutConfig['sidebar']>) => {
    commit({ ...layoutConfig, sidebar: { ...layoutConfig.sidebar, ...patch } });
  };

  const behavior = toBehavior(layoutConfig);

  const getScreenIcon = (size: string) => {
    switch (size) {
    case 'mobile': return <Smartphone className="h-4 w-4" />;
    case 'tablet': return <Tablet className="h-4 w-4" />;
    default: return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>侧边栏行为配置</span>
        </CardTitle>
        <CardDescription>与「基础设置」共享同一布局配置源，修改即时生效</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
          <div className="flex items-center space-x-2">
            {getScreenIcon(currentScreenSize)}
            <span className="font-medium">当前屏幕: {currentScreenSize}（抽屉模式：{isMobile ? '开启' : '关闭'}）</span>
          </div>
          <Badge variant="outline">{typeof window !== 'undefined' ? window.innerWidth : 0}px</Badge>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">行为模式</label>
          <Select
            value={behavior}
            onValueChange={(value: Behavior) => commit(applyBehavior(layoutConfig, value))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="smart">智能模式 - 悬停展开与自动收缩</SelectItem>
              <SelectItem value="manual">手动模式 - 仅响应用户操作</SelectItem>
              <SelectItem value="always-expanded">始终展开</SelectItem>
              <SelectItem value="always-collapsed">始终收缩</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <label className="text-sm font-medium">自动收缩</label>
            <p className="text-xs text-neutral-500">无操作时自动收缩侧边栏</p>
          </div>
          <Switch
            checked={layoutConfig.sidebar.autoCollapse}
            onCheckedChange={(checked) => patchSidebar({ autoCollapse: checked })}
          />
        </div>

        {layoutConfig.sidebar.autoCollapse && (
          <div className="space-y-3">
            <label className="text-sm font-medium">收缩延迟: {layoutConfig.sidebar.collapseDelay / 1000}秒</label>
            <Slider
              value={[layoutConfig.sidebar.collapseDelay]}
              onValueChange={([value]) => patchSidebar({ collapseDelay: value })}
              min={1000}
              max={30000}
              step={1000}
              className="w-full"
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <label className="text-sm font-medium">悬停展开</label>
            <p className="text-xs text-neutral-500">鼠标悬停收缩态侧栏时自动展开，且内容区同步避让</p>
          </div>
          <Switch
            checked={layoutConfig.sidebar.hoverExpand}
            onCheckedChange={(checked) => patchSidebar({ hoverExpand: checked })}
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">响应式断点（移动端抽屉）: {layoutConfig.sidebar.mobileBreakpoint}px</label>
          <Slider
            value={[layoutConfig.sidebar.mobileBreakpoint]}
            onValueChange={([value]) => patchSidebar({ mobileBreakpoint: value })}
            min={640}
            max={1280}
            step={64}
            className="w-full"
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">快速配置</label>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => commit(applyBehavior(layoutConfig, 'smart'))}>高效模式</Button>
            <Button variant="outline" size="sm" onClick={() => commit(applyBehavior(layoutConfig, 'manual'))}>简洁模式</Button>
            <Button variant="outline" size="sm" onClick={() => commit(applyBehavior(layoutConfig, 'always-expanded'))}>始终展开</Button>
            <Button variant="outline" size="sm" onClick={() => commit(defaultLayoutConfig)}>恢复默认</Button>
          </div>
        </div>

        <div className="p-3 bg-primary-50 rounded-lg">
          <h4 className="text-sm font-medium text-primary-900 mb-2">当前配置预览</h4>
          <div className="text-xs text-primary-700 space-y-1">
            <p>• 行为模式: {behavior}</p>
            <p>• 自动收缩: {layoutConfig.sidebar.autoCollapse ? `开启 (${layoutConfig.sidebar.collapseDelay / 1000}秒后)` : '关闭'}</p>
            <p>• 悬停展开: {layoutConfig.sidebar.hoverExpand ? '开启' : '关闭'}</p>
            <p>• 侧栏宽度: {layoutConfig.sidebar.width.expanded} / {layoutConfig.sidebar.width.collapsed}px</p>
            <p>• 移动端断点: {layoutConfig.sidebar.mobileBreakpoint}px</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
