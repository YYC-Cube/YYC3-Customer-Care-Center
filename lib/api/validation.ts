/**
 * @file validation.ts
 * @description API 请求体校验、字段白名单与简单速率限制（服务端唯一校验入口）
 * @module lib.api.validation
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import type { NextRequest } from 'next/server';

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const DEFAULT_MAX_BYTES = 16 * 1024;

/** 读取并解析 JSON 对象请求体，拒绝数组/原始值/超大 payload */
export async function parseJsonObject(request: NextRequest, maxBytes = DEFAULT_MAX_BYTES): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new ValidationError(`请求体超过 ${maxBytes} 字节限制`);
  }
  const raw = await request.text();
  if (raw.length > maxBytes) {
    throw new ValidationError(`请求体超过 ${maxBytes} 字节限制`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ValidationError('请求体不是合法 JSON');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new ValidationError('请求体必须是 JSON 对象');
  }
  return parsed as Record<string, unknown>;
}

/** 字符串字段校验：类型、必填、长度、可选正则 */
export function readString(
  body: Record<string, unknown>,
  field: string,
  options: { required?: boolean; max?: number; pattern?: RegExp; fallback?: string } = {},
): string {
  const value = body[field];
  if (value === undefined || value === null || value === '') {
    if (options.required) throw new ValidationError(`缺少必填字段: ${field}`);
    return options.fallback ?? '';
  }
  if (typeof value !== 'string') throw new ValidationError(`字段 ${field} 必须是字符串`);
  const trimmed = value.trim();
  if (options.required && !trimmed) throw new ValidationError(`缺少必填字段: ${field}`);
  if (trimmed.length > (options.max ?? 200)) throw new ValidationError(`字段 ${field} 超长（上限 ${options.max ?? 200}）`);
  if (options.pattern && !options.pattern.test(trimmed)) throw new ValidationError(`字段 ${field} 格式非法`);
  return trimmed;
}

/** 枚举字段校验 */
export function readEnum<T extends string>(
  body: Record<string, unknown>,
  field: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const value = body[field];
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw new ValidationError(`字段 ${field} 必须是以下值之一: ${allowed.join(', ')}`);
  }
  return value as T;
}

/** 有限数值字段校验（含范围） */
export function readNumber(
  body: Record<string, unknown>,
  field: string,
  options: { min?: number; max?: number; fallback?: number } = {},
): number {
  const value = body[field];
  if (value === undefined || value === null || value === '') return options.fallback ?? 0;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new ValidationError(`字段 ${field} 必须是有限数字`);
  }
  const { min = -Infinity, max = Infinity } = options;
  if (value < min || value > max) {
    throw new ValidationError(`字段 ${field} 超出范围 [${min}, ${max}]`);
  }
  return value;
}

/** 字符串数组字段校验（标签等） */
export function readStringArray(body: Record<string, unknown>, field: string, maxItems = 10, maxItemLength = 40): string[] {
  const value = body[field];
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > maxItems) {
    throw new ValidationError(`字段 ${field} 必须是长度不超过 ${maxItems} 的数组`);
  }
  return value.map((item) => {
    if (typeof item !== 'string' || item.trim().length > maxItemLength) {
      throw new ValidationError(`字段 ${field} 元素非法`);
    }
    return item.trim();
  });
}

/** ISO 日期（YYYY-MM-DD）校验 */
export function readDate(body: Record<string, unknown>, field: string): string {
  const value = readString(body, field, { max: 32 });
  if (!value) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new ValidationError(`字段 ${field} 必须是 YYYY-MM-DD 日期`);
  }
  return value;
}

/** 内存滑动窗口速率限制（单实例演示环境防护） */
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(key: string, limit = 60, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= limit) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  // 防止长期运行内存增长
  if (rateBuckets.size > 1000) {
    for (const [k, timestamps] of rateBuckets) {
      if (timestamps.every((ts) => now - ts >= windowMs)) rateBuckets.delete(k);
    }
  }
  return true;
}

/** 从请求中解析速率限制键（受 proxy 信任边界约束） */
export function requestClientKey(request: NextRequest): string {
  return (request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local').slice(0, 64);
}

/** 统一处理校验异常 */
export function validationErrorResponse<T extends Response>(
  error: unknown,
  fail: (message: string, status?: number) => T,
): T {
  if (error instanceof ValidationError) return fail(error.message, 422);
  return fail('请求处理失败', 500);
}
