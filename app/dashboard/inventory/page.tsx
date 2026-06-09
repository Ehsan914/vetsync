'use client'

import { useState, useEffect } from 'react'
import { getInventory, createInventoryItem, updateInventoryItem, updateStock, deleteInventoryItem, getLowStockItems } from '@/app/actions/inventory'

interface InventoryItem {
  id: string
  itemName: string
  quantity: number
  unitPrice: string
  reorderLevel?: number | null
  supplier?: string | null
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ itemName: '', quantity: '', unitPrice: '', reorderLevel: '', supplier: '' })

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [itemData, lowStockData] = await Promise.all([getInventory(), getLowStockItems()])
      setItems(itemData)
      setLowStockItems(lowStockData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createInventoryItem({ itemName: formData.itemName, quantity: parseInt(formData.quantity), unitPrice: formData.unitPrice, reorderLevel: formData.reorderLevel ? parseInt(formData.reorderLevel) : undefined, supplier: formData.supplier })
      setFormData({ itemName: '', quantity: '', unitPrice: '', reorderLevel: '', supplier: '' })
      setShowForm(false)
      fetchData()
    } catch (error) {
      console.error('Failed to create item:', error)
    }
  }

  return (
    <main className="p-6 max-w-6xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-900">Inventory Management</h1>
      
      {lowStockItems.length > 0 && (
        <div className="mb-6 p-4 bg-red-100 border border-red-300 rounded">
          <h3 className="font-bold text-red-900 mb-2">Low Stock Items ({lowStockItems.length})</h3>
          <ul className="text-red-800">
            {lowStockItems.map(item => <li key={item.id}>{item.itemName}: {item.quantity} units</li>)}
          </ul>
        </div>
      )}

      <button onClick={() => setShowForm(!showForm)} className="mb-6 px-4 py-2 bg-blue-600 text-white rounded-lg">
        {showForm ? 'Cancel' : 'Add Item'}
      </button>
      
      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 border border-gray-300 rounded-lg">
          <input type="text" placeholder="Item Name" value={formData.itemName} onChange={(e) => setFormData({...formData, itemName: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <input type="number" placeholder="Quantity" value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <input type="number" step="0.01" placeholder="Unit Price" value={formData.unitPrice} onChange={(e) => setFormData({...formData, unitPrice: e.target.value})} required className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <input type="number" placeholder="Reorder Level" value={formData.reorderLevel} onChange={(e) => setFormData({...formData, reorderLevel: e.target.value})} className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <input type="text" placeholder="Supplier" value={formData.supplier} onChange={(e) => setFormData({...formData, supplier: e.target.value})} className="block w-full mb-2 border border-gray-300 rounded px-3 py-2" />
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Add Item</button>
        </form>
      )}

      {loading ? <p>Loading...</p> : (
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr><th className="border px-4 py-2">Item Name</th><th className="border px-4 py-2">Quantity</th><th className="border px-4 py-2">Unit Price</th><th className="border px-4 py-2">Supplier</th><th className="border px-4 py-2">Actions</th></tr>
          </thead>
          <tbody>
            {items.length === 0 ? <tr><td colSpan={5} className="border px-4 py-2 text-center">No items</td></tr> : items.map(item => (
              <tr key={item.id}><td className="border px-4 py-2">{item.itemName}</td><td className="border px-4 py-2">{item.quantity}</td><td className="border px-4 py-2">${item.unitPrice}</td><td className="border px-4 py-2">{item.supplier || '-'}</td><td className="border px-4 py-2"><button onClick={async () => { await updateStock(item.id, -1); fetchData(); }} className="text-blue-600 mr-2">-</button><button onClick={async () => { await updateStock(item.id, 1); fetchData(); }} className="text-blue-600 mr-2">+</button><button onClick={async () => { await deleteInventoryItem(item.id); fetchData(); }} className="text-red-600">Delete</button></td></tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
