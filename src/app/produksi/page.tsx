import { createClient } from '@/utils/supabase/server'
import { addProduksi } from '../actions'
import { Product } from '../types'
import SubmitButton from '@/components/SubmitButton'

export default async function ProduksiPage() {
  const supabase = await createClient()

  // Ambil data produk untuk dropdown
  const { data: products } = await supabase.from('products').select('id, name, stock').order('name') as { data: Product[] | null }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Input Produksi / Restok</h2>
        <p className="text-slate-500">Catat produk yang baru selesai diproduksi untuk menambah stok.</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm border-t-4 border-t-purple-500">
        <form action={addProduksi} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Pilih Produk (Yang Diproduksi)</label>
            <select name="product_id" required className="w-full border border-slate-300 rounded-md px-4 py-3 bg-white focus:ring-2 focus:ring-purple-500 outline-none transition">
              <option value="">-- Pilih Produk --</option>
              {products?.map((p) => (
                <option key={p.id} value={p.id}>{p.name} (Stok saat ini: {p.stock})</option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Jumlah Diproduksi</label>
              <input type="number" name="quantity" min="1" required className="w-full border border-slate-300 rounded-md px-4 py-3 outline-none focus:ring-2 focus:ring-purple-500 transition" placeholder="Contoh: 50" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Tanggal Produksi</label>
              <input type="date" name="transaction_date" defaultValue={new Date().toLocaleDateString('en-CA')} required className="w-full border border-slate-300 rounded-md px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-purple-500 transition" />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <SubmitButton label="Simpan Produksi (Tambah Stok)" />
          </div>
        </form>
      </div>
    </div>
  )
}