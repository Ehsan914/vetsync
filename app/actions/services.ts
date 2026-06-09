'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { service } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getServices() {
  const userId = await getUserId()
  return db
    .select()
    .from(service)
    .where(eq(service.userId, userId))
    .orderBy(desc(service.createdAt))
}

export async function createService(data: {
  name: string
  description?: string
  price: string
  duration?: number
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(service).values({
    id,
    userId,
    name: data.name,
    description: data.description,
    price: data.price,
    duration: data.duration,
  })
  
  revalidatePath('/dashboard/services')
  return id
}

export async function updateService(
  id: string,
  data: {
    name?: string
    description?: string
    price?: string
    duration?: number
  }
) {
  const userId = await getUserId()
  
  await db
    .update(service)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(service.id, id), eq(service.userId, userId)))
  
  revalidatePath('/dashboard/services')
}

export async function deleteService(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(service)
    .where(and(eq(service.id, id), eq(service.userId, userId)))
  
  revalidatePath('/dashboard/services')
}
