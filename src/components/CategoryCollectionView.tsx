import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CATEGORIES,
  CatalogProduct,
  ECOSYSTEM_HUBS,
  EcosystemHub,
  MatEndShape,
  PACKAGE_TEMPLATES,
} from '../data/catalog';
import { CartItem, useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';
import { ProductPosterImage } from './ProductPosterImage';
import {
  formatLogoSize,
  LOGO_ACCEPT_ATTR,
  readAndValidateLogoFile,
  type SelectedLogoFile,
} from '../utils/logoUpload';
import { buildPackageOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp';

interface CategoryCollectionViewProps {
  hub: EcosystemHub;
  onBackHome: () => void;
  onSelectCategory: (slug: EcosystemHub['slug']) => void;
  onSelectProduct: (
    product: CatalogProduct,
    initialColorHex?: string,
    initialEndShape?: MatEndShape
  ) => void;
  onOpenQuick3D?: (product: CatalogProduct, colorHex: string, endShape?: MatEndShape) => void;
}

export const CategoryCollectionView: React.FC<CategoryCollectionViewProps> = ({
  hub,
  onBackHome,
  onSelectCategory,
  onSelectProduct,
  onOpenQuick3D,
}) => {
  const {
    user,
    setAuthModalOpen,
    apiFetch,
    refreshDashboard,
    showToast,
    openBulkQuoteModal,
  } = useApp();

  const categoryInfo = useMemo(
    () => CATEGORIES.find((c) => c.slug === hub.slug),
    [hub.slug]
  );

  const categoryProducts = useMemo(() => {
    const map = new Map(CATALOG_PRODUCTS.map((p) => [p.id, p]));
    return hub.productIds
      .map((id) => map.get(id))
      .filter((p): p is CatalogProduct => Boolean(p));
  }, [hub.productIds]);

  const productMap = useMemo(
    () => new Map(CATALOG_PRODUCTS.map((p) => [p.id, p])),
    []
  );

  const buildStarterItems = (hubSlug: EcosystemHub['slug']): CartItem[] => {
    const activeHub = ECOSYSTEM_HUBS.find((h) => h.slug === hubSlug) || hub;
    const tpl = PACKAGE_TEMPLATES.find((t) => t.id === activeHub.samplePresetId);
    if (!tpl) return [];
    return tpl.items.map((item) => {
      const prod = productMap.get(item.productId);
      return {
        productId: item.productId,
        quantity: item.quantity,
        color: prod?.colors[0]?.name || 'Standart',
        customLogo: hubSlug === 'otel-wellness-kurumsal',
        endShape: prod?.supportsOvalEnds ? 'rect' : undefined,
      };
    });
  };

  const [packageItems, setPackageItems] = useState<CartItem[]>(() =>
    buildStarterItems(hub.slug)
  );
  const [searchFilter, setSearchFilter] = useState('');
  const [addProductId, setAddProductId] = useState<string>(
    categoryProducts[0]?.id || CATALOG_PRODUCTS[0].id
  );
  const [addQty, setAddQty] = useState<number>(20);
  const [logoRequested, setLogoRequested] = useState<boolean>(
    hub.slug === 'otel-wellness-kurumsal'
  );
  const [customProductionRequested, setCustomProductionRequested] =
    useState<boolean>(false);
  const [customizationNotes, setCustomizationNotes] = useState('');
  const [packageNotes, setPackageNotes] = useState('');
  const [logoFile, setLogoFile] = useState<SelectedLogoFile | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPackageItems(buildStarterItems(hub.slug));
    setSearchFilter('');
    const firstProd = hub.productIds[0] || CATALOG_PRODUCTS[0].id;
    setAddProductId(firstProd);
    setLogoRequested(hub.slug === 'otel-wellness-kurumsal');
    setCustomProductionRequested(false);
    setCustomizationNotes('');
    setPackageNotes('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hub.slug]);

  const filteredProducts = useMemo(() => {
    const clean = searchFilter.trim().toLocaleLowerCase('tr-TR');
    if (!clean) return categoryProducts;
    return categoryProducts.filter((p) =>
      [p.name, p.subcategory, p.description, p.material || '', ...p.colors.map((c) => c.name)]
        .join(' ')
        .toLocaleLowerCase('tr-TR')
        .includes(clean)
    );
  }, [categoryProducts, searchFilter]);

  const handleAddFromProduct = (
    product: CatalogProduct,
    colorName: string,
    endShape?: MatEndShape,
    qty = 10
  ) => {
    const chosenColor = colorName || product.colors[0]?.name || 'Standart';
    const chosenShape = product.supportsOvalEnds ? endShape || 'rect' : undefined;

    setPackageItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === product.id &&
          i.color === chosenColor &&
          (i.endShape || undefined) === chosenShape
      );
      if (idx >= 0) {
        return prev.map((it, index) =>
          index === idx ? { ...it, quantity: it.quantity + qty } : it
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          quantity: qty,
          color: chosenColor,
          customLogo: logoRequested,
          endShape: chosenShape,
        },
      ];
    });
    showToast(`${product.name} toplu pakete eklendi.`);
  };

  const handleAddFromSelect = () => {
    const prod = productMap.get(addProductId);
    if (!prod) return;
    const safeQty = Math.max(1, Math.round(Number(addQty) || 1));
    handleAddFromProduct(prod, prod.colors[0]?.name || 'Standart', undefined, safeQty);
  };

  const updateItemQty = (index: number, nextQty: number) => {
    if (nextQty <= 0) {
      setPackageItems((prev) => prev.filter((_, idx) => idx !== index));
      return;
    }
    setPackageItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, quantity: nextQty } : it))
    );
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await readAndValidateLogoFile(file);
    if (!result.ok) {
      setLogoError(result.error);
      if (logoInputRef.current) logoInputRef.current.value = '';
      return;
    }
    setLogoFile(result.file);
    setLogoRequested(true);
  };

  const totalUnits = packageItems.reduce(
    (sum, item) => sum + Math.max(0, Number(item.quantity) || 0),
    0
  );

  const starterTpl = PACKAGE_TEMPLATES.find((t) => t.id === hub.samplePresetId);
  const packageDisplayName = `${hub.title} Toplu Tedarik Paketi`;

  const whatsappUrl = buildWhatsAppUrl(
    buildPackageOrderMessage(
      packageDisplayName,
      packageItems.map((it) => {
        const p = productMap.get(it.productId);
        return {
          productName: `${p?.name || it.productId}${it.color ? ` (${it.color})` : ''}`,
          quantity: it.quantity,
          customLogo: it.customLogo || logoRequested,
        };
      })
    )
  );

  const handleRequestBulkQuote = () => {
    if (packageItems.length === 0) {
      showToast('Lütfen teklif almak için pakete en az bir ürün ekleyin.');
      return;
    }
    openBulkQuoteModal({
      items: packageItems,
      logoRequested: logoRequested || Boolean(logoFile),
      customProductionRequested,
      customizationNotes: [
        customizationNotes.trim(),
        customProductionRequested ? 'Kategori toplu özel üretim talebi seçildi.' : '',
      ]
        .filter(Boolean)
        .join(' '),
      notes: [
        `${hub.title} kategori toplu paketi (${packageItems.length} çeşit, ${totalUnits} adet).`,
        packageNotes.trim(),
      ]
        .filter(Boolean)
        .join(' '),
      logoAttachment: logoFile,
      requestType: hub.slug === 'otel-wellness-kurumsal' ? 'Kurumsal' : 'Paket',
    });
  };

  const handleSavePackage = async () => {
    if (!user) {
      setAuthModalOpen(true, 'login');
      showToast('Paketinizi hesabınıza kaydetmek için giriş yapın.');
      return;
    }
    if (packageItems.length === 0) return;

    const res = await apiFetch('/api/packages', {
      method: 'POST',
      body: JSON.stringify({
        name: packageDisplayName,
        notes:
          packageNotes.trim() ||
          `${hub.title} koleksiyonundan oluşturuldu (${totalUnits} adet).`,
        items: packageItems,
      }),
    });
    if (res.ok) {
      await refreshDashboard();
      showToast(`"${packageDisplayName}" hesabınıza kaydedildi.`);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-20">
      {/* Minimal Boxless Navigation & Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#1C1917]/10">
        <button
          type="button"
          onClick={onBackHome}
          className="text-xs font-medium text-[#57534E] hover:text-[#31254D] cursor-pointer"
        >
          ← Ana Sayfaya Dön
        </button>

        <nav
          aria-label="Ana Kategoriler"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium"
        >
          {ECOSYSTEM_HUBS.map((item) => {
            const active = item.slug === hub.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => onSelectCategory(item.slug)}
                className={`py-1 border-b transition-colors cursor-pointer ${
                  active
                    ? 'border-[#31254D] text-[#31254D] font-semibold'
                    : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.title}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Category Editorial Banner — Exact Uniform 16:9 Width & Ratio */}
      <section className="pt-8 pb-12 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-8 aspect-video bg-[#FAF9F7] overflow-hidden">
            <img
              src={hub.image}
              alt={hub.title}
              className="w-full h-full object-cover object-center"
            />
          </div>
          {hub.collectionGallery[0] && (
            <div className="md:col-span-4 aspect-video md:aspect-auto bg-[#FAF9F7] overflow-hidden">
              <img
                src={hub.collectionGallery[0]}
                alt={`${hub.title} koleksiyonu`}
                className="w-full h-full object-cover object-center"
              />
            </div>
          )}
        </div>

        <div className="max-w-3xl space-y-2.5 pt-2">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#881837]">
            {hub.title}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-[1.08]">
            {categoryInfo?.name || hub.title}
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
            {categoryInfo?.description || hub.shortDesc}
          </p>
        </div>
      </section>

      {/* Integrated Modifiable Category Bulk Package System */}
      <section
        id="category-bulk-package"
        className="py-10 border-y border-[#1C1917]/12 space-y-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#31254D]">
              Toplu Tedarik ve Paket Sistemi
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              {starterTpl?.name || `${hub.title} Başlangıç Paketi`}
            </h2>
            <p className="text-xs text-[#57534E]">
              Örnek başlangıç paketi — ürünleri ve adetleri stüdyo veya projenizin ihtiyacına göre ekleyip çıkarabilirsiniz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs shrink-0">
            <div>
              <span className="text-[#57534E] block">Toplam Ürün Çeşidi</span>
              <span className="font-mono tabular-nums text-base font-semibold text-[#1C1917]">
                {packageItems.length} Çeşit
              </span>
            </div>
            <div>
              <span className="text-[#57534E] block">Toplam Adet</span>
              <span className="font-mono tabular-nums text-base font-semibold text-[#31254D]">
                {totalUnits} Adet
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPackageItems(buildStarterItems(hub.slug))}
              className="text-[#57534E] hover:text-[#31254D] underline cursor-pointer"
            >
              Örnek Pakete Sıfırla ↺
            </button>
          </div>
        </div>

        {/* Add Any Product Row */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-4 pb-4 border-b border-[#1C1917]/10">
          <div className="flex-1">
            <label
              htmlFor="cat-pkg-add-select"
              className="text-[11px] text-[#57534E] block mb-1"
            >
              Pakete Yeni Ürün Ekle
            </label>
            <select
              id="cat-pkg-add-select"
              value={addProductId}
              onChange={(e) => setAddProductId(e.target.value)}
              className="w-full py-2 text-sm bg-transparent border-b border-[#1C1917]/20 text-[#1C1917] focus:outline-none focus:border-[#31254D]"
            >
              <optgroup label={`${hub.title} Koleksiyonu`}>
                {categoryProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Tüm Katalog">
                {CATALOG_PRODUCTS.filter(
                  (p) => !categoryProducts.some((cp) => cp.id === p.id)
                ).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="flex items-center gap-1 border-b border-[#1C1917]/20 pb-1">
              <button
                type="button"
                onClick={() => setAddQty((q) => Math.max(1, q - 10))}
                className="px-2 py-1 text-xs hover:text-[#31254D] cursor-pointer"
                aria-label="Adedi azalt"
              >
                −
              </button>
              <input
                type="number"
                min={1}
                value={addQty}
                onChange={(e) =>
                  setAddQty(Math.max(1, Number(e.target.value) || 1))
                }
                aria-label="Eklenecek adet"
                className="w-12 text-center text-xs font-mono tabular-nums bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setAddQty((q) => q + 10)}
                className="px-2 py-1 text-xs hover:text-[#31254D] cursor-pointer"
                aria-label="Adedi artır"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={handleAddFromSelect}
              className="text-xs font-semibold text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-1 whitespace-nowrap cursor-pointer"
            >
              Pakete Ekle +
            </button>
          </div>
        </div>

        {/* Editable Package Item List */}
        <div className="divide-y divide-[#1C1917]/10">
          {packageItems.length === 0 ? (
            <p className="py-8 text-sm text-[#57534E]">
              Paketinizde şu anda ürün bulunmuyor. Yukarıdan veya aşağıdaki ürünlerden "Toplu Pakete Ekle +" ile ekleyebilirsiniz.
            </p>
          ) : (
            packageItems.map((item, idx) => {
              const p = productMap.get(item.productId);
              if (!p) return null;
              const colorHex =
                p.colors.find((c) => c.name === item.color)?.hex ||
                p.colors[0]?.hex ||
                '#31254D';
              return (
                <div
                  key={`${item.productId}-${idx}`}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-14 h-12 shrink-0 bg-[#FAF9F7] overflow-hidden">
                      <ProductPosterImage
                        product={p}
                        colorHex={colorHex}
                        endShape={item.endShape || 'rect'}
                        alt={p.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p, colorHex, item.endShape)}
                        className="text-sm font-semibold text-[#1C1917] hover:text-[#31254D] text-left cursor-pointer truncate block"
                      >
                        {p.name}
                      </button>
                      {p.colors.length > 0 && (
                        <select
                          value={item.color || p.colors[0].name}
                          onChange={(e) =>
                            setPackageItems((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, color: e.target.value } : x
                              )
                            )
                          }
                          aria-label={`${p.name} renk seçimi`}
                          className="text-[11px] text-[#57534E] bg-transparent border-b border-[#1C1917]/15 focus:outline-none focus:border-[#31254D]"
                        >
                          {p.colors.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <label className="inline-flex items-center gap-1.5 text-xs text-[#57534E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.customLogo}
                        onChange={(e) =>
                          setPackageItems((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, customLogo: e.target.checked } : x
                            )
                          )
                        }
                        className="accent-[#31254D]"
                      />
                      Logo
                    </label>

                    <div className="flex items-center gap-1 border-b border-[#1C1917]/20 pb-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateItemQty(idx, Math.max(0, item.quantity - 10))
                        }
                        className="px-2 py-0.5 text-xs hover:text-[#31254D] cursor-pointer"
                        aria-label={`${p.name} adedini azalt`}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItemQty(
                            idx,
                            Math.max(1, Number(e.target.value) || 1)
                          )
                        }
                        aria-label={`${p.name} adet`}
                        className="w-12 text-center text-xs font-mono tabular-nums bg-transparent focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateItemQty(idx, item.quantity + 10)}
                        className="px-2 py-0.5 text-xs hover:text-[#31254D] cursor-pointer"
                        aria-label={`${p.name} adedini artır`}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateItemQty(idx, 0)}
                      className="text-xs text-[#57534E] hover:text-red-700 cursor-pointer"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Custom Logo Upload & Custom Production Options (Boxless) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-6 text-xs">
              <label className="inline-flex items-center gap-2 font-medium text-[#1C1917] cursor-pointer">
                <input
                  type="checkbox"
                  checked={logoRequested}
                  onChange={(e) => setLogoRequested(e.target.checked)}
                  className="accent-[#31254D]"
                />
                Özel Logo Baskısı İstiyorum
              </label>

              <label className="inline-flex items-center gap-2 font-medium text-[#1C1917] cursor-pointer">
                <input
                  type="checkbox"
                  checked={customProductionRequested}
                  onChange={(e) => setCustomProductionRequested(e.target.checked)}
                  className="accent-[#31254D]"
                />
                Özel Üretim / Renk Talebi
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <input
                ref={logoInputRef}
                type="file"
                accept={LOGO_ACCEPT_ATTR}
                onChange={handleLogoFileChange}
                className="hidden"
                id={`cat-logo-upload-${hub.slug}`}
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#31254D] hover:underline cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                {logoFile ? 'Logoyu Değiştir ↗' : 'Logo Dosyası Yükle (PNG/SVG/PDF) ↗'}
              </button>

              {logoFile && (
                <div className="inline-flex items-center gap-2 text-xs text-[#57534E]">
                  <span className="truncate max-w-[180px] font-medium text-[#1C1917]">
                    {logoFile.fileName} ({formatLogoSize(logoFile.sizeBytes)})
                  </span>
                  <button
                    type="button"
                    onClick={() => setLogoFile(null)}
                    aria-label="Yüklenen logoyu kaldır"
                    className="text-[#57534E] hover:text-red-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {logoError && (
                <p className="text-xs text-red-700">{logoError}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cat-custom-notes"
                className="text-[11px] text-[#57534E] block mb-1"
              >
                Renk, Ölçü ve Logo Detayları (Opsiyonel)
              </label>
              <input
                id="cat-custom-notes"
                type="text"
                value={customizationNotes}
                onChange={(e) => setCustomizationNotes(e.target.value)}
                placeholder="Pantone renk kodu, ambalaj veya logo yerleşimi..."
                className="w-full py-1.5 text-xs bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
              />
            </div>
            <div>
              <label
                htmlFor="cat-pkg-notes"
                className="text-[11px] text-[#57534E] block mb-1"
              >
                Proje & Teslimat Notu (Opsiyonel)
              </label>
              <input
                id="cat-pkg-notes"
                type="text"
                value={packageNotes}
                onChange={(e) => setPackageNotes(e.target.value)}
                placeholder="Açılış tarihi, otel/stüdyo adı..."
                className="w-full py-1.5 text-xs bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
              />
            </div>
          </div>
        </div>

        {/* Boxless Primary & Secondary Package Actions */}
        <div className="pt-4 border-t border-[#1C1917]/10 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs sm:text-sm font-semibold">
          <button
            type="button"
            onClick={handleRequestBulkQuote}
            disabled={packageItems.length === 0}
            className="text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 cursor-pointer disabled:opacity-40"
          >
            TOPLU TEKLİF İSTE ↗
          </button>

          {packageItems.length > 0 && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#166534] hover:underline"
            >
              WhatsApp ile Teklif Al ↗
            </a>
          )}

          <button
            type="button"
            onClick={handleSavePackage}
            disabled={packageItems.length === 0}
            className="text-[#1C1917] hover:text-[#31254D] hover:underline cursor-pointer disabled:opacity-40"
          >
            Paketi Hesabıma Kaydet ↗
          </button>
        </div>
      </section>

      {/* Complete Category Product Collection Grid */}
      <section className="pt-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              Koleksiyon Ürünleri ({filteredProducts.length})
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              İstediğiniz ürünü seçip tek tıkla yukarıdaki toplu paketinize ekleyebilirsiniz.
            </p>
          </div>
          <input
            type="search"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Kategori içinde ürün ara..."
            aria-label={`${hub.title} içinde ürün ara`}
            className="w-full sm:w-[280px] py-2 text-sm bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10 sm:gap-x-8 sm:gap-y-12">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compact
              onSelectProduct={onSelectProduct}
              onOpenQuick3D={onOpenQuick3D}
              onAddToBulkPackage={(p, colorName, endShape) =>
                handleAddFromProduct(p, colorName, endShape, 10)
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
};
