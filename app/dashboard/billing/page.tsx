'use client'

import { useState, useEffect } from 'react'
import { getBills, createBill, updateBill, deleteBill, markBillAsPaid } from '@/app/actions/bills'
import { getCustomers } from '@/app/actions/customers'

interface Bill {
  id: string
  customerId: string
  amount: string
  status: string
  createdAt?: Date | string | null
}

export default function BillingPage() {
  const [bills, setBills] = useState<Bill[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ customerId: '', amount: '' })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [billData, custData] = await Promise.all([getBills(), getCustomers()])
      setBills(billData)
      setCustomers(custData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createBill({ customerId: formData.customerId, amount: formData.amount })
      setFormData({ customerId: '', amount: '' })
      setShowForm(false)
      fetchData()
    } catch (error) {
      console.error('Failed to create bill:', error)
    }
  }

  return (
    <main className="p-6 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Billing</h1>
      <button onClick={() => setShowForm(!showForm)} className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg">
        {showForm ? 'Cancel' : 'Create Bill'}
      </button>
      
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-300 rounded-lg">
          <select value={formData.customerId} onChange={(e) => setFormData({...formData, customerId: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2">
            <option value="">Select Customer</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="number" step="0.01" placeholder="Amount" value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Create Bill</button>
        </form>
      )}

      {loading ? <p>Loading...</p> : (
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr><th className="border px-4 py-2">Customer</th><th className="border px-4 py-2">Amount</th><th className="border px-4 py-2">Status</th><th className="border px-4 py-2">Actions</th></tr>
          </thead>
          <tbody>
            {bills.length === 0 ? <tr><td colSpan={4} className="border px-4 py-2 text-center">No bills</td></tr> : bills.map(b => {
              const customer = customers.find(c => c.id === b.customerId)
              return <tr key={b.id}><td className="border px-4 py-2">{customer?.name || '-'}</td><td className="border px-4 py-2">${b.amount}</td><td className="border px-4 py-2"><span className={`px-2 py-1 rounded text-white ${b.status === 'paid' ? 'bg-green-600' : 'bg-yellow-600'}`}>{b.status}</span></td><td className="border px-4 py-2">{b.status === 'pending' && <button onClick={async () => { await markBillAsPaid(b.id); fetchData(); }} className="text-green-600 mr-2">Mark Paid</button>}<button onClick={async () => { await deleteBill(b.id); fetchData(); }} className="text-red-600">Delete</button></td></tr>
            })}
          </tbody>
        </table>
      )}
    </main>
  )
}
