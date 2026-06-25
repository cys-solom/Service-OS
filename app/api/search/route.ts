// app/api/search/route.ts
// Supabase-powered search API
// GET /api/search?q=marketing&category=Marketing&limit=48

import { NextRequest, NextResponse } from 'next/server';
import { searchPrompts, getSearchSuggestions } from '@/lib/supabase-search';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const query      = searchParams.get('q')          ?? '';
  const category   = searchParams.get('category')   || undefined;
  const tool       = searchParams.get('tool')        || undefined;
  const difficulty = searchParams.get('difficulty')  || undefined;
  const pack       = searchParams.get('pack')        || undefined;
  const trending   = searchParams.get('trending')    === 'true' || undefined;
  const popular    = searchParams.get('popular')     === 'true' || undefined;
  const beginner   = searchParams.get('beginner')    === 'true' || undefined;
  const limit      = Math.min(parseInt(searchParams.get('limit') ?? '48'), 200);
  const offset     = parseInt(searchParams.get('offset') ?? '0');
  const suggest    = searchParams.get('suggest')     === 'true';

  // Autocomplete suggestions mode
  if (suggest) {
    const suggestions = await getSearchSuggestions(query, 8);
    return NextResponse.json({ suggestions });
  }

  // Full search
  const result = await searchPrompts({
    query, category, tool, difficulty, pack,
    trending, popular, beginner, limit, offset,
  });

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
    },
  });
}
