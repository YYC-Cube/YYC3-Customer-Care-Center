/**
 * @file placeholder-route.test.ts
 * @description app/placeholder.svg 动态占位图路由测试（参数解析 / 钳制 / XSS 转义 / 缓存头）
 * @module tests.unit.app.placeholder-route
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { GET } from '@/app/placeholder.svg/route';
import { NextRequest } from 'next/server';

function makeRequest(params: Record<string, string>) {
  const url = new URL('http://localhost:3204/placeholder.svg');
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return new NextRequest(url);
}

async function getBody(params: Record<string, string> = {}) {
  const res = await GET(makeRequest(params));
  return { res, body: (await res.text()) as string };
}

describe('GET /placeholder.svg', () => {
  it('默认参数返回合法 SVG', async () => {
    const { res, body } = await getBody();
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/svg+xml; charset=utf-8');
    expect(body).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
    expect(body).toContain('width="200"');
    expect(body).toContain('height="100"');
  });

  it('width/height 参数生效', async () => {
    const { body } = await getBody({ width: '64', height: '32' });
    expect(body).toContain('width="64"');
    expect(body).toContain('height="32"');
  });

  it('超大尺寸被钳制到 4096', async () => {
    const { body } = await getBody({ width: '99999', height: '88888' });
    expect(body).toContain('width="4096"');
    expect(body).toContain('height="4096"');
  });

  it('非法与负数尺寸回退默认值', async () => {
    const { body } = await getBody({ width: 'abc', height: '-5' });
    expect(body).toContain('width="200"');
    expect(body).toContain('height="100"');
  });

  it('text 参数渲染文本内容', async () => {
    const { body } = await getBody({ text: '企业标志' });
    expect(body).toContain('企业标志');
  });

  it('超长 text 截断至 12 字符 + 省略号', async () => {
    const { body } = await getBody({ text: '这是一个非常非常非常长的占位文本' });
    expect(body).toContain('这是一个非常非常非常长的…');
    expect(body).not.toContain('占位文本');
  });

  it('XML 特殊字符被转义（防注入）', async () => {
    const { body } = await getBody({ text: '<script>alert(1)</script>' });
    expect(body).not.toContain('<script>');
    expect(body).toContain('&lt;script&gt;');
  });

  it('bgColor/textColor 白名单校验：非法值回退默认色', async () => {
    const { body } = await getBody({ bgColor: 'javascript:alert(1)', textColor: 'zzz' });
    expect(body).toContain('#f5f5f5');
    expect(body).toContain('#a3a3a3');
  });

  it('合法 bgColor/textColor 生效', async () => {
    const { body } = await getBody({ bgColor: '112233', textColor: 'ff0000' });
    expect(body).toContain('#112233');
    expect(body).toContain('#ff0000');
  });

  it('包含缓存头', async () => {
    const { res } = await getBody();
    expect(res.headers.get('cache-control')).toContain('max-age=86400');
    expect(res.headers.get('cache-control')).toContain('stale-while-revalidate');
  });

  it('字号随宽度自适应且钳制在 12–48', async () => {
    const narrow = (await getBody({ width: '40', height: '40', text: '小' })).body;
    expect(narrow).toMatch(/font-size="12"/);

    const wide = (await getBody({ width: '800', height: '200', text: '大' })).body;
    expect(wide).toMatch(/font-size="48"/);
  });
});
