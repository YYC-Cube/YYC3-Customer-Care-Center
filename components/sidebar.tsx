/**
 * @file sidebar.tsx
 * @description 全局侧栏导航：分类菜单 / 子菜单与活跃态由 navigation-config 单一源驱动
 * @module components.sidebar
 * @author YYC³ Team
 * @version 3.0.0
 * @created 2026-01-23
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useLayoutContext } from '@/components/layout/responsive-layout';
import { navigationCategories, type NavigationColor } from '@/lib/navigation-config';
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Target,
  Users,
  CheckSquare,
  FileCheck,
  Zap,
  DollarSign,
  CreditCard,
  Receipt,
  Banknote,
  MessageSquare,
  Video,
  FileImage,
  Bell,
  Brain,
  TrendingUp,
  Bot,
  Settings,
  Shield,
  ShieldCheck,
  Database,
  Puzzle,
  HardDrive,
  ChevronLeft,
  ChevronRight,
  Pin,
  PinOff,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';

/** 图标注册表：导航配置只存语义键，组件层负责映射到图标 */
const navigationIcons: Record<string, LucideIcon> = {
  LayoutDashboard,
  BarChart3,
  FileText,
  Target,
  Users,
  CheckSquare,
  FileCheck,
  Zap,
  DollarSign,
  CreditCard,
  Receipt,
  Banknote,
  MessageSquare,
  Video,
  FileImage,
  Bell,
  Brain,
  TrendingUp,
  Bot,
  Settings,
  Shield,
  ShieldCheck,
  Database,
  Puzzle,
  HardDrive,
  Smartphone,
};

interface SidebarProps {
  /** 可选覆盖：默认由当前 URL 从 navigation-config 推导 */
  activeModule?: string
  className?: string
}

export function Sidebar({ activeModule, className }: SidebarProps) {
  const router = useRouter();
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    activeModule: contextActiveModule,
    isVisuallyCollapsed,
    effectiveSidebarWidth,
    isHovered,
    setIsHovered,
    isPinned,
    setIsPinned,
    isMobile,
    sidebarCollapsed,
    setSidebarCollapsed,
    layoutConfig,
    sidebarOpen,
    setSidebarOpen,
  } = useLayoutContext();

  const active = activeModule ?? contextActiveModule;

  const handleNavigation = (path: string) => {
    router.push(path);
    if (isMobile) setSidebarOpen(false);
  };

  const handleLogoClick = () => {
    router.push('/');
    if (isMobile) setSidebarOpen(false);
  };

  const toggleCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
    setIsPinned(false);
    setIsHovered(false);
  };

  const togglePin = () => {
    const nextPinned = !isPinned;
    setIsPinned(nextPinned);
    setSidebarCollapsed(!nextPinned);
    setIsHovered(false);
  };

  const handleMouseEnter = () => {
    if (isMobile) return;
    if (collapseTimerRef.current) {
      clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    if (layoutConfig.sidebar.hoverExpand && sidebarCollapsed && !isPinned) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (isMobile || isPinned || !isHovered) return;
    if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    collapseTimerRef.current = setTimeout(() => {
      collapseTimerRef.current = null;
      setIsHovered(false);
    }, 300);
  };

  useEffect(() => () => {
    if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
  }, []);

  const getColorClasses = (color: NavigationColor | string) => {
    const colorMap = {
      blue: {
        border: 'border-l-primary-500',
        bg: 'bg-primary-50 dark:bg-primary-900/20',
        text: 'text-primary-700 dark:text-primary-300',
        hover: 'hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-l-primary-500',
        collapsedBg: 'bg-primary-100 dark:bg-primary-900/30',
        collapsedBorder: 'border-l-4 border-l-primary-500',
        iconColor: 'text-primary-600 dark:text-primary-400',
      },
      purple: {
        border: 'border-l-accent-500',
        bg: 'bg-accent-50 dark:bg-accent-900/20',
        text: 'text-accent-700 dark:text-accent-300',
        hover: 'hover:bg-accent-50 dark:hover:bg-accent-900/20 hover:border-l-accent-500',
        collapsedBg: 'bg-accent-100 dark:bg-accent-900/30',
        collapsedBorder: 'border-l-4 border-l-accent-500',
        iconColor: 'text-accent-600 dark:text-accent-400',
      },
      green: {
        border: 'border-l-success-500',
        bg: 'bg-success-50 dark:bg-success-900/20',
        text: 'text-success-700 dark:text-success-300',
        hover: 'hover:bg-success-50 dark:hover:bg-success-900/20 hover:border-l-success-500',
        collapsedBg: 'bg-success-100 dark:bg-success-900/30',
        collapsedBorder: 'border-l-4 border-l-success-500',
        iconColor: 'text-success-600 dark:text-success-400',
      },
      orange: {
        border: 'border-l-warning-500',
        bg: 'bg-warning-50 dark:bg-warning-900/20',
        text: 'text-warning-700 dark:text-warning-300',
        hover: 'hover:bg-warning-50 dark:hover:bg-warning-900/20 hover:border-l-warning-500',
        collapsedBg: 'bg-warning-100 dark:bg-warning-900/30',
        collapsedBorder: 'border-l-4 border-l-warning-500',
        iconColor: 'text-warning-600 dark:text-warning-400',
      },
      red: {
        border: 'border-l-danger-500',
        bg: 'bg-danger-50 dark:bg-danger-900/20',
        text: 'text-danger-700 dark:text-danger-300',
        hover: 'hover:bg-danger-50 dark:hover:bg-danger-900/20 hover:border-l-danger-500',
        collapsedBg: 'bg-danger-100 dark:bg-danger-900/30',
        collapsedBorder: 'border-l-4 border-l-danger-500',
        iconColor: 'text-danger-600 dark:text-danger-400',
      },
      slate: {
        border: 'border-l-neutral-500',
        bg: 'bg-neutral-50 dark:bg-neutral-900/20',
        text: 'text-neutral-700 dark:text-neutral-300',
        hover: 'hover:bg-neutral-50 dark:hover:bg-neutral-900/20 hover:border-l-neutral-500',
        collapsedBg: 'bg-neutral-100 dark:bg-neutral-900/30',
        collapsedBorder: 'border-l-4 border-l-neutral-500',
        iconColor: 'text-muted-foreground dark:text-neutral-400',
      },
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.slate;
  };

  return (
    <TooltipProvider>
      <aside
        aria-label="主导航"
        className={cn(
          'bg-card border-r border-border h-screen transition-all duration-300 ease-in-out flex flex-col shadow-lg fixed top-0 left-0 z-50',
          isMobile && '-translate-x-full',
          isMobile && sidebarOpen && 'translate-x-0',
          className,
        )}
        style={{ width: `${effectiveSidebarWidth}px` }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* 顶部控制区域 */}
        <div className="p-4 border-b border-neutral-200 dark:border-border flex items-center justify-between">
          {!isVisuallyCollapsed ? (
            <div className="flex flex-col items-center space-y-1">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-lg active:scale-95"
                onClick={handleLogoClick}
              >
                <img src="/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png" alt="YYC Logo" className="w-full h-full object-contain" />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 via-accent-500 to-primary-700 leading-tight">
                  Customer Care Center
                </p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center w-full">
              <div
                className="w-6 h-6 rounded-md flex items-center justify-center overflow-hidden cursor-pointer transition-all duration-300 hover:scale-110 hover:shadow-lg active:scale-95"
                onClick={handleLogoClick}
              >
                <img src="/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png" alt="YYC Logo" className="w-full h-full object-contain" />
              </div>
            </div>
          )}

          {!isVisuallyCollapsed && (
            <div className="flex items-center space-x-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" onClick={togglePin} className="p-1" aria-label={isPinned ? '取消固定' : '固定侧边栏'}>
                    {isPinned ? <PinOff className="w-4 h-4" /> : <Pin className="w-4 h-4" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>{isPinned ? '取消固定' : '固定侧边栏'}</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" onClick={toggleCollapse} className="p-1" aria-label="收缩侧边栏">
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p>收缩侧边栏</p>
                </TooltipContent>
              </Tooltip>
              {isMobile && (
                <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)} className="p-1" aria-label="关闭导航菜单">
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* 分类菜单 / 子菜单 */}
        <nav className="flex-1 overflow-y-auto py-4 space-y-4">
          {navigationCategories.map((category) => (
            <div key={category.category} className={cn('px-3', isVisuallyCollapsed && 'px-2')}>
              {!isVisuallyCollapsed && (
                <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-3">
                  {category.category}
                </h3>
              )}

              <div className="space-y-2">
                {category.items.map((item) => {
                  const Icon = navigationIcons[item.iconKey] || LayoutDashboard;
                  const isActive = active === item.id;
                  const colors = getColorClasses(item.color !== 'mixed' ? item.color : category.color);

                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          aria-current={isActive ? 'page' : undefined}
                          className={cn(
                            'w-full transition-all duration-300 group relative',
                            !isVisuallyCollapsed && [
                              'justify-start h-10 px-3 border-l-4 border-transparent',
                              isActive
                                ? `${colors.border} ${colors.bg} ${colors.text} shadow-sm`
                                : `hover:border-l-4 ${colors.hover} text-muted-foreground dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:shadow-xl hover:scale-105`,
                            ],
                            isVisuallyCollapsed && [
                              'justify-center h-10 w-10 mx-auto rounded-lg shadow-sm',
                              isActive ? `${colors.bg} ${colors.collapsedBorder}` : `${colors.collapsedBg} ${colors.collapsedBorder}`,
                              'hover:shadow-md hover:scale-105',
                            ],
                          )}
                          onClick={() => handleNavigation(item.path)}
                        >
                          <Icon
                            className={cn(
                              'flex-shrink-0 transition-colors duration-300 w-5 h-5',
                              isVisuallyCollapsed && colors.iconColor,
                            )}
                          />
                          {!isVisuallyCollapsed && (
                            <span className="ml-3 font-medium group-hover:translate-x-1 transition-all duration-300">
                              {item.label}
                            </span>
                          )}
                        </Button>
                      </TooltipTrigger>
                      {isVisuallyCollapsed && !isMobile && (
                        <TooltipContent side="right">
                          <p>{item.label}</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* 底部状态 */}
        <div className="p-4 border-t border-neutral-200 dark:border-border">
          {!isVisuallyCollapsed && (
            <div className="flex items-center space-x-3 text-sm text-neutral-500 dark:text-neutral-400">
              <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
              <span>系统运行正常</span>
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
