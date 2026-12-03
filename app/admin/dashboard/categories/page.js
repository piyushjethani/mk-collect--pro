'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Layers,
  Plus,
  Edit,
  Trash2,
  ChevronDown,
  ChevronRight,
  Loader2,
  X,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  createAdminSubcategory,
  updateAdminSubcategory,
  deleteAdminSubcategory,
} from '@/services/admin.service';
import { toast } from 'sonner';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});

  // Category Modal State
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [categoryImage, setCategoryImage] = useState('');
  const [categoryOrder, setCategoryOrder] = useState(0);
  const [isCategorySaving, setIsCategorySaving] = useState(false);

  // Subcategory Modal State
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [targetCategoryId, setTargetCategoryId] = useState('');
  const [editingSubcategory, setEditingSubcategory] = useState(null);
  const [subName, setSubName] = useState('');
  const [subSlug, setSubSlug] = useState('');
  const [subOrder, setSubOrder] = useState(0);
  const [isSubSaving, setIsSubSaving] = useState(false);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getAdminCategories();
      setCategories(data || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const toggleCategoryExpand = (id) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Category Open Modal
  const openCategoryModal = (cat = null) => {
    if (cat) {
      setEditingCategory(cat);
      setCategoryName(cat.name);
      setCategorySlug(cat.slug);
      setCategoryDescription(cat.description || '');
      setCategoryImage(cat.imageUrl || cat.image || '');
      setCategoryOrder(cat.displayOrder || 0);
    } else {
      setEditingCategory(null);
      setCategoryName('');
      setCategorySlug('');
      setCategoryDescription('');
      setCategoryImage('');
      setCategoryOrder(categories.length);
    }
    setCategoryModalOpen(true);
  };

  // Save Category
  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      toast.error('Category name is required');
      return;
    }

    const payload = {
      name: categoryName.trim(),
      slug: (
        categorySlug.trim() ||
        categoryName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      ),
      description: categoryDescription.trim() || null,
      imageUrl: categoryImage.trim() || null,
      displayOrder: parseInt(categoryOrder, 10) || 0,
      isActive: true,
    };

    setIsCategorySaving(true);
    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory.id, payload);
        toast.success(`Category "${categoryName}" updated!`);
      } else {
        await createAdminCategory(payload);
        toast.success(`Category "${categoryName}" created!`);
      }
      setCategoryModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to save category');
    } finally {
      setIsCategorySaving(false);
    }
  };

  // Delete Category
  const handleDeleteCategory = async (cat) => {
    if (!confirm(`Are you sure you want to delete category "${cat.name}"?`)) return;

    try {
      await deleteAdminCategory(cat.id);
      toast.success(`Category "${cat.name}" deleted!`);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to delete category');
    }
  };

  // Subcategory Open Modal
  const openSubModal = (catId, sub = null) => {
    setTargetCategoryId(catId);
    if (sub) {
      setEditingSubcategory(sub);
      setSubName(sub.name);
      setSubSlug(sub.slug);
      setSubOrder(sub.displayOrder || 0);
    } else {
      setEditingSubcategory(null);
      setSubName('');
      setSubSlug('');
      setSubOrder(0);
    }
    setSubModalOpen(true);
  };

  // Save Subcategory
  const handleSaveSubcategory = async (e) => {
    e.preventDefault();
    if (!subName.trim()) {
      toast.error('Subcategory name is required');
      return;
    }

    const payload = {
      categoryId: targetCategoryId,
      name: subName.trim(),
      slug: (
        subSlug.trim() ||
        subName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      ),
      displayOrder: parseInt(subOrder, 10) || 0,
      isActive: true,
    };

    setIsSubSaving(true);
    try {
      if (editingSubcategory) {
        await updateAdminSubcategory(editingSubcategory.id, payload);
        toast.success(`Subcategory "${subName}" updated!`);
      } else {
        await createAdminSubcategory(payload);
        toast.success(`Subcategory "${subName}" created!`);
      }
      setSubModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to save subcategory');
    } finally {
      setIsSubSaving(false);
    }
  };

  // Delete Subcategory
  const handleDeleteSubcategory = async (sub) => {
    if (!confirm(`Delete subcategory "${sub.name}"?`)) return;

    try {
      await deleteAdminSubcategory(sub.id);
      toast.success(`Subcategory "${sub.name}" deleted`);
      loadCategories();
    } catch (err) {
      toast.error(err.message || 'Failed to delete subcategory');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy">
            Categories & Subcategories
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            Organize bridal arch categories, ethnic silhouettes, and subcategory filters.
          </p>
        </div>

        <button
          onClick={() => openCategoryModal()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-burgundy hover:bg-deep-rose text-white text-xs sm:text-sm font-semibold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {/* Categories List */}
      <div className="bg-white rounded-2xl border border-rose-light shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="w-8 h-8 text-burgundy animate-spin mx-auto mb-3" />
            <p className="text-xs text-[var(--text-secondary)] font-medium">Loading categories...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center">
            <Layers className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
            <h3 className="font-serif text-base font-bold text-burgundy mb-1">No categories yet</h3>
            <button
              onClick={() => openCategoryModal()}
              className="mt-3 px-4 py-2 rounded-full bg-burgundy text-white text-xs font-semibold"
            >
              Create First Category
            </button>
          </div>
        ) : (
          <div className="divide-y divide-rose-light/40">
            {categories.map((cat) => {
              const isExpanded = expandedCategories[cat.id];
              const productCount = cat._count?.products || 0;

              return (
                <div key={cat.id} className="p-4 sm:p-5 hover:bg-blush/10 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Category Details */}
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleCategoryExpand(cat.id)}
                        className="p-1 rounded-lg hover:bg-rose-light text-[var(--text-secondary)] transition-colors"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      {/* Mughal Arch Thumbnail */}
                      <div className="relative w-12 h-14 rounded-t-2xl rounded-b-md overflow-hidden bg-blush/30 border border-rose-light flex-shrink-0">
                        {cat.imageUrl || cat.image ? (
                          <Image
                            src={cat.imageUrl || cat.image}
                            alt={cat.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[var(--text-muted)]">
                            <Layers className="w-5 h-5" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-base font-bold text-burgundy">
                            {cat.name}
                          </h3>
                          <span className="text-xs bg-blush text-burgundy px-2 py-0.5 rounded-full font-bold">
                            {productCount} products
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">
                          slug: /{cat.slug} · order: {cat.displayOrder}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pl-9 sm:pl-0">
                      <button
                        onClick={() => openSubModal(cat.id)}
                        className="px-3 py-1.5 rounded-lg border border-rose-light bg-blush/20 text-burgundy hover:bg-blush text-xs font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Subcategory
                      </button>

                      <button
                        onClick={() => openCategoryModal(cat)}
                        className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-rose-light transition-colors"
                        title="Edit Category"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteCategory(cat)}
                        className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Subcategories Expandable Drawer */}
                  {isExpanded && (
                    <div className="mt-4 ml-12 pl-4 border-l-2 border-rose-light space-y-2">
                      <div className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
                        Subcategories ({cat.subcategories?.length || 0})
                      </div>
                      {cat.subcategories && cat.subcategories.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                          {cat.subcategories.map((sub) => (
                            <div
                              key={sub.id}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-rose-light/80 shadow-xs"
                            >
                              <div>
                                <span className="text-xs font-bold text-burgundy">{sub.name}</span>
                                <span className="text-xs text-[var(--text-muted)] block font-mono">
                                  /{sub.slug}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => openSubModal(cat.id, sub)}
                                  className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                  title="Edit Subcategory"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSubcategory(sub)}
                                  className="p-1 text-red-500 hover:text-red-700"
                                  title="Delete Subcategory"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[var(--text-muted)]">
                          No subcategories added yet. Click &ldquo;Add Subcategory&rdquo; above.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Category Create/Edit Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-rose-light shadow-2xl relative">
            <button
              onClick={() => setCategoryModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-[var(--text-secondary)] hover:bg-rose-light"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-xl font-bold text-burgundy mb-4">
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </h3>

            <form onSubmit={handleSaveCategory} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Category Name <span className="text-burgundy">*</span>
                </label>
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Bridal Lehengas"
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Slug <span className="text-[var(--text-muted)]">(optional, auto-generated)</span>
                </label>
                <input
                  type="text"
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  placeholder="bridal-lehengas"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Arch Image URL
                </label>
                <input
                  type="text"
                  value={categoryImage}
                  onChange={(e) => setCategoryImage(e.target.value)}
                  placeholder="https://... or /uploads/..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={categoryOrder}
                  onChange={(e) => setCategoryOrder(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                  placeholder="Boutique arch category description..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-rose-light text-xs font-semibold text-[var(--text-secondary)] hover:bg-rose-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCategorySaving}
                  className="px-6 py-2 rounded-full bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/60 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  {isCategorySaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Save Category</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subcategory Create/Edit Modal */}
      {subModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-rose-light shadow-2xl relative">
            <button
              onClick={() => setSubModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full text-[var(--text-secondary)] hover:bg-rose-light"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-lg font-bold text-burgundy mb-4">
              {editingSubcategory ? 'Edit Subcategory' : 'Add Subcategory'}
            </h3>

            <form onSubmit={handleSaveSubcategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Subcategory Name <span className="text-burgundy">*</span>
                </label>
                <input
                  type="text"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="e.g. Anarkali Suits / Sharara Sets"
                  required
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Slug <span className="text-[var(--text-muted)]">(optional)</span>
                </label>
                <input
                  type="text"
                  value={subSlug}
                  onChange={(e) => setSubSlug(e.target.value)}
                  placeholder="anarkali-suits"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  value={subOrder}
                  onChange={(e) => setSubOrder(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-rose-light bg-blush/10 focus:bg-white focus:border-burgundy focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSubModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-rose-light text-xs font-semibold text-[var(--text-secondary)] hover:bg-rose-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubSaving}
                  className="px-5 py-2 rounded-full bg-burgundy hover:bg-deep-rose disabled:bg-burgundy/60 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
                >
                  {isSubSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Save Subcategory</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}