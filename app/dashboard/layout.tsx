'use client'

import { authClient } from '@/lib/auth-client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getSession = async () => {
      const session = await authClient.getSession()
      if (!session?.user) {
        router.push('/sign-in')
      } else {
        setUser(session.user)
      }
      setLoading(false)
    }
    getSession()
  }, [router])

  const handleLogout = async () => {
    await authClient.signOut()
    router.push('/sign-in')
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-sm">
        <div className="space-y-1 p-4">
          <div className="px-2 py-3">
            <h1 className="text-xl font-bold text-blue-600">VetSync</h1>
            <p className="text-xs text-gray-500">Veterinary ERP</p>
          </div>
        </div>

        <nav className="space-y-1 px-2 py-4">
          <Link
            href="/dashboard"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/customers"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Customers
          </Link>
          <Link
            href="/dashboard/patients"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Patients
          </Link>
          <Link
            href="/dashboard/vets"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Vets
          </Link>
          <Link
            href="/dashboard/services"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Services
          </Link>
          <Link
            href="/dashboard/appointments"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Appointments
          </Link>
          <Link
            href="/dashboard/billing"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Billing
          </Link>
          <Link
            href="/dashboard/inventory"
            className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Inventory
          </Link>
        </nav>

        <div className="absolute bottom-0 left-0 w-64 border-t border-gray-200 p-4">
          <div className="mb-3 text-sm">
            <p className="font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full rounded-lg bg-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        <header className="border-b border-gray-200 bg-white px-8 py-4 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">VetSync Dashboard</h2>
        </header>
        <main className="p-8">{children}</main>
      </div>
    </div>
  )
}
