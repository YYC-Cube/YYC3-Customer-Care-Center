import type { NextRequest } from 'next/server';
import { store, type Customer } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum, readNumber, readStringArray, readDate,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

interface Context { params: Promise<{ id: string }> }
const CUSTOMER_STATUS = ['active', 'inactive', 'potential', 'vip'] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params;
  const customer = store.customers.find((c) => c.id === id);
  return customer ? ok(customer) : fail('客户不存在', 404);
}

export async function PUT(request: NextRequest, { params }: Context) {
  const { id } = await params;
  const index = store.customers.findIndex((c) => c.id === id);
  if (index < 0) return fail('客户不存在', 404);
  if (!checkRateLimit('PUT:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);

  try {
    const patch = await parseJsonObject(request);
    const current: Customer = store.customers[index];
    const allowed: Partial<Customer> = {};
    if ('name' in patch) allowed.name = readString(patch, 'name', { required: true, max: 80 });
    if ('email' in patch) allowed.email = readString(patch, 'email', { required: true, max: 160, pattern: EMAIL_RE });
    if ('phone' in patch) allowed.phone = readString(patch, 'phone', { max: 40 });
    if ('company' in patch) allowed.company = readString(patch, 'company', { required: true, max: 120 });
    if ('location' in patch) allowed.location = readString(patch, 'location', { max: 120 });
    if ('status' in patch) allowed.status = readEnum(patch, 'status', CUSTOMER_STATUS, current.status);
    if ('value' in patch) allowed.value = readNumber(patch, 'value', { min: 0, max: 1e12 });
    if ('satisfaction' in patch) allowed.satisfaction = readNumber(patch, 'satisfaction', { min: 0, max: 100 });
    if ('lastContact' in patch) allowed.lastContact = readDate(patch, 'lastContact');
    if ('tags' in patch) allowed.tags = readStringArray(patch, 'tags');
    store.customers[index] = { ...current, ...allowed, id };
    return ok(store.customers[index]);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  if (!checkRateLimit('DELETE:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  const { id } = await params;
  const index = store.customers.findIndex((c) => c.id === id);
  if (index < 0) return fail('客户不存在', 404);
  const [removed] = store.customers.splice(index, 1);
  return ok(removed);
}
