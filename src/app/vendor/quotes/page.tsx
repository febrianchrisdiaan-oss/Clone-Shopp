// src/app/vendor/quotes/page.tsx
import { createClient } from '@/lib/supabase/server';
import QuoteRequestsTable from '@/components/vendor/QuoteRequestsTable';

export default async function QuoteRequestsPage() {
  const supabase = await createClient();
  const { data: quotes } = await supabase.from('quote_requests').select('*').order('created_at', { ascending: false });

  return <QuoteRequestsTable initialQuotes={quotes || []} />;
}