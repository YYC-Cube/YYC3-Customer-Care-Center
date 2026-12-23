/**
 * @file api-response.test.ts
 * @description lib/api/response 统一响应封装单元测试（ok / fail / requireFields）
 * @module tests.unit.lib.api.response
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { ok, fail, requireFields } from '@/lib/api/response';

describe('ok()', () => {
  it('返回 code=0 的 envelope JSON', async () => {
    const res = ok({ list: [1, 2] });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ code: 0, message: 'ok', data: { list: [1, 2] } });
  });

  it('支持自定义状态码', async () => {
    const res = ok({ created: true }, 201);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.code).toBe(0);
  });
});

describe('fail()', () => {
  it('默认 400 状态码', async () => {
    const res = fail('参数错误');
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body).toEqual({ code: 400, message: '参数错误' });
  });

  it('携带 detail 时包含字段', async () => {
    const res = fail('校验失败', 422, { field: 'email' });
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.detail).toEqual({ field: 'email' });
  });

  it('不传 detail 时不包含 detail 字段', async () => {
    const body = await fail('x').json();
    expect('detail' in body).toBe(false);
  });
});

describe('requireFields()', () => {
  it('字段齐全返回 null', () => {
    expect(requireFields({ name: 'a', email: 'b' }, ['name', 'email'])).toBeNull();
  });

  it('缺失字段返回错误消息', () => {
    const msg = requireFields({ name: 'a' }, ['name', 'email', 'phone']);
    expect(msg).toContain('缺少必填字段');
    expect(msg).toContain('email');
    expect(msg).toContain('phone');
  });

  it('空字符串与 null 视为缺失', () => {
    const msg = requireFields({ a: '', b: null, c: 0 }, ['a', 'b', 'c']);
    expect(msg).toContain('a');
    expect(msg).toContain('b');
    expect(msg).not.toContain('c');
  });
});
