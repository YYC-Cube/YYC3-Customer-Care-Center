/**
 * @file client.test.ts
 * @description lib/api/client 前端 API 客户端单元测试（envelope 解包 / 错误分支 / 四个 HTTP 方法）
 * @module tests.unit.lib.api.client
 * @author YYC³ Team
 * @version 1.0.0
 * @created  2026-12-24
 * @updated 2026-12-24
 * @copyright Copyright (c) 2026 YYC³
 * @license MIT
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { apiClient } from '@/lib/api/client';

const mockFetch = (status: number, body: unknown) =>
  vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);

describe('apiClient 请求基础行为', () => {
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchSpy = mockFetch(200, { code: 0, message: 'ok', data: { id: 1 } });
    vi.stubGlobal('fetch', fetchSpy);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('GET 解包 envelope 返回 data', async () => {
    const data = await apiClient.get<{ id: number }>('/api/customers');
    expect(data).toEqual({ id: 1 });
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/customers',
      expect.objectContaining({ headers: expect.objectContaining({ 'Content-Type': 'application/json' }) }),
    );
  });

  it('POST 携带方法与序列化 body', async () => {
    await apiClient.post('/api/tasks', { title: 'x' });
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/tasks',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ title: 'x' }) }),
    );
  });

  it('PUT 携带 PUT 方法', async () => {
    await apiClient.put('/api/tasks/1', { done: true });
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/tasks/1',
      expect.objectContaining({ method: 'PUT', body: JSON.stringify({ done: true }) }),
    );
  });

  it('DELETE 携带 DELETE 方法', async () => {
    await apiClient.delete('/api/tasks/1');
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/tasks/1',
      expect.objectContaining({ method: 'DELETE' }),
    );
  });
});

describe('apiClient 错误分支', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('HTTP 非 2xx 抛出 message', async () => {
    vi.stubGlobal('fetch', mockFetch(500, { code: 500, message: '服务器错误' }));
    await expect(apiClient.get('/api/x')).rejects.toThrow('服务器错误');
  });

  it('HTTP 404 无 code 字段时抛出状态码消息', async () => {
    vi.stubGlobal('fetch', mockFetch(404, { message: 'not found' }));
    await expect(apiClient.get('/api/x')).rejects.toThrow('not found');
  });

  it('无 message 时使用通用失败文案', async () => {
    vi.stubGlobal('fetch', mockFetch(503, {}));
    await expect(apiClient.get('/api/x')).rejects.toThrow('请求失败 (503)');
  });

  it('code !== 0 的业务失败抛出 message', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { code: 400, message: '业务校验失败' }));
    await expect(apiClient.get('/api/x')).rejects.toThrow('业务校验失败');
  });

  it('返回无效 JSON 抛出解析错误', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.reject(new Error('invalid json')),
      } as unknown as Response),
    );
    await expect(apiClient.get('/api/x')).rejects.toThrow('API 返回无效 JSON (200)');
  });
});
