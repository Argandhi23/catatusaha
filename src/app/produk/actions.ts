'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addCategory(formData: FormData) {
  const supabase = await createClient()
  const name = formData.get('name') as string

  const { error } = await supabase.from('categories').insert({ name })
  if (error) throw new Error(error.message)

  revalidatePath('/produk')
}

export async function addProduct(formData: FormData) {
  const supabase = await createClient()
  
  const name = formData.get('name') as string
  const category_id = formData.get('category_id') as string
  const cost_price = parseFloat(formData.get('cost_price') as string)
  const selling_price = parseFloat(formData.get('selling_price') as string)

  const { error } = await supabase.from('products').insert({
    name,
    category_id,
    cost_price,
    selling_price
  })

  if (error) throw new Error(error.message)

  revalidatePath('/produk')
}

export async function deleteProduct(formData: FormData) {
  const supabase = await createClient()
  const id = formData.get('id') as string

  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw new Error(error.message)

  revalidatePath('/produk')
}