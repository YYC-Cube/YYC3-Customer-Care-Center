import type { NextRequest } from 'next/server';
import { store, nextId } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

export const dynamic = 'force-dynamic';

/** 补齐 lib/mobile-notifications.ts 引用但缺失的推送路由 */
export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request);
    const notification = {
      id: nextId('push'),
      title: readString(body, 'title', { required: true, max: 120 }),
      message: readString(body, 'message', { required: true, max: 500 }),
      type: 'info' as const,
      read: false,
      createdAt: new Date().toISOString(),
    };
    store.notifications.unshift(notification);
    if (store.notifications.length > 200) store.notifications.length = 200;
    return ok({ pushed: true, notification }, 201);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
