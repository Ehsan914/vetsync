'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { appointment } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getAppointments() {
  const userId = await getUserId()
  return db
    .select()
    .from(appointment)
    .where(eq(appointment.userId, userId))
    .orderBy(desc(appointment.appointmentDate))
}

export async function getAppointmentsByVet(vetId: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(appointment)
    .where(and(eq(appointment.userId, userId), eq(appointment.vetId, vetId)))
    .orderBy(desc(appointment.appointmentDate))
}

export async function getAppointmentsByPatient(patientId: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(appointment)
    .where(and(eq(appointment.userId, userId), eq(appointment.patientId, patientId)))
    .orderBy(desc(appointment.appointmentDate))
}

export async function createAppointment(data: {
  patientId: string
  vetId: string
  serviceId?: string
  appointmentDate: Date
  assistantId?: string
  notes?: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  const queueToken = nanoid(8).toUpperCase()
  
  await db.insert(appointment).values({
    id,
    userId,
    patientId: data.patientId,
    vetId: data.vetId,
    serviceId: data.serviceId,
    appointmentDate: data.appointmentDate,
    assistantId: data.assistantId,
    notes: data.notes,
    queueToken,
    status: 'scheduled',
  })
  
  revalidatePath('/dashboard/appointments')
  return { id, queueToken }
}

export async function updateAppointment(
  id: string,
  data: {
    status?: string
    isAbsent?: boolean
    notes?: string
  }
) {
  const userId = await getUserId()
  
  await db
    .update(appointment)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(appointment.id, id), eq(appointment.userId, userId)))
  
  revalidatePath('/dashboard/appointments')
}

export async function deleteAppointment(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(appointment)
    .where(and(eq(appointment.id, id), eq(appointment.userId, userId)))
  
  revalidatePath('/dashboard/appointments')
}

export async function markAbsentAppointment(vetId: string, count: number) {
  const userId = await getUserId()
  
  // Get all appointments for the vet in order
  const appointments = await getAppointmentsByVet(vetId)
  
  let absent = 0
  for (const apt of appointments) {
    if (absent >= count) break
    if (apt.status === 'scheduled' && !apt.isAbsent) {
      await updateAppointment(apt.id, {
        isAbsent: true,
        status: 'postponed',
      })
      absent++
    }
  }
  
  revalidatePath('/dashboard/appointments')
}
