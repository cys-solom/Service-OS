import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret');
  if (secret !== process.env.REVALIDATE_SECRET && process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Revalidate the tools listing page
    revalidatePath('/tools');
    // If a specific tool slug is provided, revalidate it too
    const body = await req.json().catch(() => ({}));
    if (body?.slug) {
      revalidatePath(`/tools/${body.slug}`);
    }
    return NextResponse.json({ revalidated: true, timestamp: Date.now() });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
