import {useEffect, useState} from 'react';
import {UtensilsCrossed} from 'lucide-react';
import {isSafeImageSrc} from '../data/verifiedData';

interface DishImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function DishImage({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
  priority = false,
}: DishImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  const safeSrc = isSafeImageSrc(src) ? src!.trim() : '';

  if (!safeSrc || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#141311] text-[#C9A45E] overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(circle at 28% 22%, rgba(201,164,94,0.22), transparent 55%), radial-gradient(circle at 80% 85%, rgba(201,164,94,0.12), transparent 50%)',
          }}
        />
        <UtensilsCrossed className="w-6 h-6 mb-2 opacity-75 relative z-10" strokeWidth={1.25} />
        {title && (
          <span className="font-display text-lg tracking-wide text-[#F5F0E6]/85 text-center px-4 relative z-10">
            {title}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#141311] ${className}`}>
      {!loaded && !priority && <div className="absolute inset-0 dk-skeleton" aria-hidden="true" />}
      <img
        src={safeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        decoding="async"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-opacity duration-500 ${
          loaded || priority ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
