import {useEffect, useRef} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import {useLanguage} from '../context/LanguageContext';
import type {GalleryItem} from '../data/verifiedData';
import {DishImage} from './DishImage';

interface LightboxModalProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const {language} = useLanguage();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      lastFocusedRef.current?.focus?.();
    };
  }, [activeIndex, items.length, onClose, onChangeIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const item = items[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B0B0A]/96 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={item.title[language]}
      onClick={onClose}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        className="absolute top-5 end-5 w-11 h-11 flex items-center justify-center text-[#F5F0E6]/80 hover:text-[#C9A45E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
        aria-label={language === 'en' ? 'Close lightbox' : 'گیلری بند کریں'}
      >
        <X className="w-6 h-6" strokeWidth={1.5} />
      </button>

      <div
        className="relative max-w-5xl w-full flex flex-col items-center gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full aspect-[4/3] max-h-[74vh] bg-[#0B0B0A]">
          <DishImage
            src={item.imageUrl}
            alt={item.title[language]}
            title={item.title[language]}
            className="w-full h-full bg-[#0B0B0A]"
            imgClassName="object-contain bg-[#0B0B0A]"
            priority
          />
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-[#0B0B0A]/75 text-[#F5F0E6] hover:text-[#C9A45E] hover:bg-[#0B0B0A] border border-[#F5F0E6]/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
                aria-label={language === 'en' ? 'Previous image' : 'پچھلی تصویر'}
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-[#0B0B0A]/75 text-[#F5F0E6] hover:text-[#C9A45E] hover:bg-[#0B0B0A] border border-[#F5F0E6]/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45E]"
                aria-label={language === 'en' ? 'Next image' : 'اگلی تصویر'}
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>

        <div className="text-center max-w-2xl px-4">
          <p className="font-display text-2xl sm:text-3xl font-medium text-[#F5F0E6]">
            {item.title[language]}
          </p>
          <p className="text-sm text-[#A69F93] mt-1.5 leading-relaxed">{item.caption[language]}</p>
          <p className="text-[11px] tracking-[0.22em] text-[#C9A45E] mt-3 tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </p>
        </div>
      </div>
    </div>
  );
}
