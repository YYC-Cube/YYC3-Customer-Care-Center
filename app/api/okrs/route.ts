import type { NextRequest } from 'next/server';
import { store, nextId, type Okr } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum, readNumber, readDate,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

export const dynamic = 'force-dynamic';
const OKR_STATUS = ['on_track', 'at_risk', 'completed'] as const;

export async function GET() {
  return ok(store.okrs);
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request);
    const okr: Okr = {
      id: nextId('okr'),
      title: readString(body, 'title', { required: true, max: 200 }),
      owner: readString(body, 'owner', { required: true, max: 80 }),
      progress: readNumber(body, 'progress', { min: 0, max: 100 }),
      status: readEnum(body, 'status', OKR_STATUS, 'on_track'),
      dueDate: readDate(body, 'dueDate'),
    };
    store.okrs.unshift(okr);
    return ok(okr, 201);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
