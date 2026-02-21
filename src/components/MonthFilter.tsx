'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { CalendarDays } from 'lucide-react'

export default function MonthFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentMonth = searchParams.get('month') || ''

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    if (val) {
      router.push(`/?month=${val}`) // Tambahkan parameter bulan ke URL
    } else {
      router.push(`/`) // Kembali ke semua waktu
    }
  }

  // Generate daftar 6 bulan terakhir secara otomatis
  const options = []
  const date = new Date()
  for (let i = 0; i < 6; i++) {
    const d = new Date(date.getFullYear(), date.getMonth() - i, 1)
    const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` // Format: YYYY-MM
    const label = d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    options.push({ val, label })
  }

  return (
    <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-3 py-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500 transition">
      <CalendarDays className="w-5 h-5 text-slate-400" />
      <select
        value={currentMonth}
        onChange={handleChange}
        className="bg-transparent text-slate-700 text-sm md:text-base outline-none font-medium cursor-pointer"
      >
        <option value="">Semua Waktu</option>
        {options.map(opt => (
          <option key={opt.val} value={opt.val}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}