import { createClient } from '@/utils/supabase/server'
import { Product } from '../types'
import TransaksiForm from './TransaksiForm'

export default async function TransaksiPage() {
  const supabase = await createClient()

  const { data: products } = await supabase
    .from('products')
    .select('id, name, stock') // Pastikan stok ikut diambil
    .order('name') as { data: Product[] | null }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Catat Penjualan</h2>
        <p className="text-slate-500">Masukkan data penjualan produk ke pelanggan.</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm border-t-4 border-t-blue-500">
        {/* Panggil komponen Form yang kita buat tadi */}
        <TransaksiForm products={products} />
      </div>
    </div>
  )
}