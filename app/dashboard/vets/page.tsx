'use client'

import { useState, useEffect } from 'react'
import { getVets, deleteVet } from '@/app/actions/vets'

interface Vet {
  id: string
  name: string
  license?: string | null
  specialization?: string | null
  isActive?: boolean
}

export default function VetsPage() {
  const [vets, setVets] = useState<Vet[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchVets()
  }, [])

  async function fetchVets() {
    try {
      const data = await getVets()
      setVets(data)
    } catch (error) {
      console.error('Failed to fetch vets:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="p-6 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Veterinarians</h1>
      
      {loading ? <p>Loading...</p> : (
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr><th className="border px-4 py-2">Name</th><th className="border px-4 py-2">License</th><th className="border px-4 py-2">Specialization</th><th className="border px-4 py-2">Status</th><th className="border px-4 py-2">Actions</th></tr>
          </thead>
          <tbody>
            {vets.length === 0 ? <tr><td colSpan={5} className="border px-4 py-2 text-center">No vets added yet</td></tr> : vets.map(v => (
              <tr key={v.id}><td className="border px-4 py-2">{v.name}</td><td className="border px-4 py-2">{v.license || '-'}</td><td className="border px-4 py-2">{v.specialization || '-'}</td><td className="border px-4 py-2"><span className={`px-2 py-1 rounded text-white ${v.isActive ? 'bg-green-600' : 'bg-red-600'}`}>{v.isActive ? 'Active' : 'Inactive'}</span></td><td className="border px-4 py-2"><button onClick={async () => { await deleteVet(v.id); fetchVets(); }} className="text-red-600">Delete</button></td></tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
