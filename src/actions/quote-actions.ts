// src/actions/quote-actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function deleteQuoteRequest(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from('quote_requests').delete().eq('id', id);
  if (error) throw new Error(error.message);
  
  revalidatePath('/vendor/quotes');
}