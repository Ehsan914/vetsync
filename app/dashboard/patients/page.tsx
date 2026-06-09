'use client'

import { useState, useEffect } from 'react'
import { getPatients, createPatient, updatePatient, deletePatient } from '@/app/actions/patients'
import { getCustomers } from '@/app/actions/customers'

interface Patient {
  id: string
  customerId: string
  name: string
  species: string
  breed?: string | null
  age?: number | null
  weight?: string | null
  medicalHistory?: string | null
}

interface Customer {
  id: string
  name: string
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    customerId: '',
    name: '',
    species: '',
    breed: '',
    age: '',
    weight: '',
    medicalHistory: '',
  })
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      setLoading(true)
      const [patientsData, customersData] = await Promise.all([
        getPatients(),
        getCustomers(),
      ])
      setPatients(patientsData)
      setCustomers(customersData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      if (editingId) {
        await updatePatient(editingId, {
          name: formData.name,
          species: formData.species,
          breed: formData.breed || undefined,
          age: formData.age ? parseInt(formData.age) : undefined,
          weight: formData.weight || undefined,
          medicalHistory: formData.medicalHistory || undefined,
        })
        setEditingId(null)
      } else {
        await createPatient({
          customerId: formData.customerId,
          name: formData.name,
          species: formData.species,
          breed: formData.breed || undefined,
          age: formData.age ? parseInt(formData.age) : undefined,
          weight: formData.weight || undefined,
          medicalHistory: formData.medicalHistory || undefined,
        })
      }
      
      setFormData({
        customerId: '',
        name: '',
        species: '',
        breed: '',
        age: '',
        weight: '',
        medicalHistory: '',
      })
      setShowForm(false)
      fetchData()
    } catch (error) {
      console.error('Failed to save patient:', error)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this patient?')) return
    try {
      await deletePatient(id)
      fetchData()
    } catch (error) {
      console.error('Failed to delete patient:', error)
    }
  }

  const getCustomerName = (customerId: string) => {
    return customers.find(c => c.id === customerId)?.name || 'Unknown'
  }

  return (
    <main className="p-6 max-w-6xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
        <p className="text-gray-600">Manage all patient records</p>
      </div>

      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        {showForm ? 'Cancel' : 'Add Patient'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-300 rounded-lg">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <select
              value={formData.customerId}
              onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
              required
              className="border border-gray-300 rounded px-3 py-2"
            >
              <option value="">Select Customer</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Patient Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Species (e.g., Dog, Cat)"
              value={formData.species}
              onChange={(e) => setFormData({ ...formData, species: e.target.value })}
              required
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Breed"
              value={formData.breed}
              onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="number"
              placeholder="Age"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Weight"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              className="border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <textarea
            placeholder="Medical History"
            value={formData.medicalHistory}
            onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
            rows={3}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            {editingId ? 'Update' : 'Create'} Patient
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-gray-600">Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-100">
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left">Name</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Customer</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Species</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Breed</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Age</th>
                <th className="border border-gray-300 px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="border border-gray-300 px-4 py-2 text-center text-gray-600">
                    No patients yet
                  </td>
                </tr>
              ) : (
                patients.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="border border-gray-300 px-4 py-2">{p.name}</td>
                    <td className="border border-gray-300 px-4 py-2">{getCustomerName(p.customerId)}</td>
                    <td className="border border-gray-300 px-4 py-2">{p.species}</td>
                    <td className="border border-gray-300 px-4 py-2">{p.breed || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2">{p.age || '-'}</td>
                    <td className="border border-gray-300 px-4 py-2">
                      <button
                        onClick={() => {
                          setEditingId(p.id)
                          setFormData({
                            customerId: p.customerId,
                            name: p.name,
                            species: p.species,
                            breed: p.breed || '',
                            age: p.age?.toString() || '',
                            weight: p.weight || '',
                            medicalHistory: p.medicalHistory || '',
                          })
                          setShowForm(true)
                        }}
                        className="text-blue-600 hover:underline mr-2"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
