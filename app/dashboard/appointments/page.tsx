'use client'

import { useState, useEffect } from 'react'
import { getAppointments, createAppointment, updateAppointment, deleteAppointment } from '@/app/actions/appointments'
import { getPatients } from '@/app/actions/patients'
import { getVets } from '@/app/actions/vets'

interface Appointment {
  id: string
  patientId: string
  vetId: string
  appointmentDate: Date | string
  status: string
  queueToken?: string | null
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<any[]>([])
  const [vets, setVets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    patientId: '',
    vetId: '',
    appointmentDate: new Date().toISOString().slice(0, 16),
  })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [appData, patData, vetData] = await Promise.all([getAppointments(), getPatients(), getVets()])
      setAppointments(appData)
      setPatients(patData)
      setVets(vetData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createAppointment({
        patientId: formData.patientId,
        vetId: formData.vetId,
        appointmentDate: new Date(formData.appointmentDate),
      })
      setFormData({ patientId: '', vetId: '', appointmentDate: new Date().toISOString().slice(0, 16) })
      setShowForm(false)
      fetchData()
    } catch (error) {
      console.error('Failed to create appointment:', error)
    }
  }

  return (
    <main className="p-6 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Appointments</h1>
      <button onClick={() => setShowForm(!showForm)} className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg">
        {showForm ? 'Cancel' : 'Schedule Appointment'}
      </button>
      
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-300 rounded-lg">
          <select value={formData.patientId} onChange={(e) => setFormData({...formData, patientId: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2">
            <option value="">Select Patient</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={formData.vetId} onChange={(e) => setFormData({...formData, vetId: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2">
            <option value="">Select Veterinarian</option>
            {vets.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <input type="datetime-local" value={formData.appointmentDate} onChange={(e) => setFormData({...formData, appointmentDate: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Schedule</button>
        </form>
      )}

      {loading ? <p>Loading...</p> : (
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr><th className="border px-4 py-2">Queue Token</th><th className="border px-4 py-2">Patient</th><th className="border px-4 py-2">Vet</th><th className="border px-4 py-2">Date/Time</th><th className="border px-4 py-2">Status</th><th className="border px-4 py-2">Actions</th></tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? <tr><td colSpan={6} className="border px-4 py-2 text-center">No appointments</td></tr> : appointments.map(a => {
              const patient = patients.find(p => p.id === a.patientId)
              const vet = vets.find(v => v.id === a.vetId)
              return <tr key={a.id}><td className="border px-4 py-2">{a.queueToken || '-'}</td><td className="border px-4 py-2">{patient?.name || '-'}</td><td className="border px-4 py-2">{vet?.name || '-'}</td><td className="border px-4 py-2">{new Date(a.appointmentDate).toLocaleString()}</td><td className="border px-4 py-2">{a.status}</td><td className="border px-4 py-2"><button onClick={async () => { await deleteAppointment(a.id); fetchData(); }} className="text-red-600">Delete</button></td></tr>
            })}
          </tbody>
        </table>
      )}
    </main>
  )
}
