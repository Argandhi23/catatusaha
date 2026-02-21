import { createClient } from '@/utils/supabase/server'
import { TransactionDetail } from './types'
import { TrendingUp, Wallet, ArrowDownCircle, Trash2, PlusCircle, Trophy, Medal, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { deleteTransaction } from './actions'
import ExportExcelButton from '@/components/ExportExcelButton'
import MonthFilter from '@/components/MonthFilter'

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ month?: string, page?: string, type?: string }> }) {
  const supabase = await createClient()
  
  // Await searchParams
  const sp = await searchParams;
  const selectedMonth = sp.month; 
  const currentPage = parseInt(sp.page || '1', 10);
  const selectedType = sp.type || 'SEMUA'; // Default filter tab
  const ITEMS_PER_PAGE = 10;

  // 1. CEK STOK KRITIS
  const { data: lowStockProducts } = await supabase
    .from('products')
    .select('id, name, stock')
    .lte('stock', 5)
    .order('stock', { ascending: true })

  // 2. AMBIL SEMUA TRANSAKSI SESUAI BULAN
  let query = supabase
    .from('transactions')
    .select('id, type, description, amount, quantity, snapshot_cost_price, snapshot_selling_price, transaction_date, products(name)')
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (selectedMonth) {
    const year = parseInt(selectedMonth.split('-')[0])
    const month = parseInt(selectedMonth.split('-')[1])
    const startDate = `${selectedMonth}-01`
    const endDate = new Date(year, month, 0).toISOString().split('T')[0] 
    query = query.gte('transaction_date', startDate).lte('transaction_date', endDate)
  }

  const { data: transactions } = await query as { data: TransactionDetail[] | null }

  // 3. KALKULASI KEUANGAN (Dihitung dari SELURUH transaksi bulan ini, abaikan Tab Filter)
  let totalPemasukan = 0;
  let totalPengeluaran = 0;
  const productSales: Record<string, { name: string, qty: number, omset: number }> = {};

  transactions?.forEach((trx) => {
    if (trx.type === 'PENJUALAN') {
      const omset = (trx.snapshot_selling_price || 0) * trx.quantity;
      totalPemasukan += omset;

      if (trx.products?.name) {
        const pName = trx.products.name;
        if (!productSales[pName]) productSales[pName] = { name: pName, qty: 0, omset: 0 };
        productSales[pName].qty += trx.quantity;
        productSales[pName].omset += omset;
      }
    }
    else if (trx.type === 'PEMASUKAN') totalPemasukan += trx.amount || 0;
    else if (trx.type === 'PRODUKSI') totalPengeluaran += (trx.snapshot_cost_price || 0) * trx.quantity;
    else if (trx.type === 'PENGELUARAN') totalPengeluaran += trx.amount || 0;
  });

  const labaBersih = totalPemasukan - totalPengeluaran;
  const topProducts = Object.values(productSales).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const maxQty = topProducts.length > 0 ? topProducts[0].qty : 1;

  // 4. FILTER LOKAL UNTUK TABEL BERDASARKAN TAB YANG DIPILIH
  const filteredTransactions = selectedType === 'SEMUA' 
    ? transactions 
    : transactions?.filter(trx => trx.type === selectedType);

  // 5. PAGINATION LOKAL
  const totalItems = filteredTransactions?.length || 0;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const paginatedTransactions = filteredTransactions?.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Fungsi pembuat URL untuk Tombol Next/Prev
  const buildPageUrl = (newPage: number) => {
    const params = new URLSearchParams();
    if (selectedMonth) params.set('month', selectedMonth);
    if (selectedType !== 'SEMUA') params.set('type', selectedType);
    if (newPage > 1) params.set('page', newPage.toString());
    return `/?${params.toString()}`;
  }

  // Fungsi pembuat URL untuk Tab Filter
  const buildTypeUrl = (newType: string) => {
    const params = new URLSearchParams();
    if (selectedMonth) params.set('month', selectedMonth);
    if (newType !== 'SEMUA') params.set('type', newType);
    // Kita biarkan 'page' kosong agar saat ganti tab, otomatis mulai dari halaman 1
    return `/?${params.toString()}`;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-10">
      
      {/* HEADER & TOMBOL */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard Keuangan</h2>
          <p className="text-slate-500">Pantau arus kas, produk terlaris, dan laporan usaha Anda.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <MonthFilter />
          <ExportExcelButton transactions={transactions || []} selectedMonth={selectedMonth} />
          <Link href="/transaksi" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-medium transition-colors shadow-sm text-sm md:text-base">
            <PlusCircle className="w-5 h-5" /> Catat Penjualan
          </Link>
        </div>
      </div>

      {/* ALERT STOK KRITIS */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 md:p-5 rounded-r-xl flex items-start gap-3 shadow-sm animate-in fade-in slide-in-from-top-2">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-red-800 font-bold text-lg">Peringatan: Ada {lowStockProducts.length} Produk Kritis!</h3>
            <p className="text-red-700 mt-1">
              Segera lakukan <Link href="/produksi" className="font-bold underline hover:text-red-900 transition-colors">Restok / Produksi</Link> agar pelanggan tidak kehabisan barang.
            </p>
          </div>
        </div>
      )}

      {/* KARTU RINGKASAN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Wallet className="w-6 h-6" /></div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Pemasukan</p>
            <h3 className="text-xl font-bold text-slate-800">Rp {totalPemasukan.toLocaleString('id-ID')}</h3>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-lg"><ArrowDownCircle className="w-6 h-6" /></div>
          <div>
            <p className="text-sm font-medium text-slate-500">Total Pengeluaran</p>
            <h3 className="text-xl font-bold text-rose-600">Rp {totalPengeluaran.toLocaleString('id-ID')}</h3>
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-start gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp className="w-6 h-6" /></div>
          <div>
            <p className="text-sm font-medium text-slate-500">Laba Bersih</p>
            <h3 className={`text-xl font-bold ${labaBersih >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {labaBersih >= 0 ? '+' : '-'} Rp {Math.abs(labaBersih).toLocaleString('id-ID')}
            </h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEADERBOARD */}
        <div className="lg:col-span-1 bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl border border-slate-700 shadow-sm p-6 text-white h-fit">
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h3 className="text-lg font-bold">Produk Terlaris</h3>
          </div>
          <div className="space-y-5">
            {topProducts.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-4">Belum ada data penjualan.</p>
            ) : (
              topProducts.map((p, index) => (
                <div key={p.name} className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="font-medium flex items-center gap-2 truncate pr-2">
                      {index === 0 && <Medal className="w-4 h-4 text-yellow-400 flex-shrink-0" />}
                      {index === 1 && <Medal className="w-4 h-4 text-slate-300 flex-shrink-0" />}
                      {index === 2 && <Medal className="w-4 h-4 text-amber-600 flex-shrink-0" />}
                      {index > 2 && <span className="w-4 text-center text-slate-400 flex-shrink-0">{index + 1}.</span>}
                      <span className="truncate">{p.name}</span>
                    </span>
                    <span className="font-bold text-blue-300 whitespace-nowrap">{p.qty} Terjual</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div className={`h-2 rounded-full ${index === 0 ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'bg-blue-500'}`} style={{ width: `${(p.qty / maxQty) * 100}%` }}></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* TABEL TRANSAKSI DENGAN TAB FILTER & PAGINATION */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-fit flex flex-col">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold text-slate-800">Riwayat Transaksi</h3>
              <span className="text-xs font-medium bg-white border border-slate-200 px-2 py-1 rounded text-slate-500">
                {totalItems} Data
              </span>
            </div>

            {/* TAB FILTER (Semua, Penjualan, Produksi, Pemasukan, Pengeluaran) */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide w-full sm:w-auto">
              {['SEMUA', 'PENJUALAN', 'PRODUKSI', 'PEMASUKAN', 'PENGELUARAN'].map((t) => (
                <Link 
                  key={t} 
                  href={buildTypeUrl(t)} 
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors border ${
                    selectedType === t 
                    ? 'bg-slate-800 text-white border-slate-800' 
                    : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {t === 'SEMUA' ? 'Semua Riwayat' : t}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Tipe</th>
                  <th className="px-4 py-3 font-medium min-w-[200px]">Keterangan</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Masuk/Keluar</th>
                  <th className="px-4 py-3 font-medium text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTransactions?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-slate-500 italic">Tidak ada transaksi untuk filter ini.</td>
                  </tr>
                ) : (
                  paginatedTransactions?.map((trx) => {
                    let masuk = 0;
                    let keluar = 0;
                    let keterangan = trx.description || '-';

                    if (trx.type === 'PENJUALAN') {
                      masuk = (trx.snapshot_selling_price || 0) * trx.quantity;
                      keterangan = `Penjualan (Qty: ${trx.quantity}) - ${trx.products?.name || 'Produk Dihapus'}`;
                    } else if (trx.type === 'PRODUKSI') {
                      keluar = (trx.snapshot_cost_price || 0) * trx.quantity;
                      keterangan = `Produksi (Qty: ${trx.quantity}) - ${trx.products?.name || 'Produk Dihapus'}`;
                    } else if (trx.type === 'PEMASUKAN') masuk = trx.amount || 0;
                    else if (trx.type === 'PENGELUARAN') keluar = trx.amount || 0;

                    const typeColors: Record<string, string> = {
                      'PENJUALAN': 'bg-blue-100 text-blue-700',
                      'PRODUKSI': 'bg-purple-100 text-purple-700',
                      'PEMASUKAN': 'bg-emerald-100 text-emerald-700',
                      'PENGELUARAN': 'bg-rose-100 text-rose-700',
                    };

                    return (
                      <tr key={trx.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{new Date(trx.transaction_date).toLocaleDateString('id-ID')}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase ${typeColors[trx.type]}`}>
                            {trx.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-800 min-w-[200px] whitespace-normal leading-relaxed">{keterangan}</td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap">
                          {masuk > 0 ? <span className="text-emerald-600">+ {masuk.toLocaleString('id-ID')}</span> : null}
                          {keluar > 0 ? <span className="text-rose-600">- {keluar.toLocaleString('id-ID')}</span> : null}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <form action={deleteTransaction}>
                            <input type="hidden" name="id" value={trx.id} />
                            <button type="submit" className="text-slate-400 hover:text-red-500 transition-colors p-2" title="Hapus Transaksi">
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

          {/* KONTROL PAGINATION */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100 bg-slate-50">
              <span className="text-sm text-slate-500 hidden sm:inline-block">
                Menampilkan {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} dari {totalItems}
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <Link 
                  href={currentPage > 1 ? buildPageUrl(currentPage - 1) : '#'} 
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${currentPage > 1 ? 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 shadow-sm' : 'text-slate-400 bg-transparent cursor-not-allowed pointer-events-none'}`}
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </Link>
                <span className="text-sm font-medium text-slate-600 sm:hidden">Hal {currentPage}/{totalPages}</span>
                <Link 
                  href={currentPage < totalPages ? buildPageUrl(currentPage + 1) : '#'} 
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${currentPage < totalPages ? 'text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 shadow-sm' : 'text-slate-400 bg-transparent cursor-not-allowed pointer-events-none'}`}
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}