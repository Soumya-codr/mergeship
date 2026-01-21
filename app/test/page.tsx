export default function TestPage() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">MergeShip Test Page</h1>
        <p className="text-xl">If you can see this, the deployment is working!</p>
        <div className="mt-8 space-y-2">
          <p>Supabase URL: {process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not found'}</p>
          <p>Supabase Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Found' : 'Not found'}</p>
        </div>
      </div>
    </div>
  )
}