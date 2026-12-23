import type { NextRequest } from 'next/server';
import { store, nextId, type Customer } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum, readNumber, readStringArray, readDate,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

export const dynamic = 'force-dynamic';

const CUSTOMER_STATUS = ['active', 'inactive', 'potential', 'vip'] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const status = params.get('status');
  const keyword = params.get('q')?.toLowerCase();
  const limitParam = params.get('limit');
  const pageParam = params.get('page');
  let data = store.customers;
  if (status) data = data.filter((c) => c.status === status);
  if (keyword) {
    data = data.filter((c) =>
      [c.name, c.company, c.email].some((v) => v.toLowerCase().includes(keyword)),
    );
  }
  if (limitParam || pageParam) {
    const limit = Math.min(Math.max(Number.parseInt(limitParam || '10', 10) || 10, 1), 100);
    const page = Math.max(Number.parseInt(pageParam || '1', 10) || 1, 1);
    data = data.slice((page - 1) * limit, page * limit);
  }
  return ok(data);
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request);
    const customer: Customer = {
      id: nextId('cust'),
      name: readString(body, 'name', { required: true, max: 80 }),
      email: readString(body, 'email', { required: true, max: 160, pattern: EMAIL_RE }),
      phone: readString(body, 'phone', { max: 40 }),
      company: readString(body, 'company', { required: true, max: 120 }),
      location: readString(body, 'location', { max: 120 }),
      status: readEnum(body, 'status', CUSTOMER_STATUS, 'potential'),
      value: readNumber(body, 'value', { min: 0, max: 1e12 }),
      lastContact: new Date().toISOString().slice(0, 10),
      tags: readStringArray(body, 'tags'),
      satisfaction: readNumber(body, 'satisfaction', { min: 0, max: 100 }),
    };
    store.customers.unshift(customer);
    return ok(customer, 201);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
