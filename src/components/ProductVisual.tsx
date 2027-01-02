import { memo } from 'react';
import type { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
  compact?: boolean;
}

/**
 * Renders the cohesive single-shot photorealistic Kothmale scene photographs
 * (`375ml-scene.jpg`, `750ml-scene.jpg`, `jaggery-scene.jpg`, `gift-box-scene.jpg`)
 * razor-sharp edge-to-edge with zero cutout stickers or white borders.
 */
export const ProductVisual = memo(function ProductVisual({ product, className = '', compact = false }: ProductVisualProps) {
  return (
    <div className={`relative overflow-hidden bg-forest-950 ${className}`}>
      <img
        src={product.image}
        alt={product.imageAlt}
        loading="lazy"
        decoding="async"
        className={`h-full w-full object-cover object-center transition-transform duration-700 ease-out ${
          compact ? '' : 'group-hover:scale-105'
        }`}
      />
      {!compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(12, 23, 18, 0.22) 0%, transparent 22%, transparent 74%, rgba(12, 23, 18, 0.45) 100%)',
          }}
        />
      )}
    </div>
  );
});
