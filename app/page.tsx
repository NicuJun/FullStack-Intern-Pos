import Link from 'next/link';
export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-4">Welcome to Test Shortener</h1>
        <div className="space-y-3">
          <Link href="/login" className="w-full inline-block text-center px-4 py-2 bg-blue-600 text-white rounded">Sign in</Link>
          <Link href="/register" className="w-full inline-block text-center px-4 py-2 border rounded">Register</Link>
          <Link href="/dashboard" className="w-full inline-block text-center px-4 py-2 border rounded">Go to Dashboard</Link>
        </div>
      </div>
    </main>
  )
}
