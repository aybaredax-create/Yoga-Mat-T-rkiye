import React, { useEffect, useState } from 'react';
import { CATALOG_PRODUCTS } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { ProductPosterImage } from './ProductPosterImage';
import { buildPackageOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp';

interface BuilderItem {
  productId: string;
  quantity: number;
  color?: string;
  customLogo: boolean;
}

export const PackageBuilderSection: React.FC = () => {
  const {
    user,
    setAuthModalOpen,
    apiFetch,
    refreshDashboard,
    showToast,
    addToCart,
    setQuoteModalOpen,
    loadedBuilderPackage,
    clearLoadedBuilderPackage,
  } = useApp();

  const [packageName, setPackageName] = useState('Özel Stüdyo Paketim');
  const [items, setItems] = useState<BuilderItem[]>([
    { productId: 'ymt-02', quantity: 4, color: CATALOG_PRODUCTS.find((p) => p.id === 'ymt-02')?.colors[0]?.name, customLogo: false },
    { productId: 'ymt-13', quantity: 2, color: CATALOG_PRODUCTS.find((p) => p.id === 'ymt-13')?.colors[0]?.name, customLogo: false },
    { productId: 'ymt-18', quantity: 5, color: CATALOG_PRODUCTS.find((p) => p.id === 'ymt-18')?.colors[0]?.name, customLogo: false },
  ]);
  const [selectedAddId, setSelectedAddId] = useState(CATALOG_PRODUCTS[0].id);
  const [selectedAddQty, setSelectedAddQty] = useState(1);

  const productMap = new Map(CATALOG_PRODUCTS.map((p) => [p.id, p]));

  useEffect(() => {
    if (!loadedBuilderPackage) return;
    setPackageName(loadedBuilderPackage.name);
    setItems(
      loadedBuilderPackage.items.map((it) => {
        const p = CATALOG_PRODUCTS.find((prod) => prod.id === it.productId);
        return {
          productId: it.productId,
          quantity: it.quantity,
          color: it.color || p?.colors[0]?.name || 'Standart',
          customLogo: Boolean(it.customLogo),
        };
      })
    );
    showToast(`"${loadedBuilderPackage.name}" düzenleyiciye yüklendi.`);
    clearLoadedBuilderPackage();
  }, [loadedBuilderPackage, clearLoadedBuilderPackage, showToast]);

  const addItem = () => {
    const qtyToAdd = Math.max(1, Math.round(Number(selectedAddQty) || 1));
    const p = productMap.get(selectedAddId);
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === selectedAddId);
      if (existing) {
        return prev.map((i) =>
          i.productId === selectedAddId ? { ...i, quantity: i.quantity + qtyToAdd } : i
        );
      }
      return [
        ...prev,
        {
          productId: selectedAddId,
          quantity: qtyToAdd,
          color: p?.colors[0]?.name || 'Standart',
          customLogo: false,
        },
      ];
    });
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.productId !== productId));
      return;
    }
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)));
  };

  const handleSavePackage = async () => {
    if (!user) {
      setAuthModalOpen(true, 'login');
      showToast('Paketinizi kaydetmek için hesabınıza giriş yapın.');
      return;
    }
    if (items.length === 0) return;
    const res = await apiFetch('/api/packages', {
      method: 'POST',
      body: JSON.stringify({
        name: packageName,
        notes: 'Kendi Paketini Oluştur üzerinden kaydedildi',
        items,
      }),
    });
    if (res.ok) {
      await refreshDashboard();
      showToast(`"${packageName}" Paketlerim bölümüne kaydedildi.`);
    }
  };

  const handleAddPackageToDepot = async () => {
    if (!user) {
      setAuthModalOpen(true, 'login');
      showToast('Ekipman Deponuza aktarmak için giriş yapın.');
      return;
    }
    if (items.length === 0) return;
    const res = await apiFetch('/api/depots', {
      method: 'POST',
      body: JSON.stringify({
        name: packageName,
        replenishmentFrequency: 'every_3_months',
        items,
      }),
    });
    if (res.ok) {
      await refreshDashboard();
      showToast(`"${packageName}" Ekipman Depom envanterine eklendi.`);
    }
  };

  const handleRequestQuote = () => {
    items.forEach((item) => {
      const p = productMap.get(item.productId);
      if (p) addToCart(p, item.quantity, item.color || p.colors[0]?.name, item.customLogo);
    });
    setQuoteModalOpen(true);
  };

  const summaryItems = items
    .map((item) => {
      const p = productMap.get(item.productId);
      if (!p) return null;
      return {
        productId: item.productId,
        productName: p.name,
        quantity: item.quantity,
        color: item.color,
        customLogo: item.customLogo,
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const totalUnits = summaryItems.reduce((s, i) => s + i.quantity, 0);
  const whatsappUrl = buildWhatsAppUrl(buildPackageOrderMessage(packageName, summaryItems));

  return (
    <section
      id="package-builder"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 border-t border-[#1C1917]/10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Editorial Overview (No ready package template lists on homepage) */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-medium tracking-wide uppercase text-[#31254D]">
              Kendi Paketini Oluştur
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
              Stüdyo, Otel veya Markan İçin Özel Paket
            </h2>
            <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
              Katalogdan dilediğiniz ekipmanları seçin, adet ve renk tercihlerinizi belirleyin, özel logo gereksinimlerinizi işaretleyip tek adımda teklif talebi oluşturun.
            </p>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#1C1917]/10 text-xs text-[#57534E]">
            <p>· Tüm mat, blok, direnç ve recovery ürünleri aynı pakette birleştirilebilir.</p>
            <p>· Oluşturduğunuz paketi hesabınıza kaydedebilir veya WhatsApp üzerinden iletebilirsiniz.</p>
          </div>
        </div>

        {/* Right: Boxless Interactive Builder */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#1C1917]/10">
            <div className="flex-1">
              <label htmlFor="pkg-name-input" className="text-[11px] text-[#57534E] block mb-1">
                Paket Adı
              </label>
              <input
                id="pkg-name-input"
                type="text"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                className="w-full py-1.5 text-base font-semibold text-[#1C1917] bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
              />
            </div>
            <div className="flex items-center gap-5 shrink-0">
              <div className="text-right">
                <span className="text-[11px] text-[#57534E] block">Toplam</span>
                <span className="font-mono tabular-nums text-sm font-semibold text-[#1C1917]">
                  {summaryItems.length} Çeşit · {totalUnits} Adet
                </span>
              </div>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setItems([])}
                  className="text-xs text-[#57534E] hover:text-red-700 underline cursor-pointer"
                >
                  Temizle
                </button>
              )}
            </div>
          </div>

          {/* Add Product Line */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-4 pb-4 border-b border-[#1C1917]/10">
            <div className="flex-1">
              <label htmlFor="pkg-add-select" className="text-[11px] text-[#57534E] block mb-1">
                Katalogdan Ürün Seç
              </label>
              <select
                id="pkg-add-select"
                value={selectedAddId}
                onChange={(e) => setSelectedAddId(e.target.value)}
                className="w-full py-2 text-sm bg-transparent border-b border-[#1C1917]/20 text-[#1C1917] focus:outline-none focus:border-[#31254D]"
              >
                {CATALOG_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="flex items-center gap-1 border-b border-[#1C1917]/20 pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedAddQty((q) => Math.max(1, q - 1))}
                  className="px-2 py-1 text-xs font-medium hover:text-[#31254D] cursor-pointer"
                  aria-label="Eklenecek adedi azalt"
                >
                  −
                </button>
                <input
                  type="number"
                  min={1}
                  value={selectedAddQty}
                  onChange={(e) => setSelectedAddQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-10 text-center text-xs font-mono tabular-nums bg-transparent focus:outline-none"
                  aria-label="Eklenecek ürün adedi"
                />
                <button
                  type="button"
                  onClick={() => setSelectedAddQty((q) => q + 1)}
                  className="px-2 py-1 text-xs font-medium hover:text-[#31254D] cursor-pointer"
                  aria-label="Eklenecek adedi artır"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="text-xs font-semibold text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-1 whitespace-nowrap cursor-pointer"
              >
                Ürünü Ekle +
              </button>
            </div>
          </div>

          {/* Items List with Product Thumbnails */}
          <div className="divide-y divide-[#1C1917]/8 max-h-[340px] overflow-y-auto pr-1">
            {items.length === 0 ? (
              <p className="py-6 text-sm text-[#57534E]">
                Paketiniz boş. Yukarıdan ürün veya sol taraftan şablon seçerek başlayabilirsiniz.
              </p>
            ) : (
              items.map((item) => {
                const p = productMap.get(item.productId);
                if (!p) return null;
                const activeHex =
                  p.colors.find((c) => c.name === item.color)?.hex || p.colors[0]?.hex || '#31254D';
                return (
                  <div key={item.productId} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-12 shrink-0 bg-[#FAF9F7] overflow-hidden">
                        <ProductPosterImage
                          product={p}
                          colorHex={activeHex}
                          alt={p.name}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1C1917] truncate">{p.name}</p>
                        {p.colors.length > 0 && (
                          <select
                            value={item.color || p.colors[0].name}
                            onChange={(e) =>
                              setItems((prev) =>
                                prev.map((x) =>
                                  x.productId === item.productId ? { ...x, color: e.target.value } : x
                                )
                              )
                            }
                            aria-label={`${p.name} renk`}
                            className="mt-0.5 text-[11px] text-[#57534E] bg-transparent border-b border-[#1C1917]/15 focus:outline-none focus:border-[#31254D]"
                          >
                            {p.colors.slice(0, 5).map((c) => (
                              <option key={c.name} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs text-[#57534E] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.customLogo}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x) =>
                                x.productId === item.productId
                                  ? { ...x, customLogo: e.target.checked }
                                  : x
                              )
                            )
                          }
                          className="accent-[#31254D]"
                        />
                        Logo
                      </label>

                      <div className="flex items-center gap-1 border-b border-[#1C1917]/15">
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, item.quantity - 1)}
                          className="px-2 py-0.5 text-xs hover:text-[#31254D] cursor-pointer"
                          aria-label={`${p.name} adedini azalt`}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateQty(item.productId, Math.max(1, Number(e.target.value) || 1))}
                          className="w-10 text-center text-xs font-mono tabular-nums bg-transparent focus:outline-none"
                          aria-label={`${p.name} adet`}
                        />
                        <button
                          type="button"
                          onClick={() => updateQty(item.productId, item.quantity + 1)}
                          className="px-2 py-0.5 text-xs hover:text-[#31254D] cursor-pointer"
                          aria-label={`${p.name} adedini artır`}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, 0)}
                        className="text-[11px] text-[#57534E] hover:text-red-700 cursor-pointer"
                      >
                        Kaldır
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Boxless Typography Actions */}
          <div className="pt-4 border-t border-[#1C1917]/10 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-semibold">
            {summaryItems.length > 0 && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#166534] hover:underline"
              >
                Paketi WhatsApp’a Gönder ↗
              </a>
            )}
            <button
              type="button"
              onClick={handleRequestQuote}
              disabled={items.length === 0}
              className="text-[#31254D] hover:underline cursor-pointer disabled:opacity-40"
            >
              Teklif Talebi Gönder ↗
            </button>
            <button
              type="button"
              onClick={handleSavePackage}
              disabled={items.length === 0}
              className="text-[#1C1917] hover:text-[#31254D] hover:underline cursor-pointer disabled:opacity-40"
            >
              Paketi Kaydet ↗
            </button>
            <button
              type="button"
              onClick={handleAddPackageToDepot}
              disabled={items.length === 0}
              className="text-[#57534E] hover:text-[#1C1917] hover:underline cursor-pointer disabled:opacity-40"
            >
              Ekipman Depoma Ekle ↗
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
