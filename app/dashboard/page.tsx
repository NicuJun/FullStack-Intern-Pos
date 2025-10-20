'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';

export default function DashboardPage() {
  type Link = {
    id: string;
    original_url: string;
    short_code: string;
    click_count: number;
    created_at: string;
    user_id?: string | null;
  };
  const [originalUrl, setOriginalUrl] = useState('');
  const [links, setLinks] = useState<Link[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();


  const fetchLinks = async () => {
    setErrorMsg('');
    try {
      const session = await supabase.auth.getSession();
      const userId = session.data?.session?.user?.id;
      if (!userId) {
        setLinks([]);
        return;
      }
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) setErrorMsg(error.message);
      else setLinks((data as Link[]) || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load links');
    }
  };

  useEffect(() => {

    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.push('/login');
        return;
      }
      await fetchLinks();
    };
    init();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      fetchLinks();
    });

    return () => {

      try {
        sub.subscription.unsubscribe();
      } catch {
        // ignore
      }
    };
  }, [router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      new URL(originalUrl);
    } catch {
      setErrorMsg('Invalid URL');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    const session = await supabase.auth.getSession();
    const userId = session.data?.session?.user?.id;
    if (!userId) {
      setLoading(false);
      router.push('/login');
      return;
    }
    const res = await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl, userId }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) setErrorMsg(json.error || 'Server error');
    else {
      setSuccessMsg('Short link created');
      setOriginalUrl('');
      fetchLinks();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete link?')) return;
    const session = await supabase.auth.getSession();
    const userId = session.data?.session?.user?.id;
    const res = await fetch('/api/links', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, user_id: userId }),
    });
    if (!res.ok) {
      const j = await res.json();
      setErrorMsg(j.error || 'Delete failed');
    } else {
      fetchLinks();
    }
  };

  const handleCopy = (short_code: string) => {
    const short = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/${short_code}`;
    navigator.clipboard.writeText(short);
    setSuccessMsg('Copied to clipboard');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        {errorMsg && <div className="bg-red-100 text-red-700 p-2 mb-4 rounded">{errorMsg}</div>}
        {successMsg && <div className="bg-green-100 text-green-700 p-2 mb-4 rounded">{successMsg}</div>}
        <form onSubmit={handleCreate} className="flex gap-2 mb-6">
          <input value={originalUrl} onChange={e => setOriginalUrl(e.target.value)} placeholder="https://example.com/very/long/url" className="flex-1 p-2 border rounded" />
          <button className="px-4 py-2 bg-blue-600 text-white rounded">{loading ? '...' : 'Shorten'}</button>
        </form>
        <div className="overflow-x-auto">
          <table className="w-full text-sm bg-white rounded shadow">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 text-left">Original</th>
                <th className="p-2 text-left">Short</th>
                <th className="p-2 text-center">Clicks</th>
                <th className="p-2 text-center">Created</th>
                <th className="p-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {links.map(link => (
                <tr key={link.id} className="border-t">
                  <td title={link.original_url} className="p-2 truncate max-w-xs">{link.original_url}</td>
                  <td className="p-2">
                    <button className="text-blue-600" onClick={() => handleCopy(link.short_code)}>
                      {process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/{link.short_code}
                    </button>
                  </td>
                  <td className="p-2 text-center">{link.click_count}</td>
                  <td className="p-2 text-center">{new Date(link.created_at).toLocaleString()}</td>
                  <td className="p-2 text-center">
                    <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleDelete(link.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
