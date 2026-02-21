'use client'

import { useState } from 'react'
import { LayoutDashboard, Package, Receipt, Menu, X, PlusCircle, Factory, Banknote } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'


export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(false)
    const pathname = usePathname()

    // Fungsi kecil untuk mengecek menu mana yang sedang aktif
    const isActive = (path: string) => pathname === path

    return (
        <>
            {/* Topbar Khusus Mobile (Hanya muncul di HP) */}
            <div className="md:hidden flex items-center justify-between bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-30">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Receipt className="text-white w-5 h-5" />
                    </div>
                    <h1 className="text-xl font-bold text-slate-800">CatatUsaha</h1>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    className="p-2 -mr-2 text-slate-600 hover:text-slate-900 focus:outline-none"
                >
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            {/* Overlay Hitam Transparan saat Sidebar HP terbuka */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Utama */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="px-4 py-6 flex items-center justify-between md:justify-start">
                    <div className="flex items-center gap-2 px-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <Receipt className="text-white w-5 h-5" />
                        </div>
                        <h1 className="text-xl font-bold text-slate-800">CatatUsaha</h1>
                    </div>
                    {/* Tombol Close untuk Mobile */}
                    <button
                        onClick={() => setIsOpen(false)}
                        className="md:hidden p-1 text-slate-400 hover:text-slate-800 focus:outline-none"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Navigasi Menu */}
                <nav className="flex flex-col gap-2 px-4">
                    <Link
                        href="/"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors ${isActive('/') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                    >
                        <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <Link
                        href="/produk"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors ${isActive('/produk') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                            }`}
                    >
                        <Package className="w-4 h-4" /> Produk & Kategori
                    </Link>

                    <Link
                        href="/transaksi"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors ${isActive('/transaksi') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        <PlusCircle className="w-4 h-4" /> Penjualan Produk
                    </Link>

                    {/* Menu Baru: Produksi */}
                    <Link
                        href="/produksi"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors ${isActive('/produksi') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        <Factory className="w-4 h-4" /> Input Produksi / Restok
                    </Link>

                    {/* Menu Baru: Arus Kas Lainnya */}
                    <Link
                        href="/arus-kas"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md font-medium transition-colors ${isActive('/arus-kas') ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        <Banknote className="w-4 h-4" /> Arus Kas Lainnya
                    </Link>
                </nav>
            </aside>
        </>
    )
}