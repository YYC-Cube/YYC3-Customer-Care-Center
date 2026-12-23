/**
 * @file header.tsx
 * @description header component/module for YYC3 Customer Care Center
 * @module components.header
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-01-23
 * @updated 2026-01-23
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

'use client';

import type React from 'react';

import { useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { getModuleTitle, navigationItems } from '@/lib/navigation-config';
import { useOptionalTheme } from '@/components/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Search,
  Bell,
  Settings,
  User,
  LogOut,
  HelpCircle,
  Moon,
  Sun,
  Globe,
  Shield,
  Bot,
  Menu,
  Palette,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  RefreshCw,
} from 'lucide-react';

interface HeaderProps {
  className?: string
  height?: number
  sticky?: boolean
  showOnMobile?: boolean
  onMenuClick?: () => void
}

export function Header({ className, height = 64, sticky = true, showOnMobile = true, onMenuClick }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const { resolvedTheme, setTheme } = useOptionalTheme();
  const isDarkMode = resolvedTheme === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // 日期在客户端挂载后渲染，避免 SSR/CSR 本地化格式不一致导致 Hydration 失败
  const [mounted, setMounted] = useState(false);
  const [todayLabel, setTodayLabel] = useState('');

  useEffect(() => {
    setMounted(true);
    setTodayLabel(
      new Date().toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }),
    );
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);
  const [notifications] = useState([
    { id: 1, title: '新客户注册', message: '张三刚刚注册了账户', time: '2分钟前', unread: true },
    { id: 2, title: '任务提醒', message: '项目A的截止日期临近', time: '1小时前', unread: true },
    { id: 3, title: '系统更新', message: '系统将在今晚进行维护', time: '3小时前', unread: false },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const currentModuleTitle = getModuleTitle(pathname);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return navigationItems.filter((item) => item.label.toLowerCase().includes(q) || item.path.toLowerCase().includes(q)).slice(0, 6);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchResults.length > 0) router.push(searchResults[0].path);
    setSearchQuery('');
    setSearchOpen(false);
  };

  const toggleDarkMode = () => setTheme(isDarkMode ? 'light' : 'dark');

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => setIsFullscreen(false));
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  };

  const refreshPage = () => {
    window.location.reload();
  };

  const openCustomerService = () => router.push('/communication/chat');
  const changeLanguage = () => router.push('/settings/layout');
  const openSettings = () => router.push('/settings/layout');
  const openProfile = () => router.push('/settings/layout');
  const openSecurityCenter = () => router.push('/security/mfa');
  const openHelp = () => router.push('/docs/api');
  const openNotifications = () => router.push('/communication/notifications');

  const logout = () => {
    for (const key of Object.keys(localStorage)) {
      if (!['layout-config', 'yyc3-theme'].includes(key)) localStorage.removeItem(key);
    }
    router.push('/');
  };

  return (
    <header
      className={cn(
        'bg-card border-b border-border px-4 sm:px-6 flex items-center justify-between shadow-sm w-full',
        sticky ? 'sticky top-0 z-30' : 'relative',
        !showOnMobile && 'hidden md:flex',
        className,
      )}
      style={{ height: `${height}px` }}
    >
      {/* 左侧：移动端菜单开关 + 日期显示 */}
      <div className="flex items-center space-x-4">
        {onMenuClick && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="flex-shrink-0"
            aria-label="打开导航菜单"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <div className="flex items-center space-x-3 min-w-0">
          <p className="text-sm text-muted-foreground whitespace-nowrap hidden xl:inline" suppressHydrationWarning>
            {todayLabel || '\u00A0'}
          </p>
          <span className="hidden xl:inline-block h-4 w-px bg-border" aria-hidden="true" />
          <p className="text-base font-semibold text-foreground truncate" data-testid="header-module-title">
            {currentModuleTitle}
          </p>
        </div>
      </div>

      {/* 中间：基于导航唯一事实源的搜索栏 */}
      <div className="hidden md:block flex-1 max-w-md mx-6 relative">
        <form onSubmit={handleSearch} className="relative" role="search">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 transition-colors duration-200" />
          <Input
            type="search"
            placeholder="搜索功能、数据或文档..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            aria-label="搜索导航功能"
            className="pl-10 pr-4 py-2 w-full bg-muted/50 border-border focus:bg-card transition-colors duration-200 rounded-lg shadow-inner"
          />
        </form>
        {searchOpen && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 z-40 rounded-lg border border-border bg-card shadow-lg p-1" role="listbox">
            {searchResults.map((item) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault();
                  router.push(item.path);
                  setSearchQuery('');
                  setSearchOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-md text-left hover:bg-muted transition-colors duration-150"
              >
                <span>{item.label}</span>
                <span className="text-xs text-muted-foreground">{item.path}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 右侧：操作按钮和用户菜单 */}
      <div className="flex items-center space-x-4">
        {/* 快捷操作按钮 */}
        <div className="hidden lg:flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={refreshPage}
            aria-label="刷新页面"
            className="text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? '切换浅色模式' : '切换深色模式'}
            className="text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={changeLanguage}
            aria-label="语言与区域设置"
            className="text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            <Globe className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMute}
            aria-label={isMuted ? '开启提示音' : '静音'}
            className="text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? '退出全屏' : '全屏'}
            className="text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-200"
          >
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
        </div>

        {/* 客服图标 */}
        <Button
          variant="ghost"
          size="sm"
          onClick={openCustomerService}
          aria-label="在线客服"
          className="relative text-accent-500 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-200 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-all duration-200"
        >
          <Bot className="h-4 w-4" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-success-500 rounded-full animate-pulse"></span>
        </Button>

        {/* 通知 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              aria-label="通知中心"
              className="relative hover:bg-muted transition-all duration-200"
            >
              <Bell className="h-4 w-4 text-muted-foreground hover:text-neutral-700 dark:text-muted-foreground dark:hover:text-neutral-200" />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-danger-500 text-white text-xs flex items-center justify-center p-0 animate-pulse">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>通知中心</span>
              <Badge variant="secondary" className="text-xs">
                {unreadCount} 条未读
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                onSelect={openNotifications}
                className="flex flex-col items-start p-4 hover:bg-muted cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="font-medium text-sm">{notification.title}</span>
                  <span className="text-xs text-muted-foreground">{notification.time}</span>
                </div>
                <p className="text-sm text-muted-foreground dark:text-muted-foreground mt-1">{notification.message}</p>
                {notification.unread && <div className="w-2 h-2 bg-primary-500 rounded-full mt-2" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={openNotifications} className="text-center text-primary-600 hover:text-primary-800 cursor-pointer">
              查看所有通知
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* 用户菜单 */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              aria-label="用户菜单"
              className="relative h-8 w-8 rounded-full hover:ring-2 hover:ring-primary-200 dark:hover:ring-primary-800 transition-all duration-200"
            >
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg?height=32&width=32" alt="用户头像" />
                <AvatarFallback className="bg-gradient-to-r from-primary-500 to-accent-600 text-white font-semibold">
                  管
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">系统管理员</p>
                <p className="text-xs leading-none text-muted-foreground">admin@yanyu.com</p>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                  <span className="text-xs text-success-600">在线</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={openProfile} className="cursor-pointer hover:bg-muted">
              <User className="mr-2 h-4 w-4" />
              <span>个人资料</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={openSettings} className="cursor-pointer hover:bg-muted">
              <Settings className="mr-2 h-4 w-4" />
              <span>系统设置</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={openSecurityCenter}
              className="cursor-pointer hover:bg-muted"
            >
              <Shield className="mr-2 h-4 w-4" />
              <span>安全中心</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={toggleDarkMode} className="cursor-pointer hover:bg-muted">
              <Palette className="mr-2 h-4 w-4" />
              <span>{isDarkMode ? '浅色主题' : '深色主题'}</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={openHelp} className="cursor-pointer hover:bg-muted">
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>帮助支持</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={logout}
              className="cursor-pointer hover:bg-danger-50 dark:hover:bg-danger-900/20 text-danger-600 dark:text-danger-400"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>退出登录</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
