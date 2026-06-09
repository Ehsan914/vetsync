'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { inventory } from '@/lib/db/schema'
import { and, desc, eq, lt } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getInventory() {
  const userId = await getUserId()
  return db
    .select()
    .from(inventory)
    .where(eq(inventory.userId, userId))
    .orderBy(desc(inventory.createdAt))
}

export async function getLowStockItems() {
  const userId = await getUserId()
  return db
    .select()
    .from(inventory)
    .where(
      and(
        eq(inventory.userId, userId),
        lt(inventory.quantity, inventory.reorderLevel)
      )
    )
    .orderBy(inventory.quantity)
}

export async function createInventoryItem(data: {
  itemName: string
  quantity: number
  unitPrice: string
  reorderLevel?: number
  supplier?: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(inventory).values({
    id,
    userId,
    itemName: data.itemName,
    quantity: data.quantity,
    unitPrice: data.unitPrice,
    reorderLevel: data.reorderLevel,
    supplier: data.supplier,
  })
  
  revalidatePath('/dashboard/inventory')
  return id
}

export async function updateInventoryItem(
  id: string,
  data: {
    itemName?: string
    quantity?: number
    unitPrice?: string
    reorderLevel?: number
    supplier?: string
  }
) {
  const userId = await getUserId()
  
  await db
    .update(inventory)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(inventory.id, id), eq(inventory.userId, userId)))
  
  revalidatePath('/dashboard/inventory')
}

export async function updateStock(id: string, quantityChange: number) {
  const userId = await getUserId()
  
  // Get current quantity
  const item = await db
    .select()
    .from(inventory)
    .where(and(eq(inventory.id, id), eq(inventory.userId, userId)))
    .then(r => r[0])
  
  if (!item) throw new Error('Item not found')
  
  const newQuantity = Math.max(0, (item.quantity || 0) + quantityChange)
  
  await db
    .update(inventory)
    .set({ quantity: newQuantity, updatedAt: new Date() })
    .where(and(eq(inventory.id, id), eq(inventory.userId, userId)))
  
  revalidatePath('/dashboard/inventory')
}

export async function deleteInventoryItem(id: string) {
  const userId = await getUserId()
  
  await db
    .delete(inventory)
    .where(and(eq(inventory.id, id), eq(inventory.userId, userId)))
  
  revalidatePath('/dashboard/inventory')
}
