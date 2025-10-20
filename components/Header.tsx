'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data?.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/');
  }

  return (
    <header className="w-full px-4 py-3 border-b bg-white">
      <div className="max-w-4xl mx-auto flex justify-between items-center">
        <Link href="/" className="font-bold text-lg">Shorty</Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <div className="text-sm">{user.email}</div>
              <button className="px-3 py-1 border rounded" onClick={signOut}>Sign out</button>
            </>
          ) : (
            <Link href="/login" className="px-3 py-1 border rounded">Sign in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
