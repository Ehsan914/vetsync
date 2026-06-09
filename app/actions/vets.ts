'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { vet } from '@/lib/db/schema'
import { desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getVets() {
  const userId = await getUserId()
  return db
    .select()
    .from(vet)
    .where(eq(vet.userId, userId))
    .orderBy(desc(vet.createdAt))
}

export async function createVet(vetUserId: string, data: {
  name: string
  license?: string
  specialization?: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(vet).values({
    id,
    userId: vetUserId,
    name: data.name,
    license: data.license,
    specialization: data.specialization,
  })
  
  revalidatePath('/dashboard/vets')
  return id
}

export async function updateVet(
  id: string,
  data: {
    name?: string
    license?: string
    specialization?: string
    isActive?: boolean
  }
) {
  const userId = await getUserId()
  
  await db
    .update(vet)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(vet.id, id))
  
  revalidatePath('/dashboard/vets')
}

export async function deleteVet(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(vet)
    .where(eq(vet.id, id))
  
  revalidatePath('/dashboard/vets')
}
