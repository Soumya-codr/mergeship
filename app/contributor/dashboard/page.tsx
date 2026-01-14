import dynamic from 'next/dynamic'

// Force dynamic rendering - don't try to statically generate this page!
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// TRUE NUCLEAR FIX: Disable ALL SSR for entire dashboard route
const ClientDashboard = dynamic(() => import('./client-dashboard'), {
  ssr: false, // NOTHING renders on server!
  loading: () => (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading...</p>
      </div>
    </div>
  )
})

export default function DashboardPage() {
  return <ClientDashboard />
}
