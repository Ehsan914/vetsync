'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { bill, billItem } from '@/lib/db/schema'
import { and, desc, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { nanoid } from 'nanoid'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getBills() {
  const userId = await getUserId()
  return db
    .select()
    .from(bill)
    .where(eq(bill.userId, userId))
    .orderBy(desc(bill.createdAt))
}

export async function getBillsByCustomer(customerId: string) {
  const userId = await getUserId()
  return db
    .select()
    .from(bill)
    .where(and(eq(bill.userId, userId), eq(bill.customerId, customerId)))
    .orderBy(desc(bill.createdAt))
}

export async function createBill(data: {
  customerId: string
  appointmentId?: string
  amount: string
  notes?: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(bill).values({
    id,
    userId,
    customerId: data.customerId,
    appointmentId: data.appointmentId,
    amount: data.amount,
    status: 'pending',
    notes: data.notes,
  })
  
  revalidatePath('/dashboard/billing')
  return id
}

export async function addBillItem(data: {
  billId: string
  serviceId?: string
  description: string
  quantity: number
  unitPrice: string
  subtotal: string
}) {
  const userId = await getUserId()
  const id = nanoid()
  
  await db.insert(billItem).values({
    id,
    userId,
    billId: data.billId,
    serviceId: data.serviceId,
    description: data.description,
    quantity: data.quantity,
    unitPrice: data.unitPrice,
    subtotal: data.subtotal,
  })
  
  revalidatePath('/dashboard/billing')
  return id
}

export async function updateBill(
  id: string,
  data: {
    status?: string
    paymentDate?: Date
    notes?: string
  }
) {
  const userId = await getUserId()
  
  await db
    .update(bill)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(bill.id, id), eq(bill.userId, userId)))
  
  revalidatePath('/dashboard/billing')
}

export async function deleteBill(id: string) {
  const userId = await getUserId()
  
  // Delete all bill items first
  await db.delete(billItem).where(eq(billItem.billId, id))
  
  // Then delete the bill
  await db
    .delete(bill)
    .where(and(eq(bill.id, id), eq(bill.userId, userId)))
  
  revalidatePath('/dashboard/billing')
}

export async function markBillAsPaid(id: string) {
  const userId = await getUserId()
  
  await db
    .update(bill)
    .set({ status: 'paid', paymentDate: new Date(), updatedAt: new Date() })
    .where(and(eq(bill.id, id), eq(bill.userId, userId)))
  
  revalidatePath('/dashboard/billing')
}
