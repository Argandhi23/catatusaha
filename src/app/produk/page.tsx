import { createClient } from '@/utils/supabase/server'

import { Category, ProductWithCategory } from '../types'
import { Trash2, AlertCircle, Package } from 'lucide-react'
import { addCategory, addProduct, deleteProduct } from './actions'
import { deleteCategory } from '../actions'

export default async function ProdukPage() {
  const supabase = await createClient()

  // Ambil data kategori
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name') as { data: Category[] | null }

  // Ambil data produk beserta nama kategorinya DAN STOK
  const { data: products } = await supabase
    .from('products')
    .select('id, name, cost_price, selling_price, stock, categories(name)') 
    .order('name') as { data: ProductWithCategory[] | null }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Manajemen & Inventaris Produk</h2>
        <p className="text-slate-500">Kelola kategori, tambah produk, dan pantau sisa stok barang Anda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Kolom Kiri: Form Input */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col max-h-100">
            <h3 className="text-md font-semibold mb-4 text-slate-800">Manajemen Kategori</h3>

            <form action={addCategory} className="space-y-3 mb-4">
              <div className="flex gap-2">
                <input type="text" name="name" required placeholder="Kategori baru..." className="flex-1 border border-slate-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition text-sm" />
                <button type="submit" className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-md text-sm font-medium transition-colors">
                  Tambah
                </button>
              </div>
            </form>

            <div className="flex-1 overflow-y-auto pr-1 border-t border-slate-100 pt-4 space-y-2">
              <h4 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Daftar Kategori</h4>
              {categories?.length === 0 ? (
                <p className="text-sm text-slate-500 italic">Belum ada kategori.</p>
              ) : (
                categories?.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-md border border-slate-100 group">
                    <span className="text-sm text-slate-700 font-medium">{cat.name}</span>
                    <form action={deleteCategory}>
                      <input type="hidden" name="id" value={cat.id} />
                      <button type="submit" className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100" title="Hapus Kategori">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="text-md font-semibold mb-4 text-slate-800">Tambah Produk Baru</h3>
            <form action={addProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Produk</label>
                <input type="text" name="name" required className="w-full border border-slate-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Kategori</label>
                <select name="category_id" required className="w-full border border-slate-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition text-sm bg-white">
                  <option value="">-- Pilih Kategori --</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Modal (Rp)</label>
                  <input type="number" name="cost_price" min="0" required className="w-full border border-slate-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Jual (Rp)</label>
                  <input type="number" name="selling_price" min="0" required className="w-full border border-slate-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 transition text-sm" />
                </div>
              </div>
              <button type="submit" className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-medium transition-colors pt-2 mt-2">
                Simpan Produk
              </button>
            </form>
          </div>
        </div>

        {/* Kolom Kanan: Tabel Data Produk */}
        <div className="md:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-fit">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-6 py-4 font-medium">Nama Produk</th>
                  <th className="px-6 py-4 font-medium">Kategori</th>
                  <th className="px-6 py-4 font-medium">Modal</th>
                  <th className="px-6 py-4 font-medium">Jual</th>
                  <th className="px-6 py-4 font-medium">Sisa Stok</th>
                  <th className="px-6 py-4 font-medium text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500">Belum ada produk. Silakan tambah produk di samping.</td>
                  </tr>
                ) : (
                  products?.map((p) => {
                    const isLowStock = p.stock <= 5;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-800 flex items-center gap-2">
                          <Package className="w-4 h-4 text-slate-400" /> {p.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-md text-xs">
                            {p.categories?.name || 'Tanpa Kategori'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">Rp {p.cost_price.toLocaleString('id-ID')}</td>
                        <td className="px-6 py-4 text-slate-600">Rp {p.selling_price.toLocaleString('id-ID')}</td>
                        <td className="px-6 py-4">
                          {isLowStock ? (
                            <span className="flex items-center gap-1.5 text-red-600 font-bold bg-red-50 px-2 py-1 rounded-md w-max" title="Stok Menipis, Segera Restok/Produksi!">
                              <AlertCircle className="w-4 h-4" /> {p.stock}
                            </span>
                          ) : (
                            <span className="text-slate-700 font-medium px-2 py-1">
                              {p.stock}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <form action={deleteProduct}>
                            <input type="hidden" name="id" value={p.id} />
                            <button type="submit" className="text-slate-400 hover:text-red-500 transition-colors" title="Hapus Produk">
                              <Trash2 className="w-4 h-4 mx-auto" />
                            </button>
                          </form>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}