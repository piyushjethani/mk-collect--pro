'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Package,
  Plus,
  Search,
  Filter,
  ExternalLink,
  Edit,
  Trash2,
  AlertCircle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sparkles,
} from 'lucide-react';
import { getAdminProducts, deleteAdminProduct, getAdminCategories } from '@/services/admin.service';
import { formatINR } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  // Deletion modal state
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCategories = async () => {
    try {
      const cats = await getAdminCategories();
      setCategories(cats || []);
    } catch (err) {
      console.warn('Could not load categories for filter:', err);
    }
  };

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminProducts({
        page,
        limit: 10,
        search: search.trim() || undefined,
        category: category || undefined,
        status: status || undefined,
        sort,
      });

      setProducts(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 10, totalPages: 1 });
    } catch (err) {
      console.error('Failed to load products:', err);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, [page, search, category, status, sort]);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadProducts();
  };

  const handleDelete = async () => {
    if (!deletingProduct) return;

    setIsDeleting(true);
    try {
      await deleteAdminProduct(deletingProduct.id);
      toast.success(`Product "${deletingProduct.name}" archived successfully`);
      setDeletingProduct(null);
      loadProducts();
    } catch (err) {
      console.error('Failed to delete product:', err);
      toast.error(err.message || 'Failed to archive product');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
            Product Catalog ({meta.total})
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Manage handwoven heirlooms, inventory stock, variants, and bridal collections.
          </p>
        </div>

        <Link
          href="/admin/dashboard/products/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs sm:text-sm font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-rose-light shadow-sm">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="sm:col-span-5 relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
            />
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Category Dropdown */}
          <div className="sm:col-span-3">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="sm:col-span-2">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="sm:col-span-2">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </form>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-rose-light shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
            <p className="text-xs text-[var(--text-secondary)] font-medium">Fetching catalog items...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
            <h3 className="font-serif text-base font-bold text-burgundy mb-1">No products found</h3>
            <p className="text-xs text-[var(--text-secondary)] max-w-sm mx-auto mb-4">
              Try adjusting your search criteria or add a new luxury outfit to the catalog.
            </p>
            <Link
              href="/admin/dashboard/products/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add Product
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-blush/30 border-b border-rose-light text-[var(--text-secondary)] uppercase font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Ensemble</th>
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Base Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-light/40">
                {products.map((product) => {
                  const isOutOfStock = product.totalStock === 0;
                  const isLowStock = product.totalStock > 0 && product.totalStock <= 3;

                  return (
                    <tr key={product.id} className="hover:bg-blush/20 transition-colors">
                      {/* Image & Title */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-16 rounded-md overflow-hidden bg-blush/30 border border-rose-light flex-shrink-0">
                            <Image
                              src={product.primaryImage}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <Link
                              href={`/admin/dashboard/products/${product.id}/edit`}
                              className="font-serif font-bold text-burgundy hover:text-[var(--text-primary)] text-sm line-clamp-1"
                            >
                              {product.name}
                            </Link>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {product.isNew && (
                                <span className="text-xs bg-burgundy text-white px-1.5 py-0.2 rounded font-bold uppercase">
                                  New
                                </span>
                              )}
                              {product.isTrending && (
                                <span className="text-xs bg-champagne text-ink px-1.5 py-0.2 rounded font-bold uppercase">
                                  Trending
                                </span>
                              )}
                              <span className="text-xs text-[var(--text-muted)] font-medium">
                                {product.variantsCount} {product.variantsCount === 1 ? 'variant' : 'variants'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)] font-medium">
                        {product.sku}
                      </td>

                      {/* Category */}
                      <td className="py-3 px-4 text-ink font-medium">
                        {product.category?.name || '—'}
                      </td>

                      {/* Base Price */}
                      <td className="py-3 px-4 font-bold text-burgundy">
                        {formatINR(product.basePrice)}
                      </td>

                      {/* Stock */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            isOutOfStock
                              ? 'bg-red-100 text-red-800'
                              : isLowStock
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {product.totalStock} in stock
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                            product.status === 'PUBLISHED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Live preview */}
                          <Link
                            href={`/product/${product.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-blush/60 transition-colors"
                            title="Preview on live store"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          {/* Edit */}
                          <Link
                            href={`/admin/dashboard/products/${product.id}/edit`}
                            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-blush/60 transition-colors"
                            title="Edit Product"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          {/* Delete */}
                          <button
                            onClick={() => setDeletingProduct(product)}
                            className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                            title="Archive Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-rose-light bg-blush/10 text-xs">
            <span className="text-[var(--text-secondary)]">
              Showing page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong> ({meta.total} products)
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-[var(--text-secondary)] hover:bg-rose-light"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(Math.min(meta.totalPages, page + 1))}
                disabled={page === meta.totalPages}
                className="p-1.5 rounded-lg border border-rose-light bg-white disabled:opacity-40 text-[var(--text-secondary)] hover:bg-rose-light"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Delete/Archive */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-rose-light shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-lg font-bold text-burgundy mb-2">
              Archive Product?
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-6">
              Are you sure you want to archive &ldquo;{deletingProduct.name}&rdquo;? It will be safely removed from the storefront and marked as archived.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeletingProduct(null)}
                className="px-5 py-2.5 rounded-full border border-rose-light text-[var(--text-secondary)] hover:bg-rose-light text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors flex items-center gap-2"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                Yes, Archive Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}