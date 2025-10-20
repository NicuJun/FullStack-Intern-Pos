
import { NextResponse } from 'next/server';
// @ts-ignore 
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

function generateShortCode(length = 6) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

export async function POST(req: Request) {
    try {
        const { originalUrl } = await req.json();

        if (!originalUrl || !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(originalUrl)) {
            return NextResponse.json({ error: 'Некоректний URL' }, { status: 400 });
        }


        const supabase = createRouteHandlerClient({ cookies });

        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json({ error: 'Неавторизований користувач' }, { status: 401 });
        }


        const shortCode = generateShortCode();
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const shortUrl = `${baseUrl}/${shortCode}`;


        const { data, error } = await supabase.from('links').insert([
            {
                user_id: user.id,
                original_url: originalUrl,
                short_code: shortCode,
                short_url: shortUrl,
            },
        ]);

        if (error) {
            console.error('Insert error:', error.message);
            if (error.message.includes('duplicate key')) {
                return NextResponse.json({ error: 'Код уже існує' }, { status: 409 });
            }
            return NextResponse.json({ error: 'Помилка при збереженні' }, { status: 500 });
        }

        return NextResponse.json({
            message: 'Успіх!',
            shortUrl,
        });
    } catch (err) {
        console.error('Server error:', err);
        return NextResponse.json({ error: 'Внутрішня помилка сервера' }, { status: 500 });
    }
}
