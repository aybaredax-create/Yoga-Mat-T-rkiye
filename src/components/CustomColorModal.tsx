import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Image as ImageIcon, Upload, X } from 'lucide-react';
import { CatalogProduct } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { formatLogoSize, readAndValidateLogoFile, SelectedLogoFile } from '../utils/logoUpload';

interface CustomColorModalProps {
  product: CatalogProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_PALETTES = [
  { name: 'Adaçayı Yeşili', hex: '#637A65' },
  { name: 'Gül Kurusu', hex: '#8C4D61' },
  { name: 'Krem Bej', hex: '#D7C9B8' },
  { name: 'Obsidyen Siyah', hex: '#1C1917' },
  { name: 'İndigo Gece', hex: '#232845' },
  { name: 'Bordo', hex: '#6E2034' },
  { name: 'Kiremit Terracotta', hex: '#9E5B4B' },
  { name: 'Duman Grisi', hex: '#57534E' },
];

export const CustomColorModal: React.FC<CustomColorModalProps> = ({ product, isOpen, onClose }) => {
  const { user, apiFetch, refreshDashboard, showToast } = useApp();

  const [selectedHex, setSelectedHex] = useState('#8C4D61');
  const [customColorCode, setCustomColorCode] = useState('');
  const [quantity, setQuantity] = useState(30);
  const [notes, setNotes] = useState('');
  const [fullName, setFullName] = useState(user ? `${user.name} ${user.surname}` : '');
  const [company, setCompany] = useState(user?.companyName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [logoFile, setLogoFile] = useState<SelectedLogoFile | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || `${user.name} ${user.surname}`);
      setCompany((prev) => prev || user.companyName);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
    }
  }, [user]);

  useEffect(() => {
    if (!isOpen) {
      setSubmittedCode(null);
      setLogoError(null);
    }
  }, [isOpen]);

  if (!isOpen || !product) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoError(null);
    const res = await readAndValidateLogoFile(file);
    if (!res.ok) {
      setLogoError(res.error);
      setLogoFile(null);
    } else {
      setLogoFile(res.file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      showToast('Lütfen ad soyad, telefon ve e-posta alanlarını doldurun.');
      return;
    }

    setSubmitting(true);
    try {
      const colorSpec = customColorCode.trim()
        ? `Özel Kod: ${customColorCode.trim()} (Seçili Referans: ${selectedHex})`
        : `Renk Kodu: ${selectedHex}`;

      const payload = {
        name: fullName.trim(),
        company: company.trim(),
        phone: phone.trim(),
        email: email.trim(),
        requestType: 'Kurumsal',
        items: [
          {
            productId: product.id,
            productName: product.name,
            quantity: Math.max(1, quantity),
            color: colorSpec,
            customization: `Özel Renk Talebi (${colorSpec})`,
          },
        ],
        customProductionRequested: true,
        customizationNotes: `[ÖZEL RENK TALEBİ] Ürün: ${product.name} | Talep Edilen Renk/Kod: ${colorSpec} | Adet: ${quantity}${notes ? ` | Not: ${notes.trim()}` : ''}`,
        logoAttachment: logoFile
          ? {
              fileName: logoFile.fileName,
              mimeType: logoFile.mimeType,
              sizeBytes: logoFile.sizeBytes,
              dataUrl: logoFile.dataUrl,
            }
          : null,
      };

      const res = await apiFetch('/api/quotes', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        await refreshDashboard();
        setSubmittedCode(data.quote?.referenceCode || 'YMT-RENK');
        showToast('Özel renk talebiniz başarıyla iletildi.');
      } else {
        showToast(data.error || 'Talep iletilemedi. Lütfen tekrar deneyin.');
      }
    } catch (err) {
      console.error('[CUSTOM COLOR SUBMIT ERROR]', err);
      showToast('Bağlantı hatası oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF8F5] border border-[#1C1917]/10 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#1C1917]/8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#8C4D61]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8C4D61]">
                Özel Üretim
              </span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#1C1917] mt-0.5">
              Özel Renk İste
            </h2>
            <p className="text-xs text-[#57534E]">
              {product.name} için markanıza veya projenize özel ton üretimi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#57534E] hover:text-[#1C1917] rounded-full hover:bg-[#F3EFEA] transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedCode ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#31254D]/10 text-[#31254D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#1C1917]">
              Talebiniz Alındı
            </h3>
            <p className="text-sm text-[#57534E] max-w-md mx-auto leading-relaxed">
              <strong>{product.name}</strong> için özel renk üretim talebiniz{' '}
              <span className="font-mono font-semibold text-[#31254D]">{submittedCode}</span> referans kodu ile kaydedildi. Ekibimiz renk eşleme ve adet bazlı teklif ile sizinle iletişime geçecektir.
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-[#31254D] text-white text-xs font-semibold rounded-full hover:bg-[#23193B] transition-colors cursor-pointer"
              >
                Tamam
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* 1. Renk Seçimi / Palet */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
                1. Renk Seçimi veya Referans Ton
              </label>
              <div className="flex flex-wrap items-center gap-3 p-3 bg-white border border-[#1C1917]/8 rounded-2xl">
                {PRESET_PALETTES.map((p) => {
                  const active = selectedHex.toLowerCase() === p.hex.toLowerCase();
                  return (
                    <button
                      key={p.name}
                      type="button"
                      title={p.name}
                      onClick={() => {
                        setSelectedHex(p.hex);
                        setCustomColorCode(p.name);
                      }}
                      className={`relative w-8 h-8 rounded-full border transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-[#31254D] ring-offset-2 scale-110 border-white'
                          : 'border-[#1C1917]/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: p.hex }}
                    >
                      {active && (
                        <Check className="w-3.5 h-3.5 text-white absolute inset-0 m-auto drop-shadow-xs" />
                      )}
                    </button>
                  );
                })}
                <div className="flex items-center gap-2 pl-2 border-l border-[#1C1917]/10 ml-auto">
                  <input
                    type="color"
                    value={selectedHex}
                    onChange={(e) => setSelectedHex(e.target.value)}
                    className="w-8 h-8 rounded-full border border-[#1C1917]/20 cursor-pointer p-0 overflow-hidden"
                    title="Renk Seçici"
                  />
                  <span className="font-mono text-xs text-[#57534E] uppercase">{selectedHex}</span>
                </div>
              </div>
            </div>

            {/* 2. Renk Kodu / Pantone */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#1C1917]">
                Renk Kodu / Pantone / İsim (İsteğe Bağlı)
              </label>
              <input
                type="text"
                placeholder="Örn: Pantone 19-2430 TCX, Vizon Bej, Sage Green"
                value={customColorCode}
                onChange={(e) => setCustomColorCode(e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-white border border-[#1C1917]/15 rounded-full focus:outline-none focus:border-[#31254D]"
              />
            </div>

            {/* 3. Referans Fotoğraf Yükleme */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#1C1917]">
                Referans Fotoğraf (İsteğe Bağlı)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="p-3.5 border border-dashed border-[#1C1917]/20 hover:border-[#31254D] rounded-2xl bg-white/70 text-center cursor-pointer transition-colors"
              >
                {logoFile ? (
                  <div className="flex items-center justify-between text-xs text-[#1C1917]">
                    <div className="flex items-center gap-2 truncate">
                      <ImageIcon className="w-4 h-4 text-[#31254D] shrink-0" />
                      <span className="truncate font-medium">{logoFile.fileName}</span>
                      <span className="text-[11px] text-[#57534E]">
                        ({formatLogoSize(logoFile.sizeBytes)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setLogoFile(null);
                      }}
                      className="text-xs text-red-600 hover:underline ml-2 cursor-pointer"
                    >
                      Kaldır
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2 text-xs text-[#57534E]">
                    <Upload className="w-4 h-4 text-[#31254D]" />
                    <span>Referans renk veya ürün fotoğrafı yükleyin (PNG, JPG, WEBP)</span>
                  </div>
                )}
              </div>
              {logoError && <p className="text-[11px] text-red-600">{logoError}</p>}
            </div>

            {/* 4. Adet Belirleme */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#1C1917]">
                  Talep Edilen Adet
                </label>
                <span className="text-[11px] text-[#57534E]">Özel renkte min. 20 adet tavsiye edilir</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-28 px-4 py-2 text-sm font-semibold font-mono bg-white border border-[#1C1917]/15 rounded-full text-center focus:outline-none focus:border-[#31254D]"
                />
                <div className="flex items-center gap-1.5">
                  {[20, 50, 100, 250].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setQuantity(qty)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors cursor-pointer ${
                        quantity === qty
                          ? 'bg-[#31254D] text-white border-[#31254D]'
                          : 'bg-white text-[#57534E] border-[#1C1917]/15 hover:border-[#31254D]'
                      }`}
                    >
                      {qty}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 5. İletişim Bilgileri */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <input
                type="text"
                placeholder="Ad Soyad *"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="px-4 py-2 text-xs bg-white border border-[#1C1917]/15 rounded-full focus:outline-none focus:border-[#31254D]"
              />
              <input
                type="text"
                placeholder="Firma / Stüdyo Adı"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="px-4 py-2 text-xs bg-white border border-[#1C1917]/15 rounded-full focus:outline-none focus:border-[#31254D]"
              />
              <input
                type="tel"
                placeholder="Telefon (WhatsApp) *"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-4 py-2 text-xs bg-white border border-[#1C1917]/15 rounded-full focus:outline-none focus:border-[#31254D]"
              />
              <input
                type="email"
                placeholder="E-posta *"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-2 text-xs bg-white border border-[#1C1917]/15 rounded-full focus:outline-none focus:border-[#31254D]"
              />
            </div>

            <textarea
              placeholder="Ek talepleriniz, kalınlık, logo veya teslimat notu..."
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-2.5 text-xs bg-white border border-[#1C1917]/15 rounded-2xl focus:outline-none focus:border-[#31254D]"
            />

            {/* Submit CTA */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-semibold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 bg-[#31254D] hover:bg-[#23193B] text-white text-xs font-semibold rounded-full shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Gönderiliyor...' : 'Özel Renk Talebi Gönder'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
