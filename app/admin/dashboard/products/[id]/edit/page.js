'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { getAdminProductById } from '@/services/admin.service';
import { Loader2, AlertCircle } from 'lucide-react';

export default function EditProductPage() {
  const params = useParams();
  const productId = params?.id;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;
      try {
        setLoading(true);
        const res = await getAdminProductById(productId);
        setProduct(res);
      } catch (err) {
        console.error('Failed to load product for edit:', err);
        setError(err.message || 'Product not found');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
          <p className="text-xs text-[var(--text-secondary)] font-medium">Loading ensemble specifications...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm flex items-center gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <span>{error || 'Product could not be loaded for editing.'}</span>
      </div>
    );
  }

  return <ProductForm initialData={product} isEdit={true} />;
}
