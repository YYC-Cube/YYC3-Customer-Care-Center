import type { NextRequest } from 'next/server';
import { ok, fail } from '@/lib/api/response';

export const dynamic = 'force-dynamic';

/** 接收前端 error-logger 上报的日志（演示环境仅记录到服务端控制台） */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('请求体不是合法 JSON');
  }

  console.error('[client-log]', JSON.stringify(body));
  return ok({ received: true });
}
