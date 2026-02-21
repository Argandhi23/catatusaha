'use client'

import { useActionState } from 'react'
import { addPenjualan } from '../actions'
import { Product } from '../types'
import SubmitButton from '@/components/SubmitButton'
import { AlertCircle } from 'lucide-react'

export default function TransaksiForm({ products }: { products: Product[] | null }) {
  // Hook modern React untuk menangkap error dari Server Action
  const [state, formAction] = useActionState(addPenjualan, { error: '' })

  return (
    <form action={formAction} className="space-y-6">
      
      {/* NOTIFIKASI ERROR MODERN */}
      {state?.error && (
        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-md flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
          <p className="text-red-700 font-medium text-sm">{state.error}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Produk</label>
        <select name="product_id" required className="w-full border border-slate-300 rounded-md px-4 py-3 bg-white focus:ring-2 focus:ring-blue-500 outline-none transition">
          <option value="">-- Pilih Produk --</option>
          {products?.map((p) => (
            <option key={p.id} value={p.id}>{p.name} (Stok: {p.stock})</option>
          ))}
        </select>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Jumlah (Qty)</label>
          <input type="number" name="quantity" min="1" required className="w-full border border-slate-300 rounded-md px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition" placeholder="Masukkan jumlah..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Tanggal Transaksi</label>
          <input type="date" name="transaction_date" defaultValue={new Date().toLocaleDateString('en-CA')} required className="w-full border border-slate-300 rounded-md px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500 transition" />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <SubmitButton label="Simpan Penjualan" />
      </div>
    </form>
  )
}