import { createAdminClient } from '@/lib/supabase';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page     = Math.max(1, parseInt(searchParams.get('page')     || '1'));
  const limit    = Math.min(48, parseInt(searchParams.get('limit')   || '24'));
  const cat      = searchParams.get('cat')     || '';
  const pricing  = searchParams.get('pricing') || '';
  const quick    = searchParams.get('quick')   || '';
  const q        = searchParams.get('q')       || '';
  const sort     = searchParams.get('sort')    || 'popularity_score';
  const offset   = (page - 1) * limit;

  try {
    const sb = createAdminClient();
    let query = sb.from('ai_tools').select('*', { count: 'exact' });

    if (cat && cat !== 'all')         query = query.or(`category.eq.${cat},categories.cs.{${cat}}`);
    if (pricing && pricing !== 'all') query = query.eq('pricing_model', pricing);
    if (quick === 'trending')          query = query.eq('trending', true);
    if (quick === 'beginner')          query = query.eq('beginner_friendly', true);
    if (quick === 'featured')          query = query.eq('featured', true);
    if (quick === 'free')              query = query.eq('has_free_tier', true);
    if (q) {
      query = query.or(
        `name.ilike.%${q}%,tagline.ilike.%${q}%,name_ar.ilike.%${q}%`
      );
    }

    const sortCol = sort === 'quality' ? 'quality_score'
      : sort === 'name' ? 'name'
      : 'popularity_score';
    query = query.order(sortCol, { ascending: sort === 'name' });
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({
      tools: data ?? [],
      total: count ?? 0,
      page,
      limit,
      hasMore: offset + limit < (count ?? 0),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
