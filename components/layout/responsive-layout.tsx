/**
 * @file responsive-layout.tsx
 * @description 全局响应式布局：Provider + 主壳体（导航 / 头部 / 内容区）
 * @module components.layout.responsive-layout
 * @author YYC³ Team
 * @version 3.0.0
 * @created 2026-01-23
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

'use client';

import type React from 'react';
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import {
  useResponsiveLayout,
  normalizeLayoutConfig,
  loadStoredLayoutConfig,
  getSidebarOffset,
  type LayoutConfig,
} from '@/lib/responsive-layout';
import { getActiveModule } from '@/lib/navigation-config';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { cn } from '@/lib/utils';

type ContentStyles = ReturnType<typeof useResponsiveLayout>['getContentStyles'] extends () => infer T ? T : never;

interface LayoutContextType {
  activeModule: string
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  isVisuallyCollapsed: boolean
  effectiveSidebarWidth: number
  isHovered: boolean
  setIsHovered: (hovered: boolean) => void
  isPinned: boolean
  setIsPinned: (pinned: boolean) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  layoutConfig: LayoutConfig
  updateLayoutConfig: (config: Partial<LayoutConfig>) => void
  getContentStyles: () => ContentStyles
}

const LayoutContext = createContext<LayoutContextType | undefined>(undefined);

export function useLayoutContext() {
  const context = useContext(LayoutContext);
  if (!context) {
    throw new Error('useLayoutContext must be used within a ResponsiveLayoutProvider');
  }
  return context;
}

/**
 * 可选读取布局上下文：未包裹 Provider 时返回 undefined，
 * 供移动端布局等「可独立使用」的组件复用统一状态机而不抛错。
 */
export function useOptionalLayoutContext() {
  return useContext(LayoutContext);
}

/** 深度合并布局配置（保留未修改的嵌套字段） */
function mergeLayoutConfig(prev: LayoutConfig, patch: Partial<LayoutConfig>): LayoutConfig {
  return normalizeLayoutConfig({
    ...prev,
    ...patch,
    sidebar: { ...prev.sidebar, ...patch.sidebar, width: { ...prev.sidebar.width, ...patch.sidebar?.width } },
    header: { ...prev.header, ...patch.header },
    content: { ...prev.content, ...patch.content, padding: { ...prev.content.padding, ...patch.content?.padding } },
    grid: {
      ...prev.grid,
      ...patch.grid,
      columns: { ...prev.grid.columns, ...patch.grid?.columns },
      gap: { ...prev.grid.gap, ...patch.grid?.gap },
    },
  });
}

interface ResponsiveLayoutProviderProps {
  children: React.ReactNode
  initialConfig?: Partial<LayoutConfig>
}

export function ResponsiveLayoutProvider({ children, initialConfig }: ResponsiveLayoutProviderProps) {
  const pathname = usePathname() || '/';
  const [layoutConfig, setLayoutConfig] = useState<LayoutConfig>(() => normalizeLayoutConfig(initialConfig));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  // 客户端挂载后恢复用户配置（localStorage 在设置页写入）
  useEffect(() => {
    const stored = loadStoredLayoutConfig();
    if (initialConfig) setLayoutConfig(mergeLayoutConfig(stored, initialConfig));
    else setLayoutConfig(stored);
  }, [initialConfig]);

  // 所有响应式判定只调用一次 Hook，配置来源唯一
  const { isMobile, isTablet, isDesktop, getContentStyles } = useResponsiveLayout(layoutConfig);

  // 移动端进入抽屉模式时关闭侧栏并清除桌面悬停态
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
      setIsHovered(false);
    }
  }, [isMobile]);

  const updateLayoutConfig = useCallback((config: Partial<LayoutConfig>) => {
    setLayoutConfig((prev) => {
      const next = mergeLayoutConfig(prev, config);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('layout-config', JSON.stringify(next));
      }
      return next;
    });
  }, []);

  // 活跃模块由当前 URL 唯一推导，支持直接访问、前进/后退与刷新
  const activeModule = useMemo(() => getActiveModule(pathname), [pathname]);

  // 空闲自动收缩（受 layout-config 的 autoCollapse / collapseDelay 控制）
  useEffect(() => {
    const { autoCollapse, collapseDelay } = layoutConfig.sidebar;
    if (!autoCollapse || sidebarCollapsed || isPinned || isHovered) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const schedule = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setSidebarCollapsed(true), Math.max(1000, collapseDelay));
    };
    schedule();
    window.addEventListener('mousemove', schedule, { passive: true });
    window.addEventListener('keydown', schedule);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('mousemove', schedule);
      window.removeEventListener('keydown', schedule);
    };
  }, [layoutConfig.sidebar.autoCollapse, layoutConfig.sidebar.collapseDelay, sidebarCollapsed, isPinned, isHovered]);

  // 侧栏视觉宽度与内容区偏移共用同一计算，消除悬停展开时的遮挡
  const isVisuallyCollapsed = !isMobile && sidebarCollapsed && !isHovered;
  const effectiveSidebarWidth = getSidebarOffset(isMobile, isVisuallyCollapsed, layoutConfig);

  const value: LayoutContextType = {
    activeModule,
    sidebarCollapsed, setSidebarCollapsed,
    isVisuallyCollapsed, effectiveSidebarWidth,
    isHovered, setIsHovered,
    isPinned, setIsPinned,
    sidebarOpen, setSidebarOpen,
    isMobile, isTablet, isDesktop,
    layoutConfig, updateLayoutConfig,
    getContentStyles,
  };

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}

interface ResponsiveLayoutProps {
  children: React.ReactNode
  showSidebar?: boolean
  showHeader?: boolean
  className?: string
}

export function ResponsiveLayout({
  children,
  showSidebar = true,
  showHeader = true,
  className,
}: ResponsiveLayoutProps) {
  const {
    sidebarOpen, setSidebarOpen,
    isMobile, layoutConfig, effectiveSidebarWidth,
  } = useLayoutContext();

  const showHeaderThisViewport = showHeader && (layoutConfig.header.showOnMobile || !isMobile);

  return (
    <div className={cn('min-h-screen bg-background', className)}>
      {showSidebar && (
        <>
          <Sidebar />
          {/* 移动端遮罩：层级高于 sticky Header（z-30），低于抽屉（z-50） */}
          {isMobile && sidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/50"
              aria-hidden="true"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </>
      )}

      {/* 主区域：宽度 = 100% - 侧栏视觉宽度，避免悬停展开或抽屉态遮挡 */}
      <div
        className="min-h-screen transition-[margin,width] duration-300 ease-in-out"
        style={{
          marginLeft: showSidebar ? `${effectiveSidebarWidth}px` : 0,
          width: showSidebar ? `calc(100% - ${effectiveSidebarWidth}px)` : '100%',
        }}
      >
        {showHeaderThisViewport && (
          <Header
            height={layoutConfig.header.height}
            sticky={layoutConfig.header.sticky}
            showOnMobile={layoutConfig.header.showOnMobile}
            onMenuClick={showSidebar && isMobile ? () => setSidebarOpen(true) : undefined}
          />
        )}

        {/* 页面内边距由各页面根节点统一提供，避免双层 padding；背景铺满首屏 */}
        <main
          className="w-full"
          style={{
            maxWidth: layoutConfig.content.centered ? `${layoutConfig.content.maxWidth}px` : '100%',
            margin: layoutConfig.content.centered ? '0 auto' : '0',
            minHeight: `calc(100vh - ${layoutConfig.header.height}px)`,
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
