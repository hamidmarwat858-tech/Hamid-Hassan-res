import React, {useState} from 'react';
import {Edit3, Loader2, Plus, Tag, Trash2, X} from 'lucide-react';
import {useCatalog} from '../../context/CatalogContext';
import {useToast} from '../../context/ToastContext';
import {formatPkr} from '../../data/verifiedData';
import {
  deleteOffer,
  saveOffer,
  slugifyId,
  type OfferRecord,
} from '../../services/adminService';
import {parseUserFacingError} from '../../services/orderService';
import {Button} from '../Button';
import {DishImage} from '../DishImage';

const EMPTY_OFFER: OfferRecord = {
  id: '',
  titleEn: '',
  titleUr: '',
  descriptionEn: '',
  descriptionUr: '',
  discountLabel: '',
  pricePkr: null,
  originalPricePkr: null,
  validUntil: '',
  imageUrl: '',
  linkedDishSlug: '',
  active: true,
};

export function OffersManagerTab() {
  const {notify} = useToast();
  const {offers, dishes, refreshOffers} = useCatalog();

  const [draft, setDraft] = useState<OfferRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || saving) return;
    setSaving(true);
    try {
      const id = isNew ? slugifyId(draft.id || draft.titleEn) : draft.id;
      await saveOffer({...draft, id});
      await refreshOffers();
      notify(`Saved offer "${draft.titleEn}".`, 'success');
      setDraft(null);
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOffer(id);
      await refreshOffers();
      setConfirmDeleteId(null);
      notify('Offer deleted.', 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
            Promotional Offers &amp; Deals
          </h2>
          <p className="text-xs text-[#5E564A] mt-1">
            Active promotions published here appear immediately on the Offers page alongside your verified deals.
          </p>
        </div>

        <Button
          variant="dark"
          className="py-2.5 px-5 text-xs"
          onClick={() => {
            setIsNew(true);
            setDraft({...EMPTY_OFFER});
          }}
        >
          <Plus className="w-4 h-4" />
          <span>New Offer</span>
        </Button>
      </div>

      {draft && (
        <form
          onSubmit={handleSave}
          className="bg-white border-2 border-[#C9A45E] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#1A1815]/10 pb-3">
            <h3 className="font-display text-2xl font-semibold">
              {isNew ? 'Create Promotional Offer' : `Edit: ${draft.titleEn}`}
            </h3>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="p-1 text-[#5E564A] hover:text-[#1A1815] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">Title (EN) *</span>
              <input
                type="text"
                required
                maxLength={140}
                value={draft.titleEn}
                onChange={(e) => setDraft({...draft, titleEn: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">Title (UR)</span>
              <input
                type="text"
                dir="rtl"
                maxLength={140}
                value={draft.titleUr}
                onChange={(e) => setDraft({...draft, titleUr: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Discount Label
              </span>
              <input
                type="text"
                maxLength={60}
                placeholder="e.g. Save Rs. 500 / Weekend Only"
                value={draft.discountLabel}
                onChange={(e) => setDraft({...draft, discountLabel: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Valid Until (Optional)
              </span>
              <input
                type="date"
                value={draft.validUntil}
                onChange={(e) => setDraft({...draft, validUntil: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Offer Price (PKR)
              </span>
              <input
                type="number"
                min={0}
                max={500000}
                value={draft.pricePkr ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pricePkr: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Optional"
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Original Price (PKR)
              </span>
              <input
                type="number"
                min={0}
                max={500000}
                value={draft.originalPricePkr ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    originalPricePkr: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Optional"
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">Image URL</span>
              <input
                type="text"
                dir="ltr"
                maxLength={600}
                value={draft.imageUrl}
                onChange={(e) => setDraft({...draft, imageUrl: e.target.value})}
                placeholder="https://... or /src/assets/images/..."
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Link to Dish (Optional)
              </span>
              <select
                value={draft.linkedDishSlug}
                onChange={(e) => setDraft({...draft, linkedDishSlug: e.target.value})}
                className="w-full px-3.5 py-2 text-sm border border-[#1A1815]/20 bg-white focus:outline-none focus:border-[#C9A45E]"
              >
                <option value="">None</option>
                {dishes.map((d) => (
                  <option key={d.id} value={d.slug}>
                    {d.name.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#5E564A] block mb-1">
                Description (EN)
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
                Description (UR)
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

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#1A1815]/10">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={draft.active}
                onChange={(e) => setDraft({...draft, active: e.target.checked})}
                className="accent-[#C9A45E] w-4 h-4"
              />
              <span>Publish offer live</span>
            </label>

            <div className="flex gap-3">
              <Button variant="outlineDark" className="py-2.5 px-5 text-xs" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="dark" disabled={saving} className="py-2.5 px-6 text-xs">
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{saving ? 'Saving...' : 'Save Offer'}</span>
              </Button>
            </div>
          </div>
        </form>
      )}

      {offers.length === 0 ? (
        <div className="bg-white border border-[#1A1815]/10 p-12 text-center space-y-2">
          <Tag className="w-8 h-8 text-[#96702E]/50 mx-auto" strokeWidth={1.3} />
          <p className="text-sm text-[#5E564A]">
            No custom promotional offers yet. The Offers page currently displays your verified menu deals.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <article
              key={offer.id}
              className="bg-white border border-[#1A1815]/10 p-5 flex gap-4"
            >
              {offer.imageUrl && (
                <DishImage
                  src={offer.imageUrl}
                  alt={offer.titleEn}
                  title={offer.titleEn}
                  className="w-24 h-20 shrink-0"
                />
              )}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[#1A1815]">
                    {offer.titleEn}
                  </h3>
                  <span
                    className={`text-[10px] font-semibold uppercase ${
                      offer.active ? 'text-[#2D6A4F]' : 'text-[#5E564A]'
                    }`}
                  >
                    {offer.active ? 'Live' : 'Draft'}
                  </span>
                </div>
                <p className="text-xs text-[#5E564A] line-clamp-2">{offer.descriptionEn}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#96702E] tabular-nums">
                  {offer.pricePkr !== null && <span className="font-semibold">{formatPkr(offer.pricePkr)}</span>}
                  {offer.discountLabel && <span>· {offer.discountLabel}</span>}
                  {offer.validUntil && <span>· Until {offer.validUntil}</span>}
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setDraft({...offer});
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-[#1A1815]/15 hover:border-[#96702E] cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  {confirmDeleteId === offer.id ? (
                    <div className="flex gap-1.5 ms-auto text-xs">
                      <button
                        type="button"
                        onClick={() => void handleDelete(offer.id)}
                        className="px-2 py-1 bg-[#8C3F2B] text-white font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 border border-[#1A1815]/20 text-[#5E564A] cursor-pointer"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(offer.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#8C3F2B] hover:underline cursor-pointer ms-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
