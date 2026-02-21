'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// 1. FUNGSI INPUT PENJUALAN (Stok Berkurang)
// 1. FUNGSI INPUT PENJUALAN (Stok Berkurang)
export async function addPenjualan(prevState: any, formData: FormData) {
  const supabase = await createClient()
  const productId = formData.get('product_id') as string
  const quantity = parseInt(formData.get('quantity') as string)
  const date = formData.get('transaction_date') as string

  // Cek produk dan stok
  const { data: product } = await supabase.from('products').select('*').eq('id', productId).single()
  if (!product) return { error: 'Produk tidak ditemukan.' }
  
  // ALIH-ALIH THROW ERROR, KITA RETURN PESANNYA KE UI:
  if (product.stock < quantity) {
    return { error: `Gagal: Stok tidak mencukupi! (Sisa stok ${product.name} saat ini hanya: ${product.stock})` }
  }

  // Catat Transaksi
  const { error } = await supabase.from('transactions').insert({
    type: 'PENJUALAN',
    product_id: productId,
    quantity: quantity,
    snapshot_cost_price: product.cost_price,
    snapshot_selling_price: product.selling_price,
    amount: product.selling_price * quantity,
    transaction_date: date || new Date().toISOString().split('T')[0]
  })
  if (error) return { error: error.message }

  // Kurangi Stok Produk
  await supabase.from('products').update({ stock: product.stock - quantity }).eq('id', productId)

  revalidatePath('/')
  redirect('/')
}

// 2. FUNGSI INPUT PRODUKSI (Stok Bertambah)
export async function addProduksi(formData: FormData) {
  const supabase = await createClient()
  const productId = formData.get('product_id') as string
  const quantity = parseInt(formData.get('quantity') as string)
  const date = formData.get('transaction_date') as string

  const { data: product } = await supabase.from('products').select('*').eq('id', productId).single()
  if (!product) throw new Error('Produk tidak ditemukan')

  // Catat Transaksi
  const { error } = await supabase.from('transactions').insert({
    type: 'PRODUKSI',
    product_id: productId,
    quantity: quantity,
    snapshot_cost_price: product.cost_price,
    snapshot_selling_price: product.selling_price,
    amount: product.cost_price * quantity, // Uang Keluar (Modal)
    transaction_date: date || new Date().toISOString().split('T')[0]
  })
  if (error) throw new Error(error.message)

  // Tambah Stok Produk
  await supabase.from('products').update({ stock: product.stock + quantity }).eq('id', productId)

  revalidatePath('/')
  redirect('/')
}

// 3. FUNGSI ARUS KAS UMUM (Tanpa Produk - misal Listrik, Gaji)
export async function addArusKas(formData: FormData) {
  const supabase = await createClient()
  const type = formData.get('type') as string // 'PEMASUKAN' atau 'PENGELUARAN'
  const description = formData.get('description') as string
  const amount = parseFloat(formData.get('amount') as string)
  const date = formData.get('transaction_date') as string

  const { error } = await supabase.from('transactions').insert({
    type: type,
    description: description,
    amount: amount,
    quantity: 0,
    transaction_date: date || new Date().toISOString().split('T')[0]
  })
  if (error) throw new Error(error.message)

  revalidatePath('/')
  redirect('/')
}

// 4. FUNGSI HAPUS TRANSAKSI (Dengan Rollback Stok)
export async function deleteTransaction(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  // Ambil data transaksi sebelum dihapus
  const { data: trx } = await supabase.from('transactions').select('*').eq('id', id).single()
  if (!trx) return

  // Hapus transaksi
  const { error } = await supabase.from('transactions').delete().eq('id', id)
  if (error) throw new Error(error.message)

  // Rollback (Kembalikan) stok jika itu transaksi barang
  if (trx.product_id) {
    const { data: product } = await supabase.from('products').select('stock').eq('id', trx.product_id).single()
    if (product) {
      if (trx.type === 'PENJUALAN') {
        await supabase.from('products').update({ stock: product.stock + trx.quantity }).eq('id', trx.product_id)
      } else if (trx.type === 'PRODUKSI') {
        await supabase.from('products').update({ stock: product.stock - trx.quantity }).eq('id', trx.product_id)
      }
    }
  }

  revalidatePath('/')
}

// FUNGSI HAPUS KATEGORI
export async function deleteCategory(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/produk') // Refresh halaman produk setelah kategori dihapus
}

// ... (Biarkan fungsi addCategory, addProduct, deleteProduct yang lama tetap ada di file actions untuk Produk)