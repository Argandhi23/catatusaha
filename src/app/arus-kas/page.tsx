import { addArusKas } from '../actions'
import SubmitButton from '@/components/SubmitButton'

export default function ArusKasPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Catat Arus Kas Lainnya</h2>
        <p className="text-slate-500">Catat biaya operasional, tagihan, atau pemasukan non-produk.</p>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-xl border border-slate-200 shadow-sm border-t-4 border-t-amber-500">
        <form action={addArusKas} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Jenis Transaksi</label>
            <select name="type" required className="w-full border border-slate-300 rounded-md px-4 py-3 bg-white focus:ring-2 focus:ring-amber-500 outline-none transition font-medium">
              <option value="PENGELUARAN">🔴 Pengeluaran (Biaya Listrik, Gaji, dll)</option>
              <option value="PEMASUKAN">🟢 Pemasukan Lain (Suntikan Dana, dll)</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Keterangan / Deskripsi</label>
            <input type="text" name="description" required className="w-full border border-slate-300 rounded-md px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 transition" placeholder="Contoh: Beli Bensin / Bayar Listrik Bulan Ini" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nominal (Rp)</label>
              <input type="number" name="amount" min="1" required className="w-full border border-slate-300 rounded-md px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 transition" placeholder="Contoh: 150000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Tanggal</label>
              <input type="date" name="transaction_date" defaultValue={new Date().toLocaleDateString('en-CA')} required className="w-full border border-slate-300 rounded-md px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-amber-500 transition" />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <SubmitButton label="Simpan Arus Kas" />
          </div>
        </form>
      </div>
    </div>
  )
}