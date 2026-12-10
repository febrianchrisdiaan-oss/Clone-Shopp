// src/actions/sales-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deleteSale(saleId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('sales').delete().eq('id', saleId);
  if (error) throw new Error(error.message);
  
  revalidatePath('/vendor/sales');
  revalidatePath('/vendor/sales/active');
  revalidatePath('/vendor/sales/completed');
  revalidatePath('/vendor/sales/cancelled');
}

export async function bulkDeleteSales(saleIds: string[]) {
  if (!saleIds || saleIds.length === 0) return;
  const supabase = await createClient();
  const { error } = await supabase.from('sales').delete().in('id', saleIds);
  if (error) throw new Error(error.message);

  revalidatePath('/vendor/sales');
  revalidatePath('/vendor/sales/active');
  revalidatePath('/vendor/sales/completed');
  revalidatePath('/vendor/sales/cancelled');
}