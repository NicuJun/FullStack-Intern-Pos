'use client';
import { useState, FormEvent } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { isValidUrl } from '@/lib/validators';

export default function LinkForm({ onCreated }: { onCreated?: () => void }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [short, setShort] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setShort('');
    if (!isValidUrl(url)) return setError('Invalid URL');
    setLoading(true);
    const { data: session } = await supabase.auth.getSession();
    const userId = session?.session?.user?.id;
    if (!userId) return setError('Not authenticated');
    const res = await fetch('/api/links', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ originalUrl: url, userId }) });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) return setError(json?.error || 'Server error');
    setShort(json.shortUrl);
    setUrl('');
    onCreated?.();
  }

  function copyShort() { if (!short) return; navigator.clipboard.writeText(short); }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div>
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com/long/path" className={`w-full px-3 py-2 border rounded ${error ? 'border-red-500' : ''}`} />
      </div>
      <div className="flex gap-2">
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>Shorten</button>
        {short && (<button type="button" onClick={copyShort} className="px-4 py-2 border rounded">Copy</button>)}
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      {short && <div className="text-green-600 text-sm">Short URL: <a href={short} target="_blank" rel="noreferrer">{short}</a></div>}
    </form>
  );
}
