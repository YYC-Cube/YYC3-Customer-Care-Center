import type { NextRequest } from 'next/server';
import { ok, fail } from '@/lib/api/response';
import { parseJsonObject, checkRateLimit, requestClientKey, validationErrorResponse } from '@/lib/api/validation';

export const dynamic = 'force-dynamic';

/** 接收前端 error-logger 上报的日志（演示环境仅记录到服务端控制台） */
export async function POST(request: NextRequest) {
  if (!checkRateLimit('POST:' + requestClientKey(request), 30)) return fail('请求过于频繁，请稍后重试', 429);
  try {
    const body = await parseJsonObject(request, 4096);
    const sanitized = JSON.stringify(body).replace(/[\r\n\u0000-\u001f]/g, ' ').slice(0, 2048);
    console.error('[client-log]', sanitized);
    return ok({ received: true });
  } catch (error) {
    return validationErrorResponse(error, fail);
  }
}
