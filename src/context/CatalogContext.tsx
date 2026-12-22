import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {VERIFIED_DISHES, type VerifiedDish} from '../data/verifiedData';
import {
  fetchFirestoreMenuItems,
  fetchFullSettings,
  fetchOffers,
  getDefaultSettings,
  mapMenuItemToDish,
  type MenuItemRecord,
  type OfferRecord,
  type RestaurantInfoSettings,
} from '../services/adminService';

interface CatalogContextValue {
  dishes: VerifiedDish[];
  firestoreMenuItems: MenuItemRecord[];
  offers: OfferRecord[];
  settings: RestaurantInfoSettings;
  loading: boolean;
  refreshCatalog: () => Promise<void>;
  refreshOffers: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

export function CatalogProvider({children}: {children: React.ReactNode}) {
  const [firestoreMenuItems, setFirestoreMenuItems] = useState<MenuItemRecord[]>([]);
  const [offers, setOffers] = useState<OfferRecord[]>([]);
  const [settings, setSettings] = useState<RestaurantInfoSettings>(() => getDefaultSettings());
  const [loading, setLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    const items = await fetchFirestoreMenuItems();
    setFirestoreMenuItems(items);
  }, []);

  const refreshOffers = useCallback(async () => {
    const list = await fetchOffers();
    setOffers(list);
  }, []);

  const refreshSettings = useCallback(async () => {
    const cfg = await fetchFullSettings();
    setSettings(cfg);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchFirestoreMenuItems(), fetchOffers(), fetchFullSettings()])
      .then(([items, offerList, cfg]) => {
        if (!active) return;
        setFirestoreMenuItems(items);
        setOffers(offerList);
        setSettings(cfg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Merge verified baseline dishes with live Firestore overrides/additions
  const dishes = useMemo<VerifiedDish[]>(() => {
    const overrideMap = new Map<string, MenuItemRecord>();
    for (const item of firestoreMenuItems) {
      overrideMap.set(item.id, item);
    }

    const merged: VerifiedDish[] = [];
    for (const base of VERIFIED_DISHES) {
      const ov = overrideMap.get(base.id);
      if (ov) {
        overrideMap.delete(base.id);
        if (!ov.archived && ov.available) {
          merged.push({
            ...base,
            ...mapMenuItemToDish(ov),
            // Preserve base contents list when admin didn't replace description completely
            contents: base.contents,
          });
        }
      } else {
        merged.push(base);
      }
    }

    // Append newly created custom dishes from Firestore
    for (const extra of overrideMap.values()) {
      if (!extra.archived && extra.available) {
        merged.push(mapMenuItemToDish(extra));
      }
    }

    return merged;
  }, [firestoreMenuItems]);

  return (
    <CatalogContext.Provider
      value={{
        dishes,
        firestoreMenuItems,
        offers,
        settings,
        loading,
        refreshCatalog,
        refreshOffers,
        refreshSettings,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within CatalogProvider');
  }
  return ctx;
}
