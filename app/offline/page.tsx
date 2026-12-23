/**
 * @file page.tsx
 * @description page component/module for YYC3 Customer Care Center
 * @module app.offline.page
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-01-23
 * @updated 2026-01-23
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

'use client';

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="w-20 h-20 bg-gradient-to-r from-primary-400 to-primary-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <img src="/yyc3-icons/android/mipmap-xxxhdpi/ic_launcher.png" alt="YYC3" className="w-12 h-12 object-contain" />
        </div>

        <h1 className="text-3xl font-bold text-neutral-900 mb-4">离线模式</h1>

        <p className="text-neutral-600 mb-6">
          当前网络连接不可用，您正在使用离线版本。部分功能可能受限，请检查网络连接后重试。
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
            <span className="text-sm text-neutral-700">缓存数据</span>
            <span className="text-sm font-medium text-success-600">可用</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-primary-50 rounded-lg">
            <span className="text-sm text-neutral-700">基本功能</span>
            <span className="text-sm font-medium text-success-600">可用</span>
          </div>

          <div className="flex items-center justify-between p-3 bg-warning-50 rounded-lg">
            <span className="text-sm text-neutral-700">实时同步</span>
            <span className="text-sm font-medium text-warning-600">不可用</span>
          </div>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="w-full mt-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 px-4 rounded-lg font-medium hover:from-primary-600 hover:to-primary-700 transition-colors"
        >
          重新连接
        </button>
      </div>
    </div>
  );
}
