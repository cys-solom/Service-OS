// app/api/prompts/[id]/route.ts
// Get a single prompt by ID from Supabase
// GET /api/prompts/MKT-001

import { NextRequest, NextResponse } from 'next/server';
import { getPromptById } from '@/lib/supabase-search';

export const runtime = 'edge';

// Next.js 15: params is a Promise
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const prompt = await getPromptById(id);
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
  }
  return NextResponse.json(prompt, {
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  });
}
