import dynamic from 'next/dynamic'

// NUCLEAR FIX: Disable ALL server-side rendering for dashboard
const DashboardClient = dynamic(() => import('./client-dashboard'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading dashboard...</p>
      </div>
    </div>
  )
})

export default function DashboardPage() {
  return <DashboardClient />
}