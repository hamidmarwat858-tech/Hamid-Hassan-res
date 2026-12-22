import React, {useMemo, useState} from 'react';
import {
  Database,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {useCatalog} from '../../context/CatalogContext';
import {useToast} from '../../context/ToastContext';
import {
  GALLERY_ITEMS,
  VERIFIED_CATEGORIES,
  VERIFIED_DISHES,
  formatPkr,
  type DishTag,
} from '../../data/verifiedData';
import {
  deleteMenuItem,
  importVerifiedCatalogToFirestore,
  saveMenuItem,
  slugifyId,
  type MenuItemRecord,
} from '../../services/adminService';
import {parseUserFacingError} from '../../services/orderService';
import {Button} from '../Button';
import {DishImage} from '../DishImage';

const ALL_TAGS: Array<{tag: DishTag; label: string}> = [
  {tag: 'deal', label: 'Deal / Combo'},
  {tag: 'popular', label: 'Popular'},
  {tag: 'bestseller', label: 'Best Seller'},
  {tag: 'chef_pick', label: "Chef's Pick"},
  {tag: 'spicy', label: 'Spicy'},
  {tag: 'vegetarian', label: 'Vegetarian'},
  {tag: 'drink', label: 'Beverage'},
  {tag: 'dessert', label: 'Dessert'},
];

const EMPTY_DRAFT: MenuItemRecord = {
  id: '',
  slug: '',
  nameEn: '',
  nameUr: '',
  categoryId: 'bbq',
  descriptionEn: '',
  descriptionUr: '',
  priceOnInquiry: false,
  pricePkr: 0,
  originalPricePkr: null,
  imageUrl: '',
  servesEn: '',
  servesUr: '',
  tags: [],
  available: true,
  archived: false,
};

export function MenuManagerTab() {
  const {notify} = useToast();
  const {firestoreMenuItems, refreshCatalog} = useCatalog();

  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [draft, setDraft] = useState<MenuItemRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Merge base verified catalog with Firestore records so admin sees & edits everything
  const combinedItems = useMemo<Array<MenuItemRecord & {source: 'verified' | 'firestore'}>>(() => {
    const map = new Map<string, MenuItemRecord & {source: 'verified' | 'firestore'}>();
    for (const d of VERIFIED_DISHES) {
      map.set(d.id, {
        id: d.id,
        slug: d.slug,
        nameEn: d.name.en,
        nameUr: d.name.ur,
        categoryId: d.categoryId,
        descriptionEn: d.description.en,
        descriptionUr: d.description.ur,
        priceOnInquiry: d.pricePkr === null,
        pricePkr: d.pricePkr ?? 0,
        originalPricePkr: d.originalPricePkr ?? null,
        imageUrl: d.imageUrl ?? '',
        servesEn: d.serves?.en ?? '',
        servesUr: d.serves?.ur ?? '',
        tags: [...d.tags],
        available: true,
        archived: false,
        source: 'verified',
      });
    }
    for (const rec of firestoreMenuItems) {
      map.set(rec.id, {...rec, source: 'firestore'});
    }
    return Array.from(map.values());
  }, [firestoreMenuItems]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedItems.filter((item) => {
      if (catFilter !== 'all' && item.categoryId !== catFilter) return false;
      if (q) {
        const hay = `${item.nameEn} ${item.nameUr} ${item.categoryId} ${item.descriptionEn}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [combinedItems, catFilter, searchQuery]);

  const openCreate = () => {
    setIsNew(true);
    setDraft({...EMPTY_DRAFT});
  };

  const openEdit = (item: MenuItemRecord) => {
    setIsNew(false);
    setDraft({...item, tags: [...item.tags]});
  };

  const toggleDraftTag = (tag: DishTag) => {
    if (!draft) return;
    setDraft({
      ...draft,
      tags: draft.tags.includes(tag)
        ? draft.tags.filter((t) => t !== tag)
        : [...draft.tags, tag].slice(0, 8),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || saving) return;
    setSaving(true);
    try {
      const targetId = isNew ? slugifyId(draft.id || draft.nameEn) : draft.id;
      const targetSlug = isNew ? slugifyId(draft.slug || targetId) : draft.slug;
      await saveMenuItem({...draft, id: targetId, slug: targetSlug});
      await refreshCatalog();
      notify(`Saved "${draft.nameEn}" to live menu.`, 'success');
      setDraft(null);
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteMenuItem(id);
      await refreshCatalog();
      setConfirmDeleteId(null);
      notify('Menu item removed from storefront.', 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleAvailable = async (item: MenuItemRecord) => {
    try {
      await saveMenuItem({...item, available: !item.available, archived: false});
      await refreshCatalog();
      notify(
        `${item.nameEn} is now ${!item.available ? 'visible' : 'hidden'} on the menu.`,
        'success'
      );
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    }
  };

  const handleSyncVerified = async () => {
    setSyncing(true);
    try {
      const count = await importVerifiedCatalogToFirestore();
      await refreshCatalog();
      notify(`Synced ${count} verified dishes into Firestore menuItems.`, 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
            Menu Items, Prices &amp; Images
          </h2>
          <p className="text-xs text-[#5E564A] mt-1">
            Edits save directly to Firestore and update the Menu, Cart, and Checkout immediately.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void handleSyncVerified()}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-[#1A1815]/20 bg-white hover:border-[#96702E] hover:text-[#96702E] cursor-pointer disabled:opacity-60"
          >
            {syncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Database className="w-3.5 h-3.5" />
            )}
            <span>Sync Verified Catalog</span>
          </button>

          <Button variant="dark" className="py-2.5 px-5 text-xs" onClick={openCreate}>
            <Plus className="w-4 h-4" />
            <span>Add Dish</span>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 relative">
          <Search className="w-4 h-4 text-[#5E564A] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu items..."
            className="w-full ps-9 pe-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="md:col-span-5 px-3 py-2.5 text-sm bg-white border border-[#1A1815]/15 focus:outline-none focus:border-[#C9A45E]"
        >
          <option value="all">All 11 Categories ({combinedItems.length})</option>
          {VERIFIED_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.en}
            </option>
          ))}
        </select>
      </div>

      {/* Dish Editor Drawer/Panel */}
      {draft && (
        <form
          onSubmit={handleSave}
          className="bg-white border-2 border-[#C9A45E] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[#1A1815]/10 pb-4">
            <h3 className="font-display text-2xl font-semibold">
              {isNew ? 'Add New Menu Item' : `Edit: ${draft.nameEn}`}
            </h3>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="p-1.5 text-[#5E564A] hover:text-[#1A1815] cursor-pointer"
              aria-label="Close editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Name (English) *
              </span>
              <input
                type="text"
                required
                maxLength={140}
                value={draft.nameEn}
                onChange={(e) => setDraft({...draft, nameEn: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Name (Urdu)
              </span>
              <input
                type="text"
                dir="rtl"
                maxLength={140}
                value={draft.nameUr}
                onChange={(e) => setDraft({...draft, nameUr: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">Category *</span>
              <select
                value={draft.categoryId}
                onChange={(e) => setDraft({...draft, categoryId: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 bg-white focus:outline-none focus:border-[#C9A45E]"
              >
                {VERIFIED_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Serves (English)
              </span>
              <input
                type="text"
                maxLength={80}
                value={draft.servesEn}
                onChange={(e) => setDraft({...draft, servesEn: e.target.value})}
                placeholder="e.g. 2–3 Guests"
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#1A1815] pb-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.priceOnInquiry}
                  onChange={(e) => setDraft({...draft, priceOnInquiry: e.target.checked})}
                  className="accent-[#C9A45E] w-4 h-4"
                />
                <span>Price on inquiry (no fixed PKR)</span>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                  Price (PKR)
                </span>
                <input
                  type="number"
                  min={0}
                  max={500000}
                  disabled={draft.priceOnInquiry}
                  value={draft.priceOnInquiry ? 0 : draft.pricePkr}
                  onChange={(e) => setDraft({...draft, pricePkr: Number(e.target.value || 0)})}
                  className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 disabled:bg-[#F5F0E6] focus:outline-none focus:border-[#C9A45E] tabular-nums"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                  Original / Strike Price (PKR)
                </span>
                <input
                  type="number"
                  min={0}
                  max={500000}
                  disabled={draft.priceOnInquiry}
                  value={draft.originalPricePkr ?? ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      originalPricePkr: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  placeholder="Optional"
                  className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 disabled:bg-[#F5F0E6] focus:outline-none focus:border-[#C9A45E] tabular-nums"
                />
              </label>
            </div>

            <label className="block md:col-span-2">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Image URL (https:// or /src/assets/images/...)
              </span>
              <div className="flex flex-col sm:flex-row gap-3 items-start">
                <input
                  type="text"
                  dir="ltr"
                  maxLength={600}
                  value={draft.imageUrl}
                  onChange={(e) => setDraft({...draft, imageUrl: e.target.value})}
                  placeholder="https://... or choose a verified photo below"
                  className="flex-1 w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
                />
                {draft.imageUrl && (
                  <DishImage
                    src={draft.imageUrl}
                    alt={draft.nameEn || 'Preview'}
                    title={draft.nameEn}
                    className="w-20 h-14 shrink-0 border border-[#1A1815]/15"
                  />
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {GALLERY_ITEMS.slice(0, 6).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDraft({...draft, imageUrl: g.imageUrl})}
                    className="text-[10px] px-2 py-1 border border-[#1A1815]/15 text-[#5E564A] hover:border-[#C9A45E] hover:text-[#1A1815] cursor-pointer"
                  >
                    Use: {g.title.en.split(' ').slice(0, 2).join(' ')}
                  </button>
                ))}
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Description (English)
              </span>
              <textarea
                rows={3}
                maxLength={800}
                value={draft.descriptionEn}
                onChange={(e) => setDraft({...draft, descriptionEn: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Description (Urdu)
              </span>
              <textarea
                rows={3}
                dir="rtl"
                maxLength={800}
                value={draft.descriptionUr}
                onChange={(e) => setDraft({...draft, descriptionUr: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#5E564A] block">Tags</span>
            <div className="flex flex-wrap gap-2">
              {ALL_TAGS.map(({tag, label}) => {
                const active = draft.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleDraftTag(tag)}
                    className={`px-3 py-1.5 text-xs font-medium border cursor-pointer ${
                      active
                        ? 'bg-[#141311] border-[#141311] text-[#C9A45E]'
                        : 'bg-[#F5F0E6] border-transparent text-[#5E564A] hover:border-[#1A1815]/20'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1A1815]/10">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.available}
                onChange={(e) => setDraft({...draft, available: e.target.checked})}
                className="accent-[#C9A45E] w-4 h-4"
              />
              <span>Visible &amp; orderable on menu</span>
            </label>

            <div className="flex gap-3">
              <Button variant="outlineDark" className="py-2.5 px-5 text-xs" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="dark" disabled={saving} className="py-2.5 px-6 text-xs">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{saving ? 'Saving...' : 'Save Menu Item'}</span>
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Items List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const cat = VERIFIED_CATEGORIES.find((c) => c.id === item.categoryId);
          const confirming = confirmDeleteId === item.id;
          return (
            <article
              key={item.id}
              className={`bg-white border p-4 flex gap-4 ${
                item.archived
                  ? 'border-[#8C3F2B]/25 opacity-60'
                  : !item.available
                    ? 'border-[#1A1815]/10 opacity-75'
                    : 'border-[#1A1815]/10'
              }`}
            >
              <DishImage
                src={item.imageUrl || undefined}
                alt={item.nameEn}
                title={item.nameEn}
                className="w-24 h-20 shrink-0"
              />

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-semibold text-[#1A1815] leading-snug truncate">
                      {item.nameEn}
                    </h3>
                    <span className="text-[10px] uppercase tracking-wider text-[#5E564A] shrink-0">
                      {item.source === 'firestore' ? 'DB' : 'Base'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5E564A]">
                    {cat?.name.en || item.categoryId} ·{' '}
                    <span className="font-semibold text-[#1A1815] tabular-nums" dir="ltr">
                      {item.priceOnInquiry ? 'Price on inquiry' : formatPkr(item.pricePkr)}
                    </span>
                    {item.archived ? ' · Archived' : !item.available ? ' · Hidden' : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-[#1A1815]/15 hover:border-[#96702E] hover:text-[#96702E] cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>

                  {!item.archived && (
                    <button
                      type="button"
                      onClick={() => void handleToggleAvailable(item)}
                      className="px-2.5 py-1 text-xs font-medium border border-[#1A1815]/15 text-[#5E564A] hover:border-[#1A1815] cursor-pointer"
                    >
                      {item.available ? 'Hide' : 'Show'}
                    </button>
                  )}

                  {!confirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#8C3F2B] hover:underline cursor-pointer ms-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{item.archived ? 'Remove' : 'Delete'}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 ms-auto text-xs">
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        className="px-2 py-1 bg-[#8C3F2B] text-white font-semibold cursor-pointer"
                      >
                        {deletingId === item.id ? '...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 border border-[#1A1815]/20 text-[#5E564A] cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
