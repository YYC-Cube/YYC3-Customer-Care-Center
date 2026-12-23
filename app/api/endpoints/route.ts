import type { NextRequest } from 'next/server';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

export const dynamic = 'force-dynamic';

interface Endpoint {
  id: string
  name: string
  url: string
  method: string
  category: string
  description: string
  authentication: string
  rateLimit: string
}

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
const SAFE_URL = /^(\/[a-zA-Z0-9/_-]*|https:\/\/[a-zA-Z0-9.-]+(?:\/[a-zA-Z0-9._~:/?#\[\]@!$&'()*+,;=-]*)?)$/;

const endpoints: Endpoint[] = [
  { id: 'api_1', name: '获取客户列表', url: '/api/customers', method: 'GET', category: '客户管理', description: '分页获取客户信息', authentication: 'api-key', rateLimit: '1000' },
  { id: 'api_2', name: '获取任务列表', url: '/api/tasks', method: 'GET', category: '任务管理', description: '获取任务清单', authentication: 'api-key', rateLimit: '1000' },
  { id: 'api_3', name: '获取 OKR', url: '/api/okrs', method: 'GET', category: '目标管理', description: '获取目标与关键结果', authentication: 'api-key', rateLimit: '500' },
];

let sequence = 10;

export async function GET(request: NextRequest) {
  const limit = request.nextUrl.searchParams.get('limit');
  if (!limit) return ok(endpoints);
  const n = Math.min(Math.max(Number.parseInt(limit, 10) || 10, 1), 100);
  return ok(endpoints.slice(0, n));
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request);
    const endpoint: Endpoint = {
      id: `api_${++sequence}`,
      name: readString(body, 'name', { required: true, max: 120 }),
      url: readString(body, 'url', { required: true, max: 300, pattern: SAFE_URL }),
      method: readEnum(body, 'method', METHODS, 'GET'),
      category: readString(body, 'category', { max: 80 }),
      description: readString(body, 'description', { max: 500 }),
      authentication: readString(body, 'authentication', { max: 60, fallback: 'api-key' }),
      rateLimit: readString(body, 'rateLimit', { max: 20, fallback: '1000' }),
    };
    endpoints.unshift(endpoint);
    return ok(endpoint, 201);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
