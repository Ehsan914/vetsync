'use client'

import { useState, useEffect } from 'react'
import { getServices, createService, updateService, deleteService } from '@/app/actions/services'

interface Service {
  id: string
  name: string
  description?: string | null
  price: string
  duration?: number | null
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', description: '', price: '', duration: '' })
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    fetchServices()
  }, [])

  async function fetchServices() {
    try {
      const data = await getServices()
      setServices(data)
    } catch (error) {
      console.error('Failed to fetch services:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      if (editingId) {
        await updateService(editingId, { ...formData, duration: formData.duration ? parseInt(formData.duration) : undefined })
        setEditingId(null)
      } else {
        await createService({ ...formData, duration: formData.duration ? parseInt(formData.duration) : undefined })
      }
      setFormData({ name: '', description: '', price: '', duration: '' })
      setShowForm(false)
      fetchServices()
    } catch (error) {
      console.error('Failed to save service:', error)
    }
  }

  return (
    <main className="p-6 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Services</h1>
      <button onClick={() => setShowForm(!showForm)} className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg">
        {showForm ? 'Cancel' : 'Add Service'}
      </button>
      
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-300 rounded-lg">
          <input type="text" placeholder="Service Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <textarea placeholder="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <input type="number" step="0.01" placeholder="Price" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <input type="number" placeholder="Duration (minutes)" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Save Service</button>
        </form>
      )}

      {loading ? <p>Loading...</p> : (
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr><th className="border px-4 py-2">Name</th><th className="border px-4 py-2">Price</th><th className="border px-4 py-2">Duration</th><th className="border px-4 py-2">Actions</th></tr>
          </thead>
          <tbody>
            {services.map(s => (
              <tr key={s.id}><td className="border px-4 py-2">{s.name}</td><td className="border px-4 py-2">${s.price}</td><td className="border px-4 py-2">{s.duration ? `${s.duration}min` : '-'}</td><td className="border px-4 py-2"><button onClick={async () => { await deleteService(s.id); fetchServices(); }} className="text-red-600">Delete</button></td></tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
