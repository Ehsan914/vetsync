'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { customer } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getCustomers() {
  const userId = await getUserId()
  return db
    .select()
    .from(customer)
    .where(eq(customer.userId, userId))
    .orderBy(desc(customer.createdAt))
}

export async function createCustomer(data: {
  name: string
  email?: string
  phone?: string
  address?: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(customer).values({
    id,
    userId,
    name: data.name,
    email: data.email,
    phone: data.phone,
    address: data.address,
  })
  
  revalidatePath('/')
  return id
}

export async function updateCustomer(
  id: string,
  data: {
    name?: string
    email?: string
    phone?: string
    address?: string
  }
) {
  const userId = await getUserId()
  
  await db
    .update(customer)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(customer.id, id), eq(customer.userId, userId)))
  
  revalidatePath('/')
}

export async function deleteCustomer(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(customer)
    .where(and(eq(customer.id, id), eq(customer.userId, userId)))
  
  revalidatePath('/')
}
