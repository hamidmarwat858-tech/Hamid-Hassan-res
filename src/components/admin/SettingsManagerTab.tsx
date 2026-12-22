import React, {useEffect, useState} from 'react';
import {Loader2, Save} from 'lucide-react';
import {useCatalog} from '../../context/CatalogContext';
import {useToast} from '../../context/ToastContext';
import {saveFullSettings, type RestaurantInfoSettings} from '../../services/adminService';
import {parseUserFacingError} from '../../services/orderService';
import {Button} from '../Button';

export function SettingsManagerTab() {
  const {notify} = useToast();
  const {settings, refreshSettings} = useCatalog();

  const [form, setForm] = useState<RestaurantInfoSettings>(settings);
  const [deliveryFeeStr, setDeliveryFeeStr] = useState(
    settings.deliveryFeePkr !== null ? String(settings.deliveryFeePkr) : ''
  );
  const [thresholdStr, setThresholdStr] = useState(
    settings.freeDeliveryThresholdPkr !== null ? String(settings.freeDeliveryThresholdPkr) : ''
  );
  const [maxTablesStr, setMaxTablesStr] = useState(
    settings.maxTablesPerSlot !== null ? String(settings.maxTablesPerSlot) : ''
  );
  const [maxGuestsStr, setMaxGuestsStr] = useState(
    settings.maxGuestsPerSlot !== null ? String(settings.maxGuestsPerSlot) : ''
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
    setDeliveryFeeStr(settings.deliveryFeePkr !== null ? String(settings.deliveryFeePkr) : '');
    setThresholdStr(
      settings.freeDeliveryThresholdPkr !== null ? String(settings.freeDeliveryThresholdPkr) : ''
    );
    setMaxTablesStr(settings.maxTablesPerSlot !== null ? String(settings.maxTablesPerSlot) : '');
    setMaxGuestsStr(settings.maxGuestsPerSlot !== null ? String(settings.maxGuestsPerSlot) : '');
  }, [settings]);

  const parseOptInt = (raw: string, min: number, max: number, label: string): number | null => {
    const t = raw.trim();
    if (!t) return null;
    const n = Number(t);
    if (!Number.isFinite(n) || n < min || n > max) {
      throw new Error(`${label} must be between ${min} and ${max} (or blank).`);
    }
    return Math.round(n);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    try {
      const next: RestaurantInfoSettings = {
        ...form,
        deliveryFeePkr: parseOptInt(deliveryFeeStr, 0, 50000, 'Delivery fee'),
        freeDeliveryThresholdPkr: parseOptInt(thresholdStr, 0, 1000000, 'Free delivery threshold'),
        maxTablesPerSlot: parseOptInt(maxTablesStr, 1, 100, 'Max tables per slot'),
        maxGuestsPerSlot: parseOptInt(maxGuestsStr, 1, 500, 'Max guests per slot'),
      };
      setSaving(true);
      await saveFullSettings(next);
      await refreshSettings();
      notify('Restaurant information saved to database.', 'success');
    } catch (err) {
      notify(parseUserFacingError(err).message, 'info');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div>
        <h2 className="font-display text-3xl font-semibold text-[#1A1815]">
          Restaurant Information &amp; Operational Rules
        </h2>
        <p className="text-xs text-[#5E564A] mt-1">
          Changes save directly to <code>settings/restaurant</code> and reflect on Contact, Checkout, and Reservations.
        </p>
      </div>

      {/* Identity & Contact */}
      <div className="bg-white border border-[#1A1815]/10 p-6 sm:p-8 space-y-5">
        <h3 className="font-display text-2xl font-semibold text-[#1A1815]">
          Identity &amp; Contact
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Restaurant Name *
            </span>
            <input
              type="text"
              required
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({...form, name: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Email (Optional)
            </span>
            <input
              type="email"
              dir="ltr"
              maxLength={160}
              placeholder="Leave blank if unpublished"
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Phone Display *
            </span>
            <input
              type="text"
              required
              dir="ltr"
              maxLength={30}
              value={form.phoneDisplay}
              onChange={(e) => setForm({...form, phoneDisplay: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              WhatsApp Digits (Country Code) *
            </span>
            <input
              type="text"
              required
              dir="ltr"
              maxLength={20}
              value={form.whatsappDigits}
              onChange={(e) => setForm({...form, whatsappDigits: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">Tagline (EN)</span>
            <input
              type="text"
              maxLength={140}
              value={form.taglineEn}
              onChange={(e) => setForm({...form, taglineEn: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">Tagline (UR)</span>
            <input
              type="text"
              dir="rtl"
              maxLength={140}
              value={form.taglineUr}
              onChange={(e) => setForm({...form, taglineUr: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Opening Hours (EN)
            </span>
            <input
              type="text"
              maxLength={120}
              value={form.hoursEn}
              onChange={(e) => setForm({...form, hoursEn: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Opening Hours (UR)
            </span>
            <input
              type="text"
              dir="rtl"
              maxLength={120}
              value={form.hoursUr}
              onChange={(e) => setForm({...form, hoursUr: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">Address (EN)</span>
            <textarea
              rows={2}
              maxLength={300}
              value={form.addressEn}
              onChange={(e) => setForm({...form, addressEn: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">Address (UR)</span>
            <textarea
              rows={2}
              dir="rtl"
              maxLength={300}
              value={form.addressUr}
              onChange={(e) => setForm({...form, addressUr: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E]"
            />
          </label>
        </div>
      </div>

      {/* Delivery & Reservation Limits */}
      <div className="bg-white border border-[#1A1815]/10 p-6 sm:p-8 space-y-5">
        <h3 className="font-display text-2xl font-semibold text-[#1A1815]">
          Delivery Fees &amp; Table Capacities
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Delivery Fee (PKR)
            </span>
            <input
              type="number"
              min={0}
              max={50000}
              placeholder="Confirmed on call"
              value={deliveryFeeStr}
              onChange={(e) => setDeliveryFeeStr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Free Delivery Threshold (PKR)
            </span>
            <input
              type="number"
              min={0}
              max={1000000}
              placeholder="None"
              value={thresholdStr}
              onChange={(e) => setThresholdStr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Max Tables per Reservation Slot
            </span>
            <input
              type="number"
              min={1}
              max={100}
              placeholder="Confirmed by staff"
              value={maxTablesStr}
              onChange={(e) => setMaxTablesStr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#5E564A] block mb-1">
              Max Guests per Reservation Slot
            </span>
            <input
              type="number"
              min={1}
              max={500}
              placeholder="Confirmed by staff"
              value={maxGuestsStr}
              onChange={(e) => setMaxGuestsStr(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#1A1815]/20 focus:outline-none focus:border-[#C9A45E] tabular-nums"
            />
          </label>
        </div>
      </div>

      <Button type="submit" variant="dark" disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        <span>{saving ? 'Saving...' : 'Save Restaurant Settings'}</span>
      </Button>
    </form>
  );
}
