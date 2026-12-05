import React, { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { ProductCategorySlug } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { WHATSAPP_BASE_URL, WHATSAPP_NUMBER_DISPLAY } from '../utils/whatsapp';

interface HeaderProps {
  onNavigateHome: (anchor?: string) => void;
  onSelectCategory?: (slug: ProductCategorySlug) => void;
  onFocusSearch: () => void;
}

interface AnnouncementItem {
  text: string;
  actionType: 'category' | 'anchor';
  target: string;
}

const ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    text: '🧘‍♀️ Stüdyonuz için profesyonel yoga ekipmanlarını keşfedin',
    actionType: 'category',
    target: 'yoga-studyolari',
  },
  {
    text: '🎄 Yılbaşına özel ekoseli yoga matı seçkisini inceleyin',
    actionType: 'anchor',
    target: 'hero-showcase',
  },
  {
    text: '❄️ Kendi yoga ve Pilates paketinizi oluşturun',
    actionType: 'anchor',
    target: 'package-builder',
  },
  {
    text: '✨ Markanıza özel logo ve üretim çözümleri',
    actionType: 'anchor',
    target: 'for-you-factory',
  },
  {
    text: '🧘‍♀️ Otel ve wellness projeleri için özel ekipmanlar',
    actionType: 'category',
    target: 'otel-wellness-kurumsal',
  },
];

export const Header: React.FC<HeaderProps> = ({
  onNavigateHome,
  onSelectCategory,
  onFocusSearch,
}) => {
  const {
    user,
    favorites,
    cart,
    setAuthModalOpen,
    setAccountModalOpen,
    setCartDrawerOpen,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [paused]);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const currentAnnouncement = ANNOUNCEMENTS[announcementIdx];

  const handleAnnouncementClick = () => {
    if (currentAnnouncement.actionType === 'category' && onSelectCategory) {
      onSelectCategory(currentAnnouncement.target as ProductCategorySlug);
    } else {
      onNavigateHome(currentAnnouncement.target);
    }
  };

  return (
    <>
      {/* 1. Solid Flat Dark Plum Promotional Strip (Above WhatsApp & Instagram) */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="bg-[#31254D] text-[#FAF8F5]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-8 flex items-center justify-center">
          <button
            type="button"
            onClick={handleAnnouncementClick}
            className="inline-flex items-center justify-center gap-2 text-[11.5px] sm:text-xs font-medium tracking-wide hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap truncate text-center"
          >
            <span key={announcementIdx} className="transition-opacity duration-500">
              {currentAnnouncement.text}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Slim Utility Bar (WhatsApp, Official Logo in Open Space & Instagram Preserved) */}
      <div className="bg-white border-b border-[#1C1917]/8 text-[11.5px] text-[#57534E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-10 grid grid-cols-[1fr_auto] md:grid-cols-3 items-center gap-3">
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 truncate">
            <a
              href={WHATSAPP_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#31254D] transition-colors whitespace-nowrap shrink-0 font-medium"
            >
              WhatsApp: {WHATSAPP_NUMBER_DISPLAY} ↗
            </a>
            <a
              href="https://www.instagram.com/yogamatturkiye/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#31254D] transition-colors whitespace-nowrap shrink-0"
            >
              Instagram: @yogamatturkiye ↗
            </a>
          </div>

          <div className="justify-self-end md:justify-self-center flex items-center justify-center">
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="inline-flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
              aria-label="Yoga Mat Türkiye Ana Sayfa"
            >
              <img
                src="/assets/aistudio/15280CC7-4A49-4D1A-8071-AA7563C128B6_04bd9cee.png"
                alt="Yoga Mat Türkiye Logosu"
                className="h-6 sm:h-[26px] w-auto object-contain shrink-0"
              />
            </button>
          </div>

          <span className="hidden md:block justify-self-end text-[11px] text-[#57534E] whitespace-nowrap shrink-0">
            Özel Üretim ve Stüdyo Tedarik Platformu
          </span>
        </div>
      </div>

      {/* 3. Sticky Boxless Minimal Header on White Ground (Solo Brand Lockup Restored) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#1C1917]/8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 sm:h-[68px] flex items-center justify-between gap-4">
          {/* Original Solo Wordmark + By Eda */}
          <button
            type="button"
            onClick={() => onNavigateHome()}
            className="inline-flex flex-col w-fit leading-none whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <span className="font-display text-lg sm:text-[22px] font-semibold tracking-tight text-[#1C1917] group-hover:text-[#31254D] transition-colors">
              YOGA MAT TÜRKİYE
            </span>
            <span className="self-end text-[9.5px] font-medium italic text-[#57534E] tracking-wide mt-0.5 pr-0.5">
              By Eda
            </span>
          </button>

          {/* Boxless Minimal Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-xs font-medium tracking-wide text-[#57534E]"
            aria-label="Ana Menü"
          >
            <a
              href="/#catalog-section"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome('catalog-section');
              }}
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#31254D]"
            >
              Ürünler
            </a>
            <button
              type="button"
              onClick={onFocusSearch}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#31254D] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Arama</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (user) setAccountModalOpen(true, 'favorilerim');
                else setAuthModalOpen(true, 'login');
              }}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#31254D] cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" />
              <span>
                Favoriler{favorites.length > 0 ? ` (${favorites.length})` : ''}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#31254D] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Sepet{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            </button>
          </nav>

          {/* Right Boxless Account & Compact Mobile Actions */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Compact icons on mobile/tablet where desktop nav is hidden */}
            <div className="flex lg:hidden items-center gap-2.5">
              <button
                type="button"
                onClick={onFocusSearch}
                className="p-1.5 text-[#1C1917] hover:text-[#31254D] transition-colors cursor-pointer"
                aria-label="Arama"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="relative p-1.5 text-[#1C1917] hover:text-[#31254D] transition-colors cursor-pointer"
                aria-label="Sepet"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="ml-0.5 text-[10px] font-mono tabular-nums font-semibold text-[#31254D]">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

            {user ? (
              <button
                type="button"
                onClick={() => setAccountModalOpen(true, 'profilim')}
                className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#1C1917] hover:text-[#31254D] border-b border-transparent hover:border-[#31254D] py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span>
                  {user.name} {user.surname}
                </span>
                <span aria-hidden="true">↗</span>
              </button>
            ) : (
              <div className="hidden sm:flex items-center gap-4 text-xs font-medium whitespace-nowrap shrink-0">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true, 'register')}
                  className="text-[#1C1917] hover:text-[#31254D] border-b border-transparent hover:border-[#31254D] py-1 transition-colors cursor-pointer"
                >
                  Hesap Oluştur <span aria-hidden="true">↗</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true, 'login')}
                  className="text-[#31254D] hover:text-[#1C1917] border-b border-transparent hover:border-[#1C1917] py-1 transition-colors cursor-pointer"
                >
                  Giriş Yap <span aria-hidden="true">↗</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-1.5 text-[#1C1917] cursor-pointer"
              aria-label="Menüyü Aç"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Minimal Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#1C1917]/8 bg-[#FAF8F5] px-4 py-4 space-y-3 text-sm">
            <a
              href="/#catalog-section"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigateHome('catalog-section');
              }}
              className="block py-1.5 font-medium text-[#1C1917]"
            >
              Ürünler ↗
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onFocusSearch();
              }}
              className="block w-full text-left py-1.5 font-medium text-[#1C1917] cursor-pointer"
            >
              Arama ↗
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (user) setAccountModalOpen(true, 'favorilerim');
                else setAuthModalOpen(true, 'login');
              }}
              className="block w-full text-left py-1.5 font-medium text-[#1C1917] cursor-pointer"
            >
              Favoriler{favorites.length > 0 ? ` (${favorites.length})` : ''} ↗
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCartDrawerOpen(true);
              }}
              className="block w-full text-left py-1.5 font-medium text-[#1C1917] cursor-pointer"
            >
              Sepet{cartCount > 0 ? ` (${cartCount})` : ''} ↗
            </button>
            <div className="pt-2 border-t border-[#1C1917]/8 flex items-center gap-5">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAccountModalOpen(true, 'profilim');
                  }}
                  className="py-1 font-medium text-[#31254D] cursor-pointer"
                >
                  Hesabım ({user.name}) ↗
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setAuthModalOpen(true, 'register');
                    }}
                    className="py-1 font-medium text-[#1C1917] cursor-pointer"
                  >
                    Hesap Oluştur ↗
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      setAuthModalOpen(true, 'login');
                    }}
                    className="py-1 font-medium text-[#31254D] cursor-pointer"
                  >
                    Giriş Yap ↗
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
