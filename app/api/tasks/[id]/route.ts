import type { NextRequest } from 'next/server';
import { store, type Task } from '@/lib/api/store';
import { ok, fail } from '@/lib/api/response';
import {
  parseJsonObject, readString, readEnum, readDate,
  checkRateLimit, requestClientKey, validationErrorResponse,
} from '@/lib/api/validation';

interface Context { params: Promise<{ id: string }> }
const TASK_STATUS = ['pending', 'in_progress', 'completed', 'cancelled'] as const;
const TASK_PRIORITY = ['low', 'medium', 'high', 'urgent'] as const;

export async function GET(_request: NextRequest, { params }: Context) {
  const { id } = await params;
  const task = store.tasks.find((t) => t.id === id);
  return task ? ok(task) : fail('任务不存在', 404);
}

export async function PUT(request: NextRequest, { params }: Context) {
  const { id } = await params;
  const index = store.tasks.findIndex((t) => t.id === id);
  if (index < 0) return fail('任务不存在', 404);
  if (!checkRateLimit('PUT:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);

  try {
    const patch = await parseJsonObject(request);
    const current: Task = store.tasks[index];
    const allowed: Partial<Task> = {};
    if ('title' in patch) allowed.title = readString(patch, 'title', { required: true, max: 200 });
    if ('status' in patch) allowed.status = readEnum(patch, 'status', TASK_STATUS, current.status);
    if ('priority' in patch) allowed.priority = readEnum(patch, 'priority', TASK_PRIORITY, current.priority);
    if ('assignee' in patch) allowed.assignee = readString(patch, 'assignee', { max: 80 });
    if ('dueDate' in patch) allowed.dueDate = readDate(patch, 'dueDate');
    store.tasks[index] = { ...current, ...allowed, id };
    return ok(store.tasks[index]);
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  if (!checkRateLimit('DELETE:' + requestClientKey(request))) return fail('请求过于频繁，请稍后重试', 429);
  const { id } = await params;
  const index = store.tasks.findIndex((t) => t.id === id);
  if (index < 0) return fail('任务不存在', 404);
  const [removed] = store.tasks.splice(index, 1);
  return ok(removed);
}
