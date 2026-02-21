import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Sidebar from '@/components/Sidebar'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CatatUsaha - Solusi UMKM',
  description: 'Pencatatan keuangan dan produksi UMKM',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      {/* Tambahkan flex-col untuk mobile (agar konten turun ke bawah topbar) dan md:flex-row untuk desktop */}
      <body className={`${inter.className} bg-slate-50 text-slate-900 flex flex-col md:flex-row min-h-screen`}>
        
        {/* Panggil Sidebar yang sudah kita pisahkan */}
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-[100vw]">
          {children}
        </main>

      </body>
    </html>
  )
}