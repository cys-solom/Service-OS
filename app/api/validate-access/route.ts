import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';

/** Library types the system supports */
type LibraryType = 'prompts' | 'workflows';

/**
 * POST /api/validate-access
 * Body: { code: string, library: LibraryType }
 * Returns: { ok: true, token: string } | { ok: false, error: string }
 *
 * Access codes are stored ONLY in server env vars — never exposed to browser.
 * Default codes (change in .env.local):
 *   ACCESS_CODE_PROMPTS=PROMPTS2024
 *   ACCESS_CODE_WORKFLOWS=N8N2024
 */
export async function POST(req: NextRequest) {
  try {
    const { code, library } = await req.json() as { code: string; library: LibraryType };

    if (!code || !library) {
      return NextResponse.json({ ok: false, error: 'missing_fields' }, { status: 400 });
    }

    const codeUpper   = String(code).trim().toUpperCase();
    const validCodes: Record<LibraryType, string> = {
      prompts:   (process.env.ACCESS_CODE_PROMPTS   ?? 'PROMPTS2024').toUpperCase(),
      workflows: (process.env.ACCESS_CODE_WORKFLOWS ?? 'N8N2024').toUpperCase(),
    };

    if (!validCodes[library]) {
      return NextResponse.json({ ok: false, error: 'invalid_library' }, { status: 400 });
    }

    if (codeUpper !== validCodes[library]) {
      return NextResponse.json({ ok: false, error: 'invalid_code' }, { status: 401 });
    }

    /* Sign a token so the client can't forge access */
    const secret = process.env.ACCESS_TOKEN_SECRET ?? 'sh-secret-2024';
    const payload = `${library}:${Date.now()}`;
    const signature = createHmac('sha256', secret).update(payload).digest('hex').slice(0, 16);
    const token = `${payload}:${signature}`;

    return NextResponse.json({ ok: true, token });
  } catch {
    return NextResponse.json({ ok: false, error: 'server_error' }, { status: 500 });
  }
}
