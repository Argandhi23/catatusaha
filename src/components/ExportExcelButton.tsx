'use client'

import * as XLSX from 'xlsx'
import { Download } from 'lucide-react'
import { TransactionDetail } from '@/app/types'

interface Props {
  transactions: TransactionDetail[]
  selectedMonth?: string // <-- Tambahkan ini untuk menerima data bulan dari Dashboard
}

export default function ExportExcelButton({ transactions, selectedMonth }: Props) {
  const handleExport = () => {
    if (!transactions || transactions.length === 0) {
      alert('Tidak ada data untuk diekspor pada periode ini.')
      return
    }

    // 1. Siapkan data yang rapi untuk dimasukkan ke Excel
    const dataToExport = transactions.map((trx, index) => {
      let masuk = 0
      let keluar = 0
      let keterangan = trx.description || '-'

      if (trx.type === 'PENJUALAN') {
        masuk = (trx.snapshot_selling_price || 0) * trx.quantity
        keterangan = `Penjualan (Qty: ${trx.quantity}) - ${trx.products?.name || 'Produk Dihapus'}`
      } else if (trx.type === 'PRODUKSI') {
        keluar = (trx.snapshot_cost_price || 0) * trx.quantity
        keterangan = `Produksi/Restok (Qty: ${trx.quantity}) - ${trx.products?.name || 'Produk Dihapus'}`
      } else if (trx.type === 'PEMASUKAN') {
        masuk = trx.amount || 0
      } else if (trx.type === 'PENGELUARAN') {
        keluar = trx.amount || 0
      }

      return {
        'No': index + 1,
        'Tanggal': new Date(trx.transaction_date).toLocaleDateString('id-ID'),
        'Tipe Transaksi': trx.type,
        'Keterangan': keterangan,
        'Pemasukan (Rp)': masuk,
        'Pengeluaran (Rp)': keluar,
      }
    })

    // 2. Buat Worksheet & Workbook
    const worksheet = XLSX.utils.json_to_sheet(dataToExport)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Keuangan')

    // 3. Tentukan Nama File Dinamis Berdasarkan Filter Bulan
    let fileName = 'Laporan_Keuangan_Semua_Waktu.xlsx'
    
    if (selectedMonth) {
      // Ubah format "2026-02" menjadi "Februari_2026" agar cantik
      const [year, month] = selectedMonth.split('-')
      const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1)
      const monthName = dateObj.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
      
      // Hilangkan spasi dan ganti dengan underscore untuk nama file
      fileName = `Laporan_Keuangan_${monthName.replace(' ', '_')}.xlsx`
    }

    // 4. Download file-nya!
    XLSX.writeFile(workbook, fileName)
  }

  return (
    <button 
      onClick={handleExport}
      className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm text-sm md:text-base"
    >
      <Download className="w-5 h-5" /> Export Excel
    </button>
  )
}