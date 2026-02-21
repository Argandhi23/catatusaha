export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  cost_price: number;
  selling_price: number;
  stock: number; // <-- Baru ditambahkan
}

export interface ProductWithCategory extends Product {
  categories: { name: string } | null;
}

// Update TransactionDetail agar lebih fleksibel
export interface TransactionDetail {
  id: string;
  type: 'PENJUALAN' | 'PRODUKSI' | 'PEMASUKAN' | 'PENGELUARAN';
  description: string | null;
  amount: number; // Untuk pemasukan/pengeluaran umum
  quantity: number;
  snapshot_cost_price: number | null;
  snapshot_selling_price: number | null;
  transaction_date: string;
  products: { name: string } | null;
}