/**
 * @file navigation-config.ts
 * @description 导航菜单与路由活跃态唯一事实源（SSOT）
 * @module lib.navigation-config
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

export type NavigationColor = 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'slate' | 'mixed';

export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  category: string;
  color: NavigationColor;
  iconKey: string;
}

export interface NavigationCategory {
  category: string;
  color: NavigationColor;
  items: NavigationItem[];
}

/**
 * 分类菜单 / 子菜单唯一配置源。
 * 每个 path 唯一，避免点击子菜单后活跃态被同路径的其他模块覆盖。
 */
export const navigationCategories: NavigationCategory[] = [
  {
    category: '应用总览',
    color: 'blue',
    items: [
      { id: 'dashboard', label: '服务中心', path: '/', category: '应用总览', color: 'blue', iconKey: 'LayoutDashboard' },
      { id: 'analytics', label: '数据分析', path: '/analytics', category: '应用总览', color: 'blue', iconKey: 'BarChart3' },
      { id: 'reports', label: '报表中心', path: '/reports', category: '应用总览', color: 'blue', iconKey: 'FileText' },
      { id: 'kpi', label: '指标监控', path: '/kpi', category: '应用总览', color: 'blue', iconKey: 'Target' },
    ],
  },
  {
    category: 'AI智能助手',
    color: 'purple',
    items: [
      { id: 'ai-analysis', label: '智能分析', path: '/ai', category: 'AI智能助手', color: 'purple', iconKey: 'Brain' },
      { id: 'ai-prediction', label: '客户数据', path: '/ai/customer-data', category: 'AI智能助手', color: 'purple', iconKey: 'TrendingUp' },
      { id: 'ai-automation', label: '智能表单', path: '/ai/smart-forms', category: 'AI智能助手', color: 'purple', iconKey: 'Bot' },
    ],
  },
  {
    category: '高级功能',
    color: 'mixed',
    items: [
      { id: 'bi-analysis', label: '商业智能', path: '/analytics/predictive', category: '高级功能', color: 'purple', iconKey: 'BarChart3' },
      { id: 'mobile-app', label: '移动应用', path: '/overview', category: '高级功能', color: 'red', iconKey: 'Smartphone' },
      { id: 'security-center', label: '安全中心', path: '/security/mfa', category: '高级功能', color: 'orange', iconKey: 'Shield' },
    ],
  },
  {
    category: '核心功能',
    color: 'mixed',
    items: [
      { id: 'customers', label: '客户管理', path: '/customers', category: '核心功能', color: 'orange', iconKey: 'Users' },
      { id: 'tasks', label: '任务管理', path: '/tasks', category: '核心功能', color: 'green', iconKey: 'CheckSquare' },
      { id: 'communication', label: '沟通协作', path: '/communication', category: '核心功能', color: 'green', iconKey: 'MessageSquare' },
      { id: 'finance', label: '财务管理', path: '/finance', category: '核心功能', color: 'orange', iconKey: 'DollarSign' },
    ],
  },
  {
    category: '财务管理',
    color: 'orange',
    items: [
      { id: 'budget', label: '预算管理', path: '/finance/budget', category: '财务管理', color: 'orange', iconKey: 'CreditCard' },
      { id: 'invoices', label: '发票管理', path: '/finance/invoices', category: '财务管理', color: 'orange', iconKey: 'Receipt' },
      { id: 'payments', label: '支付管理', path: '/finance/payments', category: '财务管理', color: 'orange', iconKey: 'Banknote' },
    ],
  },
  {
    category: '沟通协作',
    color: 'green',
    items: [
      { id: 'chat', label: '即时聊天', path: '/communication/chat', category: '沟通协作', color: 'green', iconKey: 'MessageSquare' },
      { id: 'meetings', label: '视频会议', path: '/communication/meetings', category: '沟通协作', color: 'green', iconKey: 'Video' },
      { id: 'documents', label: '文档协作', path: '/communication/documents', category: '沟通协作', color: 'green', iconKey: 'FileImage' },
      { id: 'notifications', label: '通知中心', path: '/communication/notifications', category: '沟通协作', color: 'green', iconKey: 'Bell' },
    ],
  },
  {
    category: '系统设置',
    color: 'slate',
    items: [
      { id: 'approval', label: '审批管理', path: '/approval', category: '系统设置', color: 'slate', iconKey: 'FileCheck' },
      { id: 'okr', label: '目标管理', path: '/okr', category: '系统设置', color: 'slate', iconKey: 'Zap' },
      { id: 'settings', label: '基础设置', path: '/settings/layout', category: '系统设置', color: 'slate', iconKey: 'Settings' },
      { id: 'database', label: '数据库管理', path: '/system/database', category: '系统设置', color: 'slate', iconKey: 'Database' },
      { id: 'integrations', label: '集成管理', path: '/enterprise-features', category: '系统设置', color: 'slate', iconKey: 'Puzzle' },
      { id: 'backup', label: '备份恢复', path: '/system/initialization', category: '系统设置', color: 'slate', iconKey: 'HardDrive' },
      { id: 'audit', label: '安全审计', path: '/audit', category: '系统设置', color: 'slate', iconKey: 'ShieldCheck' },
    ],
  },
];

export const navigationItems: NavigationItem[] = navigationCategories.flatMap((category) => category.items);

/** 非菜单路径（子路由 / 辅助页）到所属模块的显式映射，优先级低于精确与前缀匹配 */
const routeAliases: Record<string, string> = {
  '/settings/sidebar': 'settings',
  '/database': 'database',
  '/docs/api': 'integrations',
  '/docs/data-stack': 'database',
  '/analysis': 'analytics',
  '/analysis/completeness': 'analytics',
};

/** 归一化路径：去除尾部斜杠，根路径保持 '/' */
export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

/** 根据当前 URL 推导唯一活跃模块：精确匹配 → 最长前缀匹配 → 别名 → dashboard */
export function getActiveModule(pathname: string): string {
  const path = normalizePath(pathname);

  const exact = navigationItems.find((item) => item.path === path);
  if (exact) return exact.id;

  // 最长前缀匹配，保证 /communication/chat 归入 chat 而非 communication
  let best: NavigationItem | undefined;
  for (const item of navigationItems) {
    if (item.path === '/') continue;
    if (path.startsWith(`${item.path}/`) && (!best || item.path.length > best.path.length)) {
      best = item;
    }
  }
  if (best) return best.id;

  return routeAliases[path] ?? 'dashboard';
}

/** Header 标题与侧栏目标签保持同源 */
export function getModuleTitle(pathname: string): string {
  const moduleId = getActiveModule(pathname);
  return navigationItems.find((item) => item.id === moduleId)?.label ?? '服务中心';
}
