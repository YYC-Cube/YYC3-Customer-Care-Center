import type { NextRequest } from 'next/server';
import { store, nextId, type Task } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum, readDate,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

export const dynamic = 'force-dynamic';
const TASK_STATUS = ['pending', 'in_progress', 'completed', 'cancelled'] as const;
const TASK_PRIORITY = ['low', 'medium', 'high', 'urgent'] as const;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const status = params.get('status');
  let data = status ? store.tasks.filter((t) => t.status === status) : store.tasks;
  if (params.get('limit') || params.get('page')) {
    const limit = Math.min(Math.max(Number.parseInt(params.get('limit') || '10', 10) || 10, 1), 100);
    const page = Math.max(Number.parseInt(params.get('page') || '1', 10) || 1, 1);
    data = data.slice((page - 1) * limit, page * limit);
  }
  return ok(data);
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request);
    const task: Task = {
      id: nextId('task'),
      title: readString(body, 'title', { required: true, max: 200 }),
      status: readEnum(body, 'status', TASK_STATUS, 'pending'),
      priority: readEnum(body, 'priority', TASK_PRIORITY, 'medium'),
      assignee: readString(body, 'assignee', { max: 80 }),
      dueDate: readDate(body, 'dueDate'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    store.tasks.unshift(task);
    return ok(task, 201);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
