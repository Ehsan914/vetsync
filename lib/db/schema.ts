import { pgTable, text, timestamp, boolean, integer, numeric } from 'drizzle-orm/pg-core'

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- App tables: VetSync ERP -----------------------------------------------

export const role = pgTable('role', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
})

export const customer = pgTable('customer', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  address: text('address'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const patient = pgTable('patient', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  customerId: text('customerId').notNull().references(() => customer.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  species: text('species').notNull(),
  breed: text('breed'),
  age: integer('age'),
  weight: numeric('weight'),
  medicalHistory: text('medicalHistory'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const vet = pgTable('vet', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().unique().references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  license: text('license'),
  specialization: text('specialization'),
  isActive: boolean('isActive').default(true),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const service = pgTable('service', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price').notNull(),
  duration: integer('duration'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const appointment = pgTable('appointment', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  patientId: text('patientId').notNull().references(() => patient.id, { onDelete: 'cascade' }),
  vetId: text('vetId').notNull().references(() => vet.id, { onDelete: 'cascade' }),
  assistantId: text('assistantId'),
  serviceId: text('serviceId').references(() => service.id, { onDelete: 'set null' }),
  appointmentDate: timestamp('appointmentDate').notNull(),
  status: text('status').notNull().default('scheduled'),
  notes: text('notes'),
  queueToken: text('queueToken'),
  isAbsent: boolean('isAbsent').default(false),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const prescription = pgTable('prescription', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  patientId: text('patientId').notNull().references(() => patient.id, { onDelete: 'cascade' }),
  vetId: text('vetId').notNull().references(() => vet.id, { onDelete: 'cascade' }),
  medication: text('medication').notNull(),
  dosage: text('dosage').notNull(),
  frequency: text('frequency'),
  duration: integer('duration'),
  notes: text('notes'),
  isActive: boolean('isActive').default(true),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const inventory = pgTable('inventory', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  itemName: text('itemName').notNull(),
  quantity: integer('quantity').notNull().default(0),
  unitPrice: numeric('unitPrice').notNull(),
  reorderLevel: integer('reorderLevel'),
  supplier: text('supplier'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const bill = pgTable('bill', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  customerId: text('customerId').notNull().references(() => customer.id, { onDelete: 'cascade' }),
  appointmentId: text('appointmentId').references(() => appointment.id, { onDelete: 'set null' }),
  amount: numeric('amount').notNull(),
  status: text('status').notNull().default('pending'),
  paymentDate: timestamp('paymentDate'),
  notes: text('notes'),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

export const billItem = pgTable('billItem', {
  id: text('id').primaryKey(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  billId: text('billId').notNull().references(() => bill.id, { onDelete: 'cascade' }),
  serviceId: text('serviceId').references(() => service.id, { onDelete: 'set null' }),
  description: text('description').notNull(),
  quantity: integer('quantity').default(1),
  unitPrice: numeric('unitPrice').notNull(),
  subtotal: numeric('subtotal').notNull(),
})
