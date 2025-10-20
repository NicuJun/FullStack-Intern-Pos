import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { isValidUrl, generateShortCode } from '@/lib/validators';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const originalUrl = body.originalUrl?.trim();
    const userId = body.userId;
    if (!originalUrl || !isValidUrl(originalUrl)) return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    for (let attempt=0; attempt<6; attempt++) {
      const short_code = generateShortCode(6);
      const { data, error } = await supabaseAdmin.from('links').insert({ user_id: userId, original_url: originalUrl, short_code }).select().single();
      if (error) {
        if ((error as any)?.code === '23505' || error.message?.includes('duplicate')) continue;
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const shortUrl = `${process.env.NEXT_PUBLIC_APP_URL || ''}/${short_code}`;
      return NextResponse.json({ shortUrl, link: data }, { status: 201 });
    }
    return NextResponse.json({ error: 'Could not generate unique short code' }, { status: 500 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const user_id = url.searchParams.get('user_id');
    if (!user_id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { data, error } = await supabaseAdmin.from('links').select('*').eq('user_id', user_id).order('created_at', { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ links: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const id = body.id;
    const user_id = body.user_id;
    if (!id || !user_id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { error } = await supabaseAdmin.from('links').delete().eq('id', id).eq('user_id', user_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
