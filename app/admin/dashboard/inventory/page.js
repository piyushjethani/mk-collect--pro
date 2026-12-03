'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Boxes,
  Search,
  AlertTriangle,
  CheckCircle,
  Save,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getAdminProducts, updateInventory } from '@/services/admin.service';
import { toast } from 'sonner';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStock, setFilterStock] = useState('ALL'); // 'ALL' | 'LOW' | 'OUT'
  const [stockEdits, setStockEdits] = useState({});
  const [savingId, setSavingId] = useState(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await getAdminProducts({ limit: 100 });
      setProducts(res.data?.products || res.products || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStockChange = (variantId, val) => {
    setStockEdits((prev) => ({
      ...prev,
      [variantId]: val,
    }));
  };

  const handleSaveStock = async (variantId, currentStock) => {
    const val = stockEdits[variantId] !== undefined ? stockEdits[variantId] : currentStock;
    const num = parseInt(val, 10);
    if (isNaN(num) || num < 0) {
      toast.error('Stock must be a valid non-negative number');
      return;
    }

    setSavingId(variantId);
    try {
      await updateInventory(variantId, num);
      toast.success('Inventory stock updated');
      setStockEdits((prev) => {
        const copy = { ...prev };
        delete copy[variantId];
        return copy;
      });
      fetchInventory();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update stock');
    } finally {
      setSavingId(null);
    }
  };

  // Flatten variants for stats
  const allVariants = products.flatMap((p) =>
    (p.variants || []).map((v) => ({ ...v, productName: p.name, productSlug: p.slug }))
  );
  const lowStockCount = allVariants.filter((v) => v.stock > 0 && v.stock <= 5).length;
  const outOfStockCount = allVariants.filter((v) => v.stock === 0).length;

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.variants || []).some((v) => v.sku?.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchSearch) return false;

    if (filterStock === 'LOW') {
      return (p.variants || []).some((v) => v.stock > 0 && v.stock <= 5);
    }
    if (filterStock === 'OUT') {
      return (p.variants || []).some((v) => v.stock === 0);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl lg:text-3xl font-bold text-burgundy">
            Inventory & Stock Manager
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Real-time multi-variant inventory control across all couture sizes and colors.
          </p>
        </div>
        <button
          onClick={fetchInventory}
          className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] border border-rose-light rounded-lg hover:bg-blush/40 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-rose-light shadow-xs">
          <p className="text-xs text-[var(--text-muted)] font-medium">Total Tracked Variants</p>
          <p className="font-serif text-2xl font-bold text-ink mt-1">{allVariants.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-amber-200 shadow-xs">
          <p className="text-xs text-amber-700 font-medium flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Low Stock (1-5 units)
          </p>
          <p className="font-serif text-2xl font-bold text-amber-700 mt-1">{lowStockCount}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-red-200 shadow-xs">
          <p className="text-xs text-red-700 font-medium flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Out of Stock (0 units)
          </p>
          <p className="font-serif text-2xl font-bold text-red-700 mt-1">{outOfStockCount}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl border border-rose-light shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-[var(--line)] rounded-lg focus:outline-none focus:border-burgundy"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'LOW', 'OUT'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterStock(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                filterStock === tab
                  ? 'bg-burgundy text-white shadow-xs'
                  : 'bg-[var(--bg2)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {tab === 'ALL' ? 'All Products' : tab === 'LOW' ? 'Low Stock' : 'Out of Stock'}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-rose-light shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-[var(--text-muted)]">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-burgundy" />
            Loading inventory records...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <Boxes className="w-10 h-10 mx-auto text-[var(--text-muted)] mb-3" />
            <h3 className="text-base font-semibold text-ink">No matching products found</h3>
          </div>
        ) : (
          <div className="divide-y divide-rose-light/60">
            {filteredProducts.map((p) => {
              const totalStock = (p.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0);

              return (
                <div key={p.id} className="p-4 sm:p-5">
                  {/* Product Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-rose-light/40">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-base font-bold text-burgundy">{p.name}</h3>
                        <Link
                          href={`/product/${p.slug}`}
                          target="_blank"
                          className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">Base SKU: {p.sku}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-[var(--text-secondary)]">
                        Total Stock: <strong className="text-ink font-mono">{totalStock}</strong> units
                      </span>
                      <span className="text-xs font-semibold text-[var(--text-secondary)] bg-rose-light/50 px-2 py-0.5 rounded">
                        {(p.variants || []).length} Variants
                      </span>
                    </div>
                  </div>

                  {/* Variants List */}
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(p.variants || []).map((v) => {
                      const currentVal =
                        stockEdits[v.id] !== undefined ? stockEdits[v.id] : v.stock;
                      const hasChanged =
                        stockEdits[v.id] !== undefined && stockEdits[v.id] !== v.stock.toString();

                      return (
                        <div
                          key={v.id}
                          className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                            v.stock === 0
                              ? 'bg-red-50/50 border-red-200'
                              : v.stock <= 5
                              ? 'bg-amber-50/50 border-amber-200'
                              : 'bg-[var(--bg2)] border-[var(--line)]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              {v.color && (
                                <span className="text-xs font-bold text-[var(--text-primary)]">
                                  {v.color.name}
                                </span>
                              )}
                              {v.size && (
                                <span className="text-xs font-semibold bg-white px-1.5 py-0.2 rounded border border-[var(--line)]">
                                  {v.size.name}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">{v.sku}</p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              value={currentVal}
                              onChange={(e) => handleStockChange(v.id, e.target.value)}
                              className="w-16 text-center text-xs font-mono font-bold py-1 border border-[var(--line)] rounded bg-white focus:outline-none focus:border-burgundy"
                            />
                            {hasChanged && (
                              <button
                                onClick={() => handleSaveStock(v.id, v.stock)}
                                disabled={savingId === v.id}
                                className="p-1.5 bg-burgundy hover:bg-deep-rose text-white rounded transition"
                                title="Save new stock"
                              >
                                {savingId === v.id ? (
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Save className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
