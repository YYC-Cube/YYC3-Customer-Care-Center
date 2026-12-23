/**
 * @file utils.test.ts
 * @description lib/utils 工具函数单元测试（cn/format/debounce/throttle/isEmpty 等 12 个导出）
 * @module tests.unit.lib.utils
 * @author YYC³ Team
 * @version 1.0.0
 * @created 2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  cn,
  formatDate,
  formatDateTime,
  formatCurrency,
  formatNumber,
  debounce,
  throttle,
  deepClone,
  generateId,
  isEmpty,
  safeJsonParse,
  getRelativeTime,
} from '@/lib/utils';

describe('cn (classname merge)', () => {
  it('合并多个类名', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('过滤假值', () => {
    expect(cn('foo', false && 'hidden', undefined, null, 'bar')).toBe('foo bar');
  });

  it('tailwind 冲突时后者覆盖前者', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
  });

  it('支持对象与数组语法', () => {
    expect(cn(['a', { b: true, c: false }])).toBe('a b');
  });
});

describe('formatDate', () => {
  it('格式化 Date 对象为 zh-CN 日期', () => {
    const d = new Date(2026, 11, 24); // 2026-12-24 本地时区
    expect(formatDate(d)).toBe('2026/12/24');
  });

  it('接受 ISO 字符串输入', () => {
    expect(formatDate('2026-01-15T10:00:00')).toBe('2026/01/15');
  });
});

describe('formatDateTime', () => {
  it('格式化为日期时间（含时分秒）', () => {
    const d = new Date(2026, 11, 24, 9, 5, 3);
    const result = formatDateTime(d);
    expect(result).toContain('2026/12/24');
    expect(result).toMatch(/09[:：]?05/);
  });

  it('接受字符串输入', () => {
    const result = formatDateTime('2026-06-01T12:30:45');
    expect(result).toContain('2026/06/01');
    expect(result).toContain('30');
  });
});

describe('formatCurrency', () => {
  it('默认 CNY 货币格式', () => {
    const result = formatCurrency(1234.5);
    expect(result).toContain('1,234.5');
    expect(result).toMatch(/¥|CNY/);
  });

  it('支持自定义货币 USD', () => {
    const result = formatCurrency(99, 'USD');
    expect(result).toContain('99');
    expect(result).toMatch(/\$|USD/);
  });
});

describe('formatNumber', () => {
  it('千分位格式化', () => {
    expect(formatNumber(1234567)).toBe('1,234,567');
  });

  it('小数保留', () => {
    expect(formatNumber(1234.56)).toBe('1,234.56');
  });
});

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('等待时间后才执行', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced('arg');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('arg');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('连续调用只执行最后一次', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced(1);
    vi.advanceTimersByTime(50);
    debounced(2);
    vi.advanceTimersByTime(50);
    debounced(3);
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(3);
  });
});

describe('throttle', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('限流窗口内首次立即执行', () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 100);

    throttled('a');
    expect(fn).toHaveBeenCalledWith('a');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('窗口内的后续调用被忽略', () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 100);

    throttled(1);
    throttled(2);
    throttled(3);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(1);
  });

  it('窗口结束后可再次执行', () => {
    const fn = vi.fn();
    const throttled = throttle(fn, 100);

    throttled(1);
    vi.advanceTimersByTime(110);
    throttled(2);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe('deepClone', () => {
  it('深拷贝对象与源对象不相等引用', () => {
    const src = { a: 1, nested: { b: [1, 2, 3] } };
    const copy = deepClone(src);
    expect(copy).toEqual(src);
    expect(copy).not.toBe(src);
    expect(copy.nested).not.toBe(src.nested);
  });

  it('修改拷贝不影响源', () => {
    const src = { list: [1] };
    const copy = deepClone(src);
    copy.list.push(2);
    expect(src.list).toEqual([1]);
  });
});

describe('generateId', () => {
  it('返回时间戳前缀字符串', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
    expect(id).toMatch(/^\d+-[a-z0-9]+$/);
  });

  it('两次调用生成不同 ID', () => {
    expect(generateId()).not.toBe(generateId());
  });
});

describe('isEmpty', () => {
  it.each([
    [null, true],
    [undefined, true],
    ['', true],
    ['   ', true],
    [[], true],
    [{}, true],
    ['text', false],
    [[1], false],
    [{ a: 1 }, false],
    [0, false],
    [false, false],
  ])('isEmpty(%p) === %p', (input, expected) => {
    expect(isEmpty(input)).toBe(expected);
  });
});

describe('safeJsonParse', () => {
  it('合法 JSON 返回解析值', () => {
    expect(safeJsonParse('{"a":1}', { a: 0 })).toEqual({ a: 1 });
  });

  it('非法 JSON 返回 fallback', () => {
    expect(safeJsonParse('{invalid', 'fallback')).toBe('fallback');
  });

  it('数组解析', () => {
    expect(safeJsonParse('[1,2]', [])).toEqual([1, 2]);
  });
});

describe('getRelativeTime', () => {
  it('刚刚（小于 1 分钟）', () => {
    expect(getRelativeTime(new Date())).toBe('刚刚');
  });

  it('分钟前', () => {
    const d = new Date(Date.now() - 5 * 60 * 1000);
    expect(getRelativeTime(d)).toBe('5分钟前');
  });

  it('小时前', () => {
    const d = new Date(Date.now() - 3 * 60 * 60 * 1000);
    expect(getRelativeTime(d)).toBe('3小时前');
  });

  it('天前', () => {
    const d = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    expect(getRelativeTime(d)).toBe('2天前');
  });

  it('接受字符串输入', () => {
    const iso = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    expect(getRelativeTime(iso)).toBe('10分钟前');
  });
});
