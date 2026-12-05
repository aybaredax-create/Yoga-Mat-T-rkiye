import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { CatalogProduct, MatEndShape } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { ProductPosterImage } from './ProductPosterImage';

interface ProductCardProps {
  product: CatalogProduct;
  onSelectProduct: (
    product: CatalogProduct,
    initialColorHex?: string,
    initialEndShape?: MatEndShape
  ) => void;
  onOpenQuick3D?: (product: CatalogProduct, colorHex: string, endShape?: MatEndShape) => void;
  onAddToBulkPackage?: (
    product: CatalogProduct,
    colorName: string,
    endShape?: MatEndShape
  ) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelectProduct,
  onAddToBulkPackage,
  compact = false,
}) => {
  const { favorites, toggleFavorite, addToCart } = useApp();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.hex || '#31254D');
  const [endShape, setEndShape] = useState<MatEndShape>('rect');
  const [imgError, setImgError] = useState(false);
  const [popping, setPopping] = useState(false);

  const isFav = favorites.includes(product.id);
  const activeColorName =
    product.colors.find((c) => c.hex.toLowerCase() === selectedColor.toLowerCase())?.name || 'Standart';
  const defaultColorHex = (product.colors[0]?.hex || '').toLowerCase();

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPopping(true);
    setTimeout(() => setPopping(false), 320);
    toggleFavorite(product.id);
  };

  const showDedicatedImg =
    Boolean(product.hasDedicatedPhoto) &&
    !imgError &&
    selectedColor.toLowerCase() === defaultColorHex &&
    endShape === 'rect';

  const activeShapeParam = product.supportsOvalEnds ? endShape : undefined;
  const variantAlt = `${product.name} — ${activeColorName}${
    activeShapeParam === 'oval' ? ' Oval Uçlu' : ''
  }, Yoga Mat Türkiye`;

  return (
    <article className="group flex flex-col">
      {/* Unboxed Large Studio Image */}
      <div className="relative aspect-[4/3] w-full bg-[#FAF9F7] overflow-hidden">
        <a
          href={product.canonicalUrl}
          onClick={(e) => {
            e.preventDefault();
            onSelectProduct(product, selectedColor, activeShapeParam);
          }}
          className="block w-full h-full"
          aria-label={variantAlt}
        >
          {showDedicatedImg ? (
            <img
              src={product.heroImage}
              alt={variantAlt}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <ProductPosterImage
              product={product}
              colorHex={selectedColor}
              endShape={product.supportsOvalEnds ? endShape : 'rect'}
              alt={variantAlt}
              instant={selectedColor.toLowerCase() !== defaultColorHex || endShape === 'oval'}
              className="w-full h-full"
            />
          )}
        </a>

        {/* Minimal Heart Icon */}
        <button
          type="button"
          onClick={handleFav}
          aria-label={isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
          className={`absolute top-2.5 right-2.5 p-1.5 transition-colors cursor-pointer ${
            isFav ? 'text-[#31254D]' : 'text-[#57534E]/80 hover:text-[#31254D]'
          } ${popping ? 'animate-heart-pop' : ''}`}
        >
          <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Boxless Product Info & Typography Actions */}
      <div className="pt-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-2">
          <div className="space-y-0.5">
            <h3
              className={`font-display font-semibold text-[#1C1917] leading-snug hover:text-[#31254D] transition-colors ${
                compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
              }`}
            >
              <a
                href={product.canonicalUrl}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectProduct(product, selectedColor, activeShapeParam);
                }}
                className="block"
              >
                {product.name}
              </a>
            </h3>
            {product.isSourcingItem && (
              <p className="text-[11px] text-[#57534E]">Talep üzerine tedarik</p>
            )}
          </div>

          {/* Clickable Color Swatches */}
          <div className="flex flex-wrap items-center gap-2">
            {product.colors.slice(0, 5).map((c) => (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => setSelectedColor(c.hex)}
                aria-label={c.name}
                className={`w-4 h-4 rounded-full cursor-pointer transition-transform shrink-0 ${
                  selectedColor.toLowerCase() === c.hex.toLowerCase()
                    ? 'scale-120 ring-1.5 ring-[#31254D] ring-offset-1'
                    : 'ring-1 ring-[#1C1917]/20 hover:scale-110'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {/* Boxless Mat End Shape Switcher */}
          {product.supportsOvalEnds && (
            <div className="flex items-center gap-4 text-[11px]">
              <button
                type="button"
                onClick={() => setEndShape('rect')}
                className={`py-0.5 border-b transition-colors cursor-pointer ${
                  endShape === 'rect'
                    ? 'border-[#31254D] text-[#31254D] font-semibold'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Dikdörtgen
              </button>
              <button
                type="button"
                onClick={() => setEndShape('oval')}
                className={`py-0.5 border-b transition-colors cursor-pointer ${
                  endShape === 'oval'
                    ? 'border-[#31254D] text-[#31254D] font-semibold'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Oval Uçlu
              </button>
            </div>
          )}
        </div>

        {/* Pure Typography Links with Fine Arrows */}
        <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium">
          {onAddToBulkPackage ? (
            <button
              type="button"
              onClick={() => onAddToBulkPackage(product, activeColorName, activeShapeParam)}
              className="text-[#31254D] hover:text-[#1C1917] transition-colors cursor-pointer py-0.5 font-semibold"
            >
              Toplu Pakete Ekle +
            </button>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, 1, activeColorName, false, activeShapeParam)}
              className="text-[#31254D] hover:text-[#1C1917] transition-colors cursor-pointer py-0.5"
            >
              Pakete Ekle +
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectProduct(product, selectedColor, activeShapeParam)}
            className="text-[#1C1917] hover:text-[#31254D] transition-colors cursor-pointer py-0.5"
          >
            Ürün İncele ↗
          </button>
        </div>
      </div>
    </article>
  );
};
