import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(req: Request, { params }: { params: Record<string,string> }) {
  const code = params.code;
  if (!code) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const { data, error } = await supabaseAdmin.from('links').select('*').eq('short_code', code).single();
  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await supabaseAdmin.from('links').update({ click_count: (data.click_count || 0) + 1 }).eq('id', data.id);
  return NextResponse.redirect(data.original_url, 307);
}
