import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { customer, patient, appointment, bill } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    redirect('/sign-in')
  }

  const userId = session.user.id

  // Fetch statistics
  const [customers, patients, appointments, bills] = await Promise.all([
    db.select().from(customer).where(eq(customer.userId, userId)),
    db.select().from(patient).where(eq(patient.userId, userId)),
    db.select().from(appointment).where(eq(appointment.userId, userId)),
    db.select().from(bill).where(eq(bill.userId, userId)),
  ])

  const customerCount = customers.length
  const patientCount = patients.length
  const appointmentCount = appointments.length
  const billCount = bills.length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome to VetSync</h1>
        <p className="mt-2 text-gray-600">Manage your veterinary clinic operations</p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Customers"
          value={customerCount}
          description="Active customers"
          color="blue"
        />
        <StatCard
          title="Patients"
          value={patientCount}
          description="Total patients"
          color="green"
        />
        <StatCard
          title="Appointments"
          value={appointmentCount}
          description="Total appointments"
          color="purple"
        />
        <StatCard
          title="Billing"
          value={billCount}
          description="Total bills"
          color="orange"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Quick Actions</h2>
          <div className="space-y-2">
            <a
              href="/dashboard/customers/new"
              className="block rounded-lg bg-blue-600 px-4 py-2 text-center text-white hover:bg-blue-700"
            >
              Add Customer
            </a>
            <a
              href="/dashboard/appointments/new"
              className="block rounded-lg bg-green-600 px-4 py-2 text-center text-white hover:bg-green-700"
            >
              Schedule Appointment
            </a>
            <a
              href="/dashboard/services/new"
              className="block rounded-lg bg-purple-600 px-4 py-2 text-center text-white hover:bg-purple-700"
            >
              Add Service
            </a>
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">System Status</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Database</span>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Authentication</span>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Server</span>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                Running
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  description,
  color,
}: {
  title: string
  value: number
  description: string
  color: 'blue' | 'green' | 'purple' | 'orange'
}) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200',
    green: 'bg-green-50 border-green-200',
    purple: 'bg-purple-50 border-purple-200',
    orange: 'bg-orange-50 border-orange-200',
  }

  const textColors = {
    blue: 'text-blue-900',
    green: 'text-green-900',
    purple: 'text-purple-900',
    orange: 'text-orange-900',
  }

  return (
    <div className={`rounded-lg border-2 ${colorClasses[color]} p-6`}>
      <p className={`text-sm font-medium ${textColors[color]}`}>{title}</p>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      <p className="mt-1 text-xs text-gray-600">{description}</p>
    </div>
  )
}
