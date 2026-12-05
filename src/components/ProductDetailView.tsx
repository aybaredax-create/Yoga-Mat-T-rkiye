import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Heart, Star } from 'lucide-react';
import { CatalogProduct, MatEndShape, ProductCategorySlug, getRelatedProducts } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { Product3DViewer } from './Product3DViewer';
import { ProductCard } from './ProductCard';
import { applyProductSeo } from '../utils/seo';
import {
  buildCorporateQuoteMessage,
  buildProductOrderMessage,
  buildWhatsAppUrl,
} from '../utils/whatsapp';

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

interface ProductDetailViewProps {
  product: CatalogProduct;
  initialColorHex?: string;
  initialEndShape?: MatEndShape;
  onBack: () => void;
  onSelectCategory?: (slug: ProductCategorySlug) => void;
  onSelectProduct: (p: CatalogProduct, colorHex?: string, endShape?: MatEndShape) => void;
  onOpenQuick3D?: (p: CatalogProduct, colorHex: string, endShape?: MatEndShape) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  initialColorHex,
  initialEndShape = 'rect',
  onBack,
  onSelectCategory,
  onSelectProduct,
}) => {
  const {
    user,
    favorites,
    toggleFavorite,
    addToCart,
    setAuthModalOpen,
    apiFetch,
    showToast,
    refreshDashboard,
    depots,
  } = useApp();

  const [colorHex, setColorHex] = useState(
    initialColorHex || product.colors[0]?.hex || '#31254D'
  );
  const [endShape, setEndShape] = useState<MatEndShape>(initialEndShape || 'rect');
  const [quantity, setQuantity] = useState(1);
  const [customLogo, setCustomLogo] = useState(false);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [sampleAddress, setSampleAddress] = useState(user?.deliveryAddress || '');
  const [sampleNotes, setSampleNotes] = useState('');

  useEffect(() => {
    setColorHex(initialColorHex || product.colors[0]?.hex || '#31254D');
    setEndShape(initialEndShape || 'rect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id, initialColorHex, initialEndShape]);

  useEffect(() => {
    fetch(`/api/reviews/${product.id}`)
      .then((r) => (r.ok ? r.json() : { reviews: [] }))
      .then((data) => {
        const list = data.reviews || [];
        setReviews(list);
        applyProductSeo(product, list);
      })
      .catch(() => applyProductSeo(product, []));
  }, [product]);

  const isFav = favorites.includes(product.id);
  const related = getRelatedProducts(product);
  const activeColorName =
    product.colors.find((c) => c.hex.toLowerCase() === colorHex.toLowerCase())?.name || 'Standart';
  const activeShapeParam = product.supportsOvalEnds ? endShape : undefined;

  const handleAddToDepot = async () => {
    if (!user) {
      setAuthModalOpen(true, 'login');
      showToast('Ekipman Deponuza eklemek için giriş yapın.');
      return;
    }
    if (depots.length > 0) {
      const target = depots[0];
      const nextItems = [...target.items];
      const idx = nextItems.findIndex((i) => i.productId === product.id);
      if (idx >= 0) nextItems[idx].quantity += quantity;
      else nextItems.push({ productId: product.id, quantity, color: activeColorName, customLogo });

      const res = await apiFetch(`/api/depots/${target.id}`, {
        method: 'PUT',
        body: JSON.stringify({ items: nextItems }),
      });
      if (res.ok) {
        await refreshDashboard();
        showToast(`${product.name} "${target.name}" deponuza eklendi.`);
      }
    } else {
      const res = await apiFetch('/api/depots', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Ana Stüdyo Ekipman Depom',
          replenishmentFrequency: 'every_3_months',
          items: [{ productId: product.id, quantity, color: activeColorName, customLogo }],
        }),
      });
      if (res.ok) {
        await refreshDashboard();
        showToast(`${product.name} için yeni Ekipman Deposu oluşturuldu.`);
      }
    }
  };

  const handleSampleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true, 'login');
      return;
    }
    const res = await apiFetch('/api/samples', {
      method: 'POST',
      body: JSON.stringify({
        productId: product.id,
        company: user.companyName,
        deliveryAddress: sampleAddress,
        notes: sampleNotes,
      }),
    });
    if (res.ok) {
      await refreshDashboard();
      setSampleOpen(false);
      showToast('Numune talebiniz kaydedildi.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setAuthModalOpen(true, 'login');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiFetch(`/api/reviews/${product.id}`, {
        method: 'POST',
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      if (res.ok) {
        const data = await res.json();
        const updated = [data.review, ...reviews];
        setReviews(updated);
        applyProductSeo(product, updated);
        setReviewComment('');
        showToast('Değerlendirmeniz yayınlandı.');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Minimal Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#1C1917]/8"
      >
        <div className="flex items-center gap-2 text-xs text-[#57534E]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="hover:text-[#1C1917]"
          >
            Ana Sayfa
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={`/kategori/${product.category}`}
            onClick={(e) => {
              e.preventDefault();
              if (onSelectCategory) onSelectCategory(product.category);
              else onBack();
            }}
            className="hover:text-[#1C1917]"
          >
            {product.categoryLabel}
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-[#1C1917] font-medium">{product.name}</span>
        </div>

        <a
          href="/#catalog-section"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#31254D] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kataloğa Dön
        </a>
      </nav>

      {/* Main Boxless Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Direct Soft Off-White Studio Product Canvas */}
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <Product3DViewer
            product={product}
            selectedColorHex={colorHex}
            endShape={product.supportsOvalEnds ? endShape : 'rect'}
            onSelectColor={setColorHex}
            heightClass="h-[400px] sm:h-[520px]"
          />
        </div>

        {/* Right: Boxless Product Specs & Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs text-[#57534E] font-medium">
              {product.categoryLabel} — {product.subcategory}
            </p>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
              {product.name}
            </h1>
            {product.isSourcingItem && (
              <p className="mt-1 text-xs font-medium text-[#57534E]">Talep üzerine tedarik</p>
            )}
            <p className="mt-3 text-sm text-[#57534E] leading-relaxed">{product.description}</p>
          </div>

          {/* Technical Fields */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#1C1917]/8 text-xs">
            {product.thickness && (
              <div>
                <span className="text-[#57534E] block">Kalınlık</span>
                <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                  {product.thickness}
                </span>
              </div>
            )}
            {product.dimensions && (
              <div>
                <span className="text-[#57534E] block">Ölçü / Kapasite</span>
                <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                  {product.dimensions}
                </span>
              </div>
            )}
            {product.material && (
              <div className="col-span-2">
                <span className="text-[#57534E] block">Malzeme</span>
                <span className="font-medium text-[#1C1917]">{product.material}</span>
              </div>
            )}
          </div>

          <ul className="space-y-1.5 pt-1">
            {product.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-[#1C1917]">
                <Check className="w-4 h-4 text-[#31254D] shrink-0 mt-0.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          {/* Color & Shape Selection */}
          <div className="space-y-4 pt-4 border-t border-[#1C1917]/8">
            <div>
              <span className="text-xs font-medium text-[#1C1917] block mb-2.5">
                Renk: <span className="text-[#31254D] font-semibold">{activeColorName}</span>
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                {product.colors.map((c) => {
                  const isActive = colorHex.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColorHex(c.hex)}
                      className="inline-flex items-center gap-2 cursor-pointer group"
                      aria-label={c.name}
                      title={c.name}
                    >
                      <span
                        className={`w-6 h-6 rounded-full transition-transform shrink-0 ${
                          isActive
                            ? 'scale-115 ring-2 ring-[#31254D] ring-offset-2'
                            : 'ring-1 ring-[#1C1917]/15 group-hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                      <span
                        className={`text-xs transition-colors ${
                          isActive
                            ? 'text-[#31254D] font-semibold underline underline-offset-4'
                            : 'text-[#57534E] group-hover:text-[#1C1917]'
                        }`}
                      >
                        {c.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {product.supportsOvalEnds && (
              <div>
                <span className="text-xs font-medium text-[#1C1917] block mb-1.5">
                  Mat Uç Şekli
                </span>
                <div className="flex items-center gap-5 text-xs">
                  <button
                    type="button"
                    onClick={() => setEndShape('rect')}
                    className={`py-1 border-b transition-colors cursor-pointer ${
                      endShape === 'rect'
                        ? 'border-[#31254D] text-[#31254D] font-semibold'
                        : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Dikdörtgen Standart
                  </button>
                  <button
                    type="button"
                    onClick={() => setEndShape('oval')}
                    className={`py-1 border-b transition-colors cursor-pointer ${
                      endShape === 'oval'
                        ? 'border-[#31254D] text-[#31254D] font-semibold'
                        : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Oval Uçlu
                  </button>
                </div>
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-[#1C1917] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={customLogo}
                onChange={(e) => setCustomLogo(e.target.checked)}
                className="w-4 h-4 accent-[#31254D]"
              />
              <span>Özel Logo ve Marka Uygulaması İstiyorum</span>
            </label>

            {/* Boxless Quantity & Direct Action Links */}
            <div className="space-y-4 pt-3 border-t border-[#1C1917]/8">
              <div className="flex items-center gap-6">
                <div className="inline-flex items-center gap-2 border-b border-[#1C1917]/25 pb-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-2 py-1 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    aria-label="Adet Azalt"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-12 text-center text-sm font-mono tabular-nums bg-transparent focus:outline-none"
                    aria-label="Adet"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="px-2 py-1 text-sm font-medium text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    aria-label="Adet Artır"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, quantity, activeColorName, customLogo, activeShapeParam)}
                  className="text-sm font-semibold text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 transition-colors cursor-pointer"
                >
                  Sepete Ekle +
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium">
                <a
                  href={buildWhatsAppUrl(
                    buildProductOrderMessage({
                      productName: product.name,
                      quantity,
                      color: activeColorName,
                      endShape: activeShapeParam,
                      customLogo,
                    })
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#166534] hover:underline"
                >
                  WhatsApp’tan Sipariş Ver ↗
                </a>

                <a
                  href={buildWhatsAppUrl(buildCorporateQuoteMessage(product.name, quantity))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1C1917] hover:text-[#31254D] hover:underline"
                >
                  Kurumsal Teklif Al ↗
                </a>

                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  className="inline-flex items-center gap-1.5 text-[#57534E] hover:text-[#31254D] cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                  <span>{isFav ? 'Favorilerde' : 'Favorilere Ekle'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddToDepot}
                  className="text-[#57534E] hover:text-[#31254D] hover:underline cursor-pointer"
                >
                  Ekipman Depoma Ekle ↗
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!user) setAuthModalOpen(true, 'login');
                    else setSampleOpen((v) => !v);
                  }}
                  className="text-[#57534E] hover:text-[#31254D] hover:underline cursor-pointer"
                >
                  Numune Talebi ↗
                </button>
              </div>
            </div>

            {sampleOpen && (
              <form onSubmit={handleSampleSubmit} className="pt-4 border-t border-[#1C1917]/8 space-y-3">
                <p className="text-xs font-semibold text-[#1C1917]">Numune Talebi</p>
                <input
                  type="text"
                  required
                  value={sampleAddress}
                  onChange={(e) => setSampleAddress(e.target.value)}
                  placeholder="Teslimat adresi"
                  className="w-full py-2 text-xs bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
                />
                <input
                  type="text"
                  value={sampleNotes}
                  onChange={(e) => setSampleNotes(e.target.value)}
                  placeholder="Renk / kalınlık / logo notu"
                  className="w-full py-2 text-xs bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
                />
                <button
                  type="submit"
                  className="text-xs font-semibold text-[#31254D] hover:underline cursor-pointer"
                >
                  Numune Talebini Gönder ↗
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <div className="mt-16 pt-10 border-t border-[#1C1917]/10">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Müşteri Değerlendirmeleri
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            Yalnızca doğrulanmış müşteri değerlendirmeleri yayınlanır.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 divide-y divide-[#1C1917]/8">
            {reviews.length === 0 ? (
              <p className="py-4 text-sm text-[#57534E]">
                Bu ürün için henüz müşteri değerlendirmesi bulunmamaktadır.
              </p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="py-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C1917]">
                      {rev.authorName}
                      {rev.verifiedPurchase && (
                        <span className="ml-2 text-[#31254D] font-normal">Doğrulanmış Alım</span>
                      )}
                    </span>
                    <span className="text-[#57534E] font-mono tabular-nums">
                      {rev.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-[#31254D]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#1C1917] leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#1C1917]">Değerlendirme Yaz</h3>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1 text-[#31254D] cursor-pointer"
                  aria-label={`${star} Yıldız`}
                >
                  <Star className="w-5 h-5" fill={star <= reviewRating ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder={user ? 'Ürün hakkındaki deneyiminizi paylaşın...' : 'Değerlendirme yazmak için giriş yapın.'}
              className="w-full py-2 text-sm bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="text-xs font-semibold text-[#31254D] hover:underline cursor-pointer"
            >
              {user ? (submittingReview ? 'Gönderiliyor...' : 'Yorumu Gönder ↗') : 'Giriş Yap ve Yorum Yaz ↗'}
            </button>
          </form>
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-16 pt-10 border-t border-[#1C1917]/10">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917] mb-8">
          Tamamlayıcı Ekipman Önerileri
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {related.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onSelectProduct={onSelectProduct}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
