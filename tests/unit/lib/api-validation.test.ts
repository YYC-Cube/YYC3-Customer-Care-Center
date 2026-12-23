/**
 * @file api-validation.test.ts
 * @description API 统一校验与速率限制测试
 * @module tests.unit.lib.api-validation
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect } from 'vitest';
import { NextRequest } from 'next/server';
import {
  ValidationError, parseJsonObject, readString, readEnum, readNumber, readStringArray, readDate,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest('http://localhost:3204/api/customers', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('API 校验工具', () => {
  it('解析合法对象请求体并拒绝非法 JSON / 数组 / 超大 payload', async () => {
    expect(await parseJsonObject(makeRequest({ name: 'A' }))).toEqual({ name: 'A' });
    await expect(parseJsonObject(makeRequest('{bad'))).rejects.toThrow(ValidationError);
    await expect(parseJsonObject(makeRequest([1, 2, 3]))).rejects.toThrow(ValidationError);
    await expect(parseJsonObject(makeRequest({ a: 'x'.repeat(20000) }))).rejects.toThrow(ValidationError);
  });

  it('字符串必填、长度与正则校验', () => {
    expect(readString({ email: 'a@b.com' }, 'email', { required: true, pattern: /^[^@]+@[^@]+$/ })).toBe('a@b.com');
    expect(() => readString({}, 'name', { required: true })).toThrow(ValidationError);
    expect(() => readString({ name: 123 }, 'name')).toThrow(ValidationError);
    expect(() => readString({ name: 'x'.repeat(300) }, 'name', { max: 80 })).toThrow(ValidationError);
    expect(readString({}, 'phone', { fallback: 'N/A' })).toBe('N/A');
  });

  it('枚举、数值、数组与日期校验', () => {
    expect(readEnum({ status: 'vip' }, 'status', ['active', 'vip'] as const, 'active')).toBe('vip');
    expect(() => readEnum({ status: 'hacked' }, 'status', ['active', 'vip'] as const, 'active')).toThrow(ValidationError);
    expect(readNumber({ progress: 50 }, 'progress', { min: 0, max: 100 })).toBe(50);
    expect(() => readNumber({ progress: 999 }, 'progress', { min: 0, max: 100 })).toThrow(ValidationError);
    expect(() => readNumber({ progress: Number.NaN }, 'progress')).toThrow(ValidationError);
    expect(readStringArray({ tags: ['A', 'B'] }, 'tags')).toEqual(['A', 'B']);
    expect(() => readStringArray({ tags: [1] }, 'tags')).toThrow(ValidationError);
    expect(readDate({ dueDate: '2026-12-31' }, 'dueDate')).toBe('2026-12-31');
    expect(() => readDate({ dueDate: '2026/12/31' }, 'dueDate')).toThrow(ValidationError);
  });

  it('速率限制与错误响应映射', () => {
    expect(checkRateLimit('test-key', 2, 60_000)).toBe(true);
    expect(checkRateLimit('test-key', 2, 60_000)).toBe(true);
    expect(checkRateLimit('test-key', 2, 60_000)).toBe(false);
    const fail = (message: string, status = 400) => ({ message, status });
    expect(validationErrorResponse(new ValidationError('bad'), fail)).toEqual({ message: 'bad', status: 422 });
    expect(validationErrorResponse(new Error('boom'), fail)).toEqual({ message: '请求处理失败', status: 500 });
    expect(requestClientKey(makeRequest({}))).toBe('local');
    expect(requestClientKey(makeRequest({}, { 'x-real-ip': '10.0.0.2' }))).toBe('10.0.0.2');
  });
});
