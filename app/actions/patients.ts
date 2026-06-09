'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { patient } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getPatients() {
  const userId = await getUserId()
  return db
    .select()
    .from(patient)
    .where(eq(patient.userId, userId))
    .orderBy(desc(patient.createdAt))
}

export async function getPatientsByCustomer(customerId: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(patient)
    .where(and(eq(patient.userId, userId), eq(patient.customerId, customerId)))
    .orderBy(desc(patient.createdAt))
}

export async function createPatient(data: {
  customerId: string
  name: string
  species: string
  breed?: string
  age?: number
  weight?: string
  medicalHistory?: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(patient).values({
    id,
    userId,
    customerId: data.customerId,
    name: data.name,
    species: data.species,
    breed: data.breed,
    age: data.age,
    weight: data.weight,
    medicalHistory: data.medicalHistory,
  })
  
  revalidatePath('/dashboard/patients')
  return id
}

export async function updatePatient(
  id: string,
  data: {
    name?: string
    species?: string
    breed?: string
    age?: number
    weight?: string
    medicalHistory?: string
  }
) {
  const userId = await getUserId()
  
  await db
    .update(patient)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(patient.id, id), eq(patient.userId, userId)))
  
  revalidatePath('/dashboard/patients')
}

export async function deletePatient(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(patient)
    .where(and(eq(patient.id, id), eq(patient.userId, userId)))
  
  revalidatePath('/dashboard/patients')
}
