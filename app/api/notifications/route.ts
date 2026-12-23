import type { NextRequest } from 'next/server';
import { store, nextId, type Notification } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

export const dynamic = 'force-dynamic';
const NOTIFICATION_TYPE = ['info', 'success', 'warning', 'error'] as const;

export async function GET() {
  return ok(store.notifications);
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request);
    const notification: Notification = {
      id: nextId('ntf'),
      title: readString(body, 'title', { required: true, max: 120 }),
      message: readString(body, 'message', { required: true, max: 500 }),
      type: readEnum(body, 'type', NOTIFICATION_TYPE, 'info'),
      read: false,
      createdAt: new Date().toISOString(),
    };
    store.notifications.unshift(notification);
    if (store.notifications.length > 200) store.notifications.length = 200;
    return ok(notification, 201);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
