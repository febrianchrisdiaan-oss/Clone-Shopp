// src/app/vendor/products/add/page.tsx
'use client';

import { useState, useEffect } from 'react';
import AddProductStep1 from '@/components/vendor/AddProductStep1';
import AddProductStep2 from '@/components/vendor/AddProductStep2';
import { createClient } from '@/lib/supabase/client';
import { createProductAction } from '@/actions/product-actions';
import { useRouter } from 'next/navigation';

export default function AddProductPage() {
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<any[]>([]);
  const [formDataCombined, setFormDataCombined] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('*');
      if (data) setCategories(data);
    }
    fetchCategories();
  }, [supabase]);

  const handleNextStep = (step1Data: FormData) => {
    setFormDataCombined(step1Data);
    setStep(2);
  };

  const handleFinalSubmit = async (step2Data: FormData) => {
    if (!formDataCombined) return;
    setLoading(true);

    try {
      const finalData = new FormData();

      for (const [key, value] of formDataCombined.entries()) {
        finalData.append(key, value);
      }
      for (const [key, value] of step2Data.entries()) {
        finalData.append(key, value);
      }

      await createProductAction(finalData);
      router.push('/vendor/products');
    } catch (err: any) {
      alert(`Gagal menyimpan produk: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {step === 1 && (
        <AddProductStep1 categories={categories} onNext={handleNextStep} />
      )}
      {step === 2 && (
        <AddProductStep2 onBack={() => setStep(1)} onSubmit={handleFinalSubmit} loading={loading} />
      )}
    </div>
  );
}