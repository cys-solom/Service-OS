// app/api/count/route.ts
// Returns the total count of prompts in Supabase
// GET /api/count → { total: 6430 }

import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const runtime = 'edge';

// Cache the count for 60 seconds
let _cachedCount: number | null = null;
let _cacheTs = 0;
const CACHE_TTL = 60_000;

export async function GET() {
  // Return from cache if fresh
  if (_cachedCount !== null && Date.now() - _cacheTs < CACHE_TTL) {
    return NextResponse.json({ total: _cachedCount }, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' }
    });
  }

  try {
    const { count, error } = await supabase
      .from('prompts')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    _cachedCount = count ?? 0;
    _cacheTs = Date.now();

    return NextResponse.json({ total: _cachedCount }, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' }
    });
  } catch (err) {
    console.error('[Count API] Error:', err);
    return NextResponse.json({ total: 0 }, { status: 500 });
  }
}
