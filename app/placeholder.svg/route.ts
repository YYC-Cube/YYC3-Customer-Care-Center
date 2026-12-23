/**
 * @file route.ts
 * @description 动态占位图 Route Handler，替代 v0.dev 的 /placeholder.svg 查询参数占位图服务，消除 404
 * @module app.placeholder.route
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const HEX_COLOR_RE = /^[0-9a-fA-F]{3,8}$/;

/**
 * 生成占位 SVG（支持 height / width / text / bgColor / textColor 查询参数）
 * 与 v0.dev 占位图 URL 约定兼容：/placeholder.svg?height=60&width=200&text=企业标志
 */
/**
 * 解析尺寸参数：非法（NaN/负数/0）回退默认值，合法值钳制到 [1, 4096]
 */
function parseSize(raw: string | null, fallback: number): number {
  const n = parseInt(raw ?? '', 10);
  if (!Number.isFinite(n) || n < 3) return fallback;
  return Math.min(n, 4096);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const width = parseSize(searchParams.get('width'), 200);
  const height = parseSize(searchParams.get('height'), 100);
  const text = (searchParams.get('text') || '').slice(0, 32);

  const rawBg = searchParams.get('bgColor') || '';
  const rawFg = searchParams.get('textColor') || '';
  const bgColor = HEX_COLOR_RE.test(rawBg) ? `#${rawBg}` : '#f5f5f5';
  const textColor = HEX_COLOR_RE.test(rawFg) ? `#${rawFg}` : '#a3a3a3';

  // 文本自适应：字号随宽度缩放，超长截断
  const fontSize = Math.max(12, Math.min(Math.floor(width / 8), Math.floor(height / 2), 48));
  const displayText = text.length > 12 ? `${text.slice(0, 12)}…` : text;
  const escapeXml = (s: string) =>
    s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c] || c);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(displayText) || 'placeholder'}">
  <rect width="100%" height="100%" fill="${bgColor}"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="none" stroke="${textColor}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="4 3"/>
  ${displayText ? `<text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-family="system-ui, -apple-system, 'PingFang SC', sans-serif" font-size="${fontSize}" fill="${textColor}">${escapeXml(displayText)}</text>` : ''}
</svg>`;

  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
