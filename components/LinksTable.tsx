'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

type LinksTableProps = { refreshSignal?: unknown };

type Link = {
  id: string;
  original_url: string;
  short_code: string;
  click_count: number;
  created_at: string;
};

export default function LinksTable({ refreshSignal }: LinksTableProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => { fetchLinks(); const listener = () => fetchLinks(); window.addEventListener('links:reload', listener); return () => window.removeEventListener('links:reload', listener); }, [refreshSignal]);

  async function fetchLinks() {
    setLoading(true);
    const session = await supabase.auth.getSession();
    const userId = session?.data?.session?.user?.id;
    if (!userId) { setLinks([]); setLoading(false); return; }
    const res = await fetch(`/api/links?user_id=${userId}`);
    const json = await res.json();
    setLinks(json.links ?? []);
    setLoading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete link?')) return;
    const session = await supabase.auth.getSession();
    const userId = session?.data?.session?.user?.id;
    const res = await fetch('/api/links', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, user_id: userId }) });
    if (res.ok) fetchLinks();
  }

  function copy(short_code: string) {
    navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/${short_code}`);
  }

  return (
    <div>
      {loading ? <div>Loading...</div> : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th>Original</th>
              <th>Short</th>
              <th>Clicks</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {links.map((l) => (
              <tr key={l.id} className="border-t">
                <td title={l.original_url} className="truncate max-w-xs">{l.original_url}</td>
                <td><button onClick={() => copy(l.short_code)}>{process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/{l.short_code}</button></td>
                <td>{l.click_count}</td>
                <td>{new Date(l.created_at).toLocaleString()}</td>
                <td><button className="text-red-600" onClick={() => handleDelete(l.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
