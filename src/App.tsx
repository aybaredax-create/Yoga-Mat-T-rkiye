import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  CATALOG_PRODUCTS,
  CATEGORIES,
  CatalogProduct,
  ECOSYSTEM_HUBS,
  MAT_GROUPS,
  MatEndShape,
  ProductCategorySlug,
  searchCatalogWithIntent,
} from './data/catalog';
import { JOURNAL_ARTICLES, JournalArticle } from './data/journal';
import {
  SEO_301_REDIRECTS,
  SOLUTION_HUBS,
  SolutionHubPage,
} from './data/seoStrategy';
import { AppProvider, useApp } from './context/AppContext';
import {
  applyCategorySeo,
  applyHomeSeo,
  applyJournalSeo,
  applyNotFoundSeo,
  applySolutionSeo,
  stripLocalePrefix,
} from './utils/seo';
import { initGoogleAnalytics } from './utils/analytics';
import {
  buildCorporateQuoteMessage,
  buildWhatsAppUrl,
  WHATSAPP_BASE_URL,
  WHATSAPP_NUMBER_DISPLAY,
} from './utils/whatsapp';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ChristmasHeroIntro } from './components/ChristmasHeroIntro';
import { CategoryCollectionView } from './components/CategoryCollectionView';
import { PackageBuilderSection } from './components/PackageBuilderSection';
import {
  CartDrawer,
  QuoteRequestModal,
  SourcingRequestModal,
} from './components/CartAndQuoteModals';
import { GeminiAssistantDrawer, PixelBlondeAvatar } from './components/GeminiAssistantDrawer';
import type { LegalDocType } from './components/LegalModal';

const ProductDetailView = lazy(() =>
  import('./components/ProductDetailView').then((m) => ({ default: m.ProductDetailView }))
);
const JournalView = lazy(() =>
  import('./components/JournalView').then((m) => ({ default: m.JournalView }))
);
const SolutionLandingView = lazy(() =>
  import('./components/SolutionLandingView').then((m) => ({
    default: m.SolutionLandingView,
  }))
);
const NotFoundView = lazy(() =>
  import('./components/NotFoundView').then((m) => ({ default: m.NotFoundView }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const AccountDashboardModal = lazy(() =>
  import('./components/AccountDashboardModal').then((m) => ({
    default: m.AccountDashboardModal,
  }))
);
const Quick3DModal = lazy(() =>
  import('./components/Quick3DModal').then((m) => ({ default: m.Quick3DModal }))
);
const LegalModal = lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal }))
);

const FAQS = [
  {
    q: 'Özel logolu yoga matı ve pilates ekipmanı sipariş süreci nasıl işler?',
    a: 'Katalogdan ihtiyacınız olan ürünleri veya Kendi Paketini Oluştur bölümünden setinizi seçerek özel logo seçeneğini işaretleyip teklif talebi gönderebilirsiniz.',
  },
  {
    q: 'Katalogda göremediğim bir yoga veya pilates ekipmanını tedarik edebilir misiniz?',
    a: 'Evet. Katalog Dışı Ürün Araştırması talep formunu kullanarak aradığınız ürünün adını, görselini veya bağlantısını paylaşabilirsiniz.',
  },
  {
    q: 'Ekipman Depom özelliği nasıl çalışır?',
    a: 'Hesabınız içindeki Ekipman Depom alanına stüdyo veya işletme envanterinizi kaydedebilir, adetleri güncelleyebilir ve yenileme hatırlatması oluşturabilirsiniz.',
  },
  {
    q: 'Otel, stüdyo ve kurumsal projeler için toplu tedarik mevcut mu?',
    a: 'Evet. Özel Logo, Özel Tasarım ve Toplu Tedarik hizmetlerimiz oteller, yoga ve pilates stüdyoları, spa merkezleri ve kurumsal projeler için sunulmaktadır.',
  },
];

const MAT_MATERIAL_FILTERS = [
  { key: 'all', label: 'Tüm Malzemeler' },
  { key: 'pu', label: 'PU + Doğal Kauçuk' },
  { key: 'kauçuk', label: 'Doğal Kauçuk' },
  { key: 'tpe', label: 'TPE' },
  { key: 'nbr', label: 'NBR' },
  { key: 'pvc', label: 'PVC' },
  { key: 'mantar', label: 'Mantar' },
  { key: 'süet', label: 'Süet' },
];

function MainStorefront() {
  const {
    toastMessage,
    setSourcingModalOpen,
    setQuoteModalOpen,
    setAiDrawerOpen,
  } = useApp();

  const seasonalProduct = useMemo(
    () => CATALOG_PRODUCTS.find((p) => p.isSeasonalHighlight) || CATALOG_PRODUCTS[0],
    []
  );

  const [heroMatColorHex, setHeroMatColorHex] = useState<string>(
    seasonalProduct?.colors[0]?.hex || '#4B2475'
  );
  const [activeProduct, setActiveProduct] = useState<{
    product: CatalogProduct;
    colorHex?: string;
    endShape?: MatEndShape;
  } | null>(null);
  const [activeJournal, setActiveJournal] = useState<{
    active: boolean;
    articleSlug?: string;
  }>({ active: false });
  const [activeSolution, setActiveSolution] = useState<SolutionHubPage | null>(null);
  const [notFoundPath, setNotFoundPath] = useState<string | null>(null);
  const [quick3D, setQuick3D] = useState<{
    product: CatalogProduct;
    colorHex: string;
    endShape?: MatEndShape;
  } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategorySlug | 'all'>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogViewMode, setCatalogViewMode] = useState<'grid' | 'single'>('grid');
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const getProductsForCategory = (slug: ProductCategorySlug): CatalogProduct[] => {
    const hub = ECOSYSTEM_HUBS.find((h) => h.slug === slug);
    if (hub) {
      return hub.productIds
        .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is CatalogProduct => Boolean(p));
    }
    const matGroup = MAT_GROUPS.find((g) => g.slug === slug);
    if (matGroup) {
      return matGroup.productIds
        .map((id) => CATALOG_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is CatalogProduct => Boolean(p));
    }
    return CATALOG_PRODUCTS.filter((p) => p.category === slug);
  };

  useEffect(() => {
    initGoogleAnalytics();

    const syncFromPath = () => {
      const { cleanPath } = stripLocalePrefix(window.location.pathname);
      let path = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : cleanPath;

      const matchedRedirect = SEO_301_REDIRECTS.find((r) => r.from === path);
      if (matchedRedirect) {
        window.history.replaceState({}, '', matchedRedirect.to);
        path = matchedRedirect.to;
      }

      const params = new URLSearchParams(window.location.search);
      const qParam = params.get('q');
      if (qParam) setSearchQuery(qParam);

      if (path.startsWith('/urunler/') || path.startsWith('/urun/')) {
        const slug = path.replace(/^\/urunler?\//, '');
        const found = CATALOG_PRODUCTS.find((p) => p.slug === slug);
        if (found) {
          if (path.startsWith('/urun/')) {
            window.history.replaceState({}, '', `/urunler/${found.slug}`);
          }
          setNotFoundPath(null);
          setActiveSolution(null);
          setActiveJournal({ active: false });
          setActiveProduct({ product: found });
          return;
        }
        setActiveProduct(null);
        setActiveSolution(null);
        setActiveJournal({ active: false });
        setNotFoundPath(window.location.pathname);
        applyNotFoundSeo(window.location.pathname);
        return;
      }

      const matchedSolution = SOLUTION_HUBS.find((s) => `/${s.slug}` === path);
      if (matchedSolution) {
        const featured = matchedSolution.featuredProductSlugs
          .map((s) => CATALOG_PRODUCTS.find((p) => p.slug === s))
          .filter((p): p is CatalogProduct => Boolean(p));
        setNotFoundPath(null);
        setActiveJournal({ active: false });
        setActiveProduct(null);
        setActiveSolution(matchedSolution);
        applySolutionSeo(matchedSolution, featured);
        return;
      }

      if (path.startsWith('/kategori/')) {
        const slug = path.replace('/kategori/', '') as ProductCategorySlug;
        const cat = CATEGORIES.find((c) => c.slug === slug);
        if (cat) {
          setNotFoundPath(null);
          setActiveSolution(null);
          setActiveJournal({ active: false });
          setActiveProduct(null);
          setSelectedCategory(cat.slug);
          applyCategorySeo(cat, getProductsForCategory(cat.slug));
          return;
        }
        setActiveProduct(null);
        setActiveSolution(null);
        setActiveJournal({ active: false });
        setNotFoundPath(window.location.pathname);
        applyNotFoundSeo(window.location.pathname);
        return;
      }

      if (path === '/rehber') {
        setNotFoundPath(null);
        setActiveSolution(null);
        setActiveProduct(null);
        setActiveJournal({ active: true });
        applyJournalSeo();
        return;
      }

      if (path.startsWith('/rehber/')) {
        const slug = path.replace('/rehber/', '');
        const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);
        if (article) {
          setNotFoundPath(null);
          setActiveSolution(null);
          setActiveProduct(null);
          setActiveJournal({ active: true, articleSlug: article.slug });
          applyJournalSeo(article);
          return;
        }
        setActiveProduct(null);
        setActiveSolution(null);
        setActiveJournal({ active: false });
        setNotFoundPath(window.location.pathname);
        applyNotFoundSeo(window.location.pathname);
        return;
      }

      if (path === '/' || path === '') {
        setNotFoundPath(null);
        setActiveSolution(null);
        setActiveJournal({ active: false });
        setActiveProduct(null);
        setSelectedCategory('all');
        applyHomeSeo(CATALOG_PRODUCTS, FAQS);
        return;
      }

      setActiveProduct(null);
      setActiveSolution(null);
      setActiveJournal({ active: false });
      setNotFoundPath(window.location.pathname);
      applyNotFoundSeo(window.location.pathname);
    };

    syncFromPath();
    window.addEventListener('popstate', syncFromPath);
    return () => window.removeEventListener('popstate', syncFromPath);
  }, []);

  const navigateToProduct = (
    product: CatalogProduct,
    colorHex?: string,
    endShape?: MatEndShape
  ) => {
    setNotFoundPath(null);
    setActiveSolution(null);
    setActiveJournal({ active: false });
    window.history.pushState({}, '', `/urunler/${product.slug}`);
    setActiveProduct({ product, colorHex, endShape });
  };

  const navigateToCategory = (slug: ProductCategorySlug | 'all') => {
    setNotFoundPath(null);
    setActiveSolution(null);
    setActiveJournal({ active: false });
    setActiveProduct(null);
    setSelectedCategory(slug);
    setSelectedMaterial('all');
    if (slug === 'all') {
      window.history.pushState({}, '', '/');
      applyHomeSeo(CATALOG_PRODUCTS, FAQS);
      setTimeout(() => {
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      const cat = CATEGORIES.find((c) => c.slug === slug);
      window.history.pushState({}, '', `/kategori/${slug}`);
      if (cat) {
        applyCategorySeo(cat, getProductsForCategory(slug));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateToJournal = (article?: JournalArticle) => {
    setNotFoundPath(null);
    setActiveSolution(null);
    setActiveProduct(null);
    const targetPath = article ? `/rehber/${article.slug}` : '/rehber';
    window.history.pushState({}, '', targetPath);
    setActiveJournal({ active: true, articleSlug: article?.slug });
    applyJournalSeo(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSolution = (slug: SolutionHubPage['slug']) => {
    const hub = SOLUTION_HUBS.find((s) => s.slug === slug);
    if (!hub) return;
    const featured = hub.featuredProductSlugs
      .map((s) => CATALOG_PRODUCTS.find((p) => p.slug === s))
      .filter((p): p is CatalogProduct => Boolean(p));
    setNotFoundPath(null);
    setActiveJournal({ active: false });
    setActiveProduct(null);
    window.history.pushState({}, '', `/${hub.slug}`);
    setActiveSolution(hub);
    applySolutionSeo(hub, featured);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = (anchor?: string) => {
    setNotFoundPath(null);
    setActiveSolution(null);
    setActiveJournal({ active: false });
    setActiveProduct(null);
    setSelectedCategory('all');
    window.history.pushState({}, '', '/');
    applyHomeSeo(CATALOG_PRODUCTS, FAQS);
    if (anchor) {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const focusSearch = () => {
    if (activeProduct || activeJournal.active || activeSolution || notFoundPath) {
      navigateHome('catalog-section');
      setTimeout(() => searchInputRef.current?.focus(), 250);
    } else {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => searchInputRef.current?.focus(), 200);
    }
  };

  const searchResult = useMemo(() => searchCatalogWithIntent(searchQuery), [searchQuery]);

  const activeEcosystemHub = useMemo(
    () => ECOSYSTEM_HUBS.find((h) => h.slug === selectedCategory) || null,
    [selectedCategory]
  );

  const activeCategoryInfo = useMemo(
    () =>
      selectedCategory === 'all'
        ? null
        : CATEGORIES.find((c) => c.slug === selectedCategory) || null,
    [selectedCategory]
  );

  const displayedProducts = useMemo(() => {
    let list = searchResult.matchedProducts;

    if (selectedCategory !== 'all') {
      const hub = ECOSYSTEM_HUBS.find((h) => h.slug === selectedCategory);
      const matGroup = MAT_GROUPS.find((g) => g.slug === selectedCategory);
      if (hub) {
        const orderMap = new Map<string, number>(hub.productIds.map((id, idx) => [id, idx]));
        list = list
          .filter((p) => orderMap.has(p.id))
          .sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
      } else if (matGroup) {
        const orderMap = new Map<string, number>(matGroup.productIds.map((id, idx) => [id, idx]));
        list = list
          .filter((p) => orderMap.has(p.id))
          .sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
      } else {
        list = list.filter((p) => p.category === selectedCategory);
      }
    }

    if (selectedMaterial !== 'all') {
      const term = selectedMaterial.toLowerCase();
      list = list.filter((p) => (p.material || '').toLowerCase().includes(term));
    }

    return list;
  }, [searchResult.matchedProducts, selectedCategory, selectedMaterial]);

  const [factoryImgSrc, setFactoryImgSrc] = useState('/assets/seo/yoga-mati-uretim-tesisi.webp');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1C1917]">
      {/* Steps 1–3: Announcement Strip, WhatsApp/IG Bar, Boxless Minimal Header */}
      <Header
        onNavigateHome={navigateHome}
        onSelectCategory={(slug) => navigateToCategory(slug)}
        onFocusSearch={focusSearch}
      />

      <main className="flex-1">
        {notFoundPath ? (
          <Suspense fallback={null}>
            <NotFoundView
              onNavigateHome={navigateHome}
              onOpenContact={() => setLegalDoc('contact')}
            />
          </Suspense>
        ) : activeSolution ? (
          <Suspense fallback={null}>
            <SolutionLandingView
              hub={activeSolution}
              onBackHome={() => navigateHome()}
              onGoPackageBuilder={() => navigateHome('package-builder')}
              onSelectCategory={(catSlug) => navigateToCategory(catSlug)}
              onSelectSolution={navigateToSolution}
              onSelectArticle={navigateToJournal}
              onSelectProduct={navigateToProduct}
              onOpenQuick3D={(p, c, s) => setQuick3D({ product: p, colorHex: c, endShape: s })}
            />
          </Suspense>
        ) : activeJournal.active ? (
          <Suspense fallback={null}>
            <JournalView
              articleSlug={activeJournal.articleSlug}
              onBackHome={() => navigateHome()}
              onSelectArticle={navigateToJournal}
              onSelectJournalIndex={() => navigateToJournal()}
              onSelectProduct={navigateToProduct}
              onSelectCategory={(catSlug) => navigateToCategory(catSlug)}
              onSelectSolution={navigateToSolution}
            />
          </Suspense>
        ) : activeProduct ? (
          <Suspense fallback={null}>
            <ProductDetailView
              product={activeProduct.product}
              initialColorHex={activeProduct.colorHex}
              initialEndShape={activeProduct.endShape}
              onBack={() => navigateHome('catalog-section')}
              onSelectCategory={(catSlug) => navigateToCategory(catSlug)}
              onSelectProduct={navigateToProduct}
              onOpenQuick3D={(p, c, s) => setQuick3D({ product: p, colorHex: c, endShape: s })}
            />
          </Suspense>
        ) : activeEcosystemHub ? (
          <CategoryCollectionView
            hub={activeEcosystemHub}
            onBackHome={() => navigateHome()}
            onSelectCategory={(slug) => navigateToCategory(slug)}
            onSelectProduct={navigateToProduct}
            onOpenQuick3D={(p, c, s) => setQuick3D({ product: p, colorHex: c, endShape: s })}
          />
        ) : (
          <>
            {activeCategoryInfo ? (
              <section
                id="category-header-band"
                className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-8 border-b border-[#1C1917]/10 space-y-4"
              >
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#57534E]"
                >
                  <div className="flex items-center gap-2">
                    <a
                      href="/"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateHome();
                      }}
                      className="hover:text-[#1C1917]"
                    >
                      Ana Sayfa
                    </a>
                    <span aria-hidden="true">/</span>
                    <span className="text-[#1C1917] font-medium">{activeCategoryInfo.name}</span>
                  </div>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateHome();
                    }}
                    className="font-medium text-[#31254D] hover:underline"
                  >
                    ← Tüm Koleksiyona Dön
                  </a>
                </nav>
                <div className="max-w-3xl space-y-2">
                  <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-[1.08]">
                    {activeCategoryInfo.name}
                  </h1>
                  <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                    {activeCategoryInfo.description}
                  </p>
                </div>
              </section>
            ) : (
              <>
                {/* Hero Section — Editorial Headline, Subtext & Christmas Hero Unrolling Animation */}
                <section
                  id="hero-showcase"
                  className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 sm:pt-10 sm:pb-16"
                >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
                  <h1 className="font-display text-3xl sm:text-5xl lg:text-[48px] font-semibold text-[#1C1917] leading-[1.08]">
                    Yoga ve Pilates Stüdyoları İçin Profesyonel Ekipman ve Toplu Tedarik
                  </h1>

                  <p className="text-sm sm:text-base text-[#57534E] leading-relaxed max-w-md">
                    Yoga ve Pilates stüdyoları, bireysel kullanıcılar, oteller ve wellness merkezleri için profesyonel ekipmanlar, özel stüdyo paketleri ve toplu tedarik çözümleri.
                  </p>

                  {/* Boxless Typography CTA Links */}
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-1">
                    <a
                      href="/#ecosystem-categories"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById('ecosystem-categories')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-sm font-semibold text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 transition-colors cursor-pointer"
                    >
                      Ürünleri Keşfet ↗
                    </a>
                    <a
                      href="/#package-builder"
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById('package-builder')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="text-sm font-semibold text-[#1C1917] hover:text-[#31254D] border-b border-[#1C1917]/30 hover:border-[#31254D] pb-0.5 transition-colors cursor-pointer"
                    >
                      Kendi Paketini Oluştur ↗
                    </a>
                  </div>
                </div>

                {/* 4-Mat Ribbon-Tied Christmas Tartan Collection & Interactive Unroll Showcase */}
                <div className="lg:col-span-7">
                  <ChristmasHeroIntro
                    selectedColorHex={heroMatColorHex}
                    onSelectColor={setHeroMatColorHex}
                    onInspectProduct={(colorHexOverride) => {
                      if (seasonalProduct) {
                        navigateToProduct(
                          seasonalProduct,
                          colorHexOverride || heroMatColorHex,
                          'oval'
                        );
                      }
                    }}
                  />
                </div>
              </div>
            </section>

            {/* Steps 5–7: Three Equal 16:9 Editorial Category Sections Stacked Vertically */}
            <section
              id="ecosystem-categories"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-20 space-y-16 sm:space-y-20"
            >
              {ECOSYSTEM_HUBS.map((hub) => (
                <article key={hub.slug} className="group">
                  <a
                    href={`/kategori/${hub.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToCategory(hub.slug);
                    }}
                    className="block w-full aspect-video bg-[#FAF9F7] overflow-hidden cursor-pointer"
                    aria-label={hub.title}
                  >
                    <img
                      src={hub.image}
                      alt={hub.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                    />
                  </a>

                  <div className="pt-5 sm:pt-6 pb-6 border-b border-[#1C1917]/12 flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-10">
                    <div className="space-y-2 max-w-2xl">
                      <h2 className="font-display text-2xl sm:text-4xl font-semibold tracking-wide text-[#1C1917]">
                        <a
                          href={`/kategori/${hub.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateToCategory(hub.slug);
                          }}
                          className="hover:text-[#31254D] transition-colors"
                        >
                          {hub.title}
                        </a>
                      </h2>
                      <p className="font-display italic text-base sm:text-lg text-[#31254D]">
                        {hub.headline}
                      </p>
                      <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                        {hub.shortDesc}
                      </p>
                    </div>

                    <a
                      href={hub.slug ? `/kategori/${hub.slug}` : '/'}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToCategory(hub.slug);
                      }}
                      className="inline-block text-xs sm:text-sm font-semibold text-[#1C1917] hover:text-[#31254D] border-b border-[#1C1917]/35 hover:border-[#31254D] pb-0.5 transition-colors whitespace-nowrap shrink-0 self-start lg:self-end"
                    >
                      {hub.editorialCta}
                    </a>
                  </div>
                </article>
              ))}
            </section>
              </>
            )}

            {/* Boxless Product Catalog */}
            <section id="catalog-section" className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-16 pt-8">
              {/* Heading + Minimal Search & Grid Switcher */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                  {selectedCategory === 'all'
                    ? 'Ürün Koleksiyonu'
                    : `${CATEGORIES.find((c) => c.slug === selectedCategory)?.name} Koleksiyonu`}
                </h2>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-5 w-full lg:w-auto">
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Ürün veya malzeme ara..."
                    className="w-full lg:w-[300px] py-2 text-sm bg-transparent border-b border-[#1C1917]/20 focus:outline-none focus:border-[#31254D]"
                    aria-label="Katalogda ürün veya çözüm ara"
                  />

                  <div className="flex items-center gap-4 text-xs font-medium shrink-0">
                    <button
                      type="button"
                      onClick={() => setCatalogViewMode('grid')}
                      className={`py-1 border-b transition-colors cursor-pointer ${
                        catalogViewMode === 'grid'
                          ? 'border-[#31254D] text-[#31254D] font-semibold'
                          : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      6’lı Görünüm
                    </button>
                    <button
                      type="button"
                      onClick={() => setCatalogViewMode('single')}
                      className={`py-1 border-b transition-colors cursor-pointer ${
                        catalogViewMode === 'single'
                          ? 'border-[#31254D] text-[#31254D] font-semibold'
                          : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      Geniş Görünüm
                    </button>
                  </div>
                </div>
              </div>

              {/* Boxless Inline Filter Links (Mat Groups + Equipment + Material Filters) */}
              <div className="space-y-2.5 mb-8 pb-4 border-b border-[#1C1917]/8">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => navigateToCategory('all')}
                    className={`py-1 border-b transition-colors cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'border-[#31254D] text-[#31254D] font-semibold'
                        : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Tümü ({CATALOG_PRODUCTS.length})
                  </button>
                  {MAT_GROUPS.map((g) => (
                    <button
                      key={g.slug}
                      type="button"
                      onClick={() => navigateToCategory(g.slug)}
                      className={`py-1 border-b transition-colors cursor-pointer ${
                        selectedCategory === g.slug
                          ? 'border-[#31254D] text-[#31254D] font-semibold'
                          : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                  {CATEGORIES.filter((c) =>
                    ['direnc-bantlari', 'agirlik-ve-denge', 'masaj-ve-recovery', 'tasima-ve-aksesuar'].includes(
                      c.slug
                    )
                  ).map((c) => (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => navigateToCategory(c.slug)}
                      className={`py-1 border-b transition-colors cursor-pointer ${
                        selectedCategory === c.slug
                          ? 'border-[#31254D] text-[#31254D] font-semibold'
                          : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>

                {/* Material Filters inside Catalog View */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                  {MAT_MATERIAL_FILTERS.map((mat) => (
                    <button
                      key={mat.key}
                      type="button"
                      onClick={() => setSelectedMaterial(mat.key)}
                      className={`py-0.5 border-b transition-colors cursor-pointer ${
                        selectedMaterial === mat.key
                          ? 'border-[#1C1917] text-[#1C1917] font-semibold'
                          : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {mat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Intent Suggestion (Boxless) */}
              {searchResult.intentSuggestion && (
                <div className="mb-8 pb-4 border-b border-[#31254D]/20 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">
                      {searchResult.intentSuggestion.title}
                    </p>
                    <p className="text-xs text-[#57534E] mt-0.5">
                      {searchResult.intentSuggestion.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (searchResult.intentSuggestion?.targetSection === 'sourcing-request') {
                        setSourcingModalOpen(true);
                      } else {
                        document
                          .getElementById(searchResult.intentSuggestion!.targetSection)
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="text-xs font-semibold text-[#31254D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {searchResult.intentSuggestion.actionLabel} ↗
                  </button>
                </div>
              )}

              {/* Product Grid */}
              {displayedProducts.length === 0 ? (
                <div className="py-12 text-center space-y-3 border-y border-[#1C1917]/10">
                  <p className="font-display text-2xl font-semibold text-[#1C1917]">
                    Aradığınızı bulamadınız mı?
                  </p>
                  <p className="text-sm text-[#57534E]">
                    Katalogda yoksa ürün özelliklerini paylaşın, sizin için araştıralım.
                  </p>
                  <div className="flex justify-center gap-6 pt-2 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setSourcingModalOpen(true)}
                      className="text-[#31254D] hover:underline cursor-pointer"
                    >
                      Ürün Araştırma Talebi Oluştur ↗
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                        setSelectedMaterial('all');
                      }}
                      className="text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                    >
                      Filtreleri Temizle
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={
                    catalogViewMode === 'grid'
                      ? 'grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10 sm:gap-x-8 sm:gap-y-12'
                      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12'
                  }
                >
                  {displayedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact={catalogViewMode === 'grid'}
                      onSelectProduct={navigateToProduct}
                      onOpenQuick3D={(p, c, s) => setQuick3D({ product: p, colorHex: c, endShape: s })}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Step 8: Kendi Paketini Oluştur */}
            <PackageBuilderSection />

            {/* Step 9: SİZİN İÇİN ÜRETİYORUZ (Restored Factory Visual) */}
            <section
              id="for-you-factory"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 border-t border-[#1C1917]/10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 bg-[#FAF9F7] overflow-hidden">
                  <img
                    src={factoryImgSrc}
                    onError={() =>
                      setFactoryImgSrc('/src/assets/images/factory_production_facility_1796236912982.jpg')
                    }
                    alt="Özel üretim ve toplu tedarik çözümleri"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-[300px] sm:h-[420px] object-cover"
                  />
                </div>
                <div className="lg:col-span-5 space-y-5">
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                    SİZİN İÇİN ÜRETİYORUZ
                  </h2>
                  <p className="text-base font-medium text-[#1C1917]">
                    Özel üretim. Özel logo. Güçlü tedarik ağı.
                  </p>
                  <p className="text-xs sm:text-sm text-[#57534E]">
                    Özel Logo ve Tasarım · Markaya Özel Üretim · Toplu Tedarik ve Ürün Çözümleri
                  </p>
                  <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-2 text-xs sm:text-sm font-semibold">
                    <button
                      type="button"
                      onClick={() => setQuoteModalOpen(true)}
                      className="text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 transition-colors cursor-pointer"
                    >
                      ÜRETİM VE TEDARİK TALEBİ OLUŞTUR ↗
                    </button>
                    <a
                      href={buildWhatsAppUrl(buildCorporateQuoteMessage())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#166534] hover:underline"
                    >
                      WhatsApp ile İletişime Geç ↗
                    </a>
                  </div>
                </div>
              </div>
            </section>

            {/* Step 11: KATALOG DIŞI ÜRÜN ARAŞTIRMASI */}
            <section
              id="sourcing-request"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 py-14 border-t border-[#1C1917]/10"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                    KATALOG DIŞI ÜRÜN ARAŞTIRMASI
                  </h2>
                  <p className="text-sm text-[#57534E]">
                    Aradığınız ürünü sizin için araştıralım.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSourcingModalOpen(true)}
                  className="text-xs sm:text-sm font-semibold text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
                >
                  Ürün Araştırma Talebi Oluştur ↗
                </button>
              </div>
            </section>

            {/* Step 12: PLIXIE ÜRÜN DANIŞMANI + Resmi Katalog + FAQ */}
            <section
              id="official-catalog"
              className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 border-t border-[#1C1917]/10 space-y-12"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <button
                  type="button"
                  onClick={() => setAiDrawerOpen(true)}
                  className="flex items-center justify-between gap-4 py-4 border-b border-[#1C1917]/12 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-7 rounded-full bg-[#ECEAF3] flex items-center justify-center shrink-0 overflow-hidden">
                      <PixelBlondeAvatar className="w-6 h-6" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-[#1C1917] group-hover:text-[#31254D] truncate">
                      PLIXIE ÜRÜN DANIŞMANI
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#31254D] whitespace-nowrap shrink-0 group-hover:underline">
                    Danışmana Sor ↗
                  </span>
                </button>

                <a
                  href="/assets/aistudio/YOGA_MAT_TURKIYE_Katalogu__1dd81577.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 py-4 border-b border-[#1C1917]/12 group"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[#1C1917] group-hover:text-[#31254D]">
                    Yoga Mat Türkiye Resmi PDF Ürün Kataloğu
                  </span>
                  <span className="text-xs font-semibold text-[#31254D] whitespace-nowrap shrink-0 group-hover:underline">
                    Kataloğu Aç ↗
                  </span>
                </a>
              </div>

              <div className="max-w-3xl">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#31254D]">
                    Sık Sorulan Sorular
                  </p>
                  <a
                    href="/rehber"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToJournal();
                    }}
                    className="text-xs font-semibold text-[#31254D] hover:underline"
                  >
                    Ekipman Rehberi ↗
                  </a>
                </div>
                <div className="divide-y divide-[#1C1917]/10 border-y border-[#1C1917]/10">
                  {FAQS.map((faq) => (
                    <details key={faq.q} className="group py-4">
                      <summary className="flex items-center justify-between gap-4 text-sm font-semibold text-[#1C1917] cursor-pointer list-none">
                        <span>{faq.q}</span>
                        <span className="text-[#31254D] font-mono text-base">+</span>
                      </summary>
                      <p className="mt-2.5 text-sm text-[#57534E] leading-relaxed">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Step 13: Minimal Footer */}
      <footer className="bg-[#1C1917] text-[#FAF8F5] pt-12 pb-8 relative">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10">
            <div className="space-y-2.5">
              <div className="inline-flex flex-col w-fit leading-none">
                <p className="font-display text-2xl font-semibold">YOGA MAT TÜRKİYE</p>
                <p className="self-end text-xs italic text-white/75 mt-0.5 pr-0.5">By Eda</p>
              </div>
              <p className="text-xs text-white/70 leading-relaxed">
                Yoga ve Pilates stüdyoları, oteller ve kurumsal projeler için özel üretim ve ekipman tedariki.
              </p>
            </div>

            <nav aria-label="Kategori Linkleri" className="space-y-2 text-xs">
              <p className="font-semibold text-white mb-2">Kategoriler</p>
              {ECOSYSTEM_HUBS.map((h) => (
                <a
                  key={h.slug}
                  href={`/kategori/${h.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToCategory(h.slug);
                  }}
                  className="block text-white/70 hover:text-white cursor-pointer"
                >
                  {h.title}
                </a>
              ))}
              <a
                href="/rehber"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToJournal();
                }}
                className="block text-white/85 hover:text-white pt-1 font-medium"
              >
                Rehber ve Journal
              </a>
            </nav>

            <nav aria-label="Kurumsal Çözümler" className="space-y-2 text-xs">
              <p className="font-semibold text-white mb-2">Kurumsal &amp; Toplu Tedarik</p>
              {SOLUTION_HUBS.map((sol) => (
                <a
                  key={sol.slug}
                  href={`/${sol.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToSolution(sol.slug);
                  }}
                  className="block text-white/70 hover:text-white cursor-pointer"
                >
                  {sol.title}
                </a>
              ))}
            </nav>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-white mb-2">Yasal ve Kurumsal</p>
              {(
                [
                  ['kvkk', 'KVKK Aydınlatma Metni'],
                  ['privacy', 'Gizlilik Politikası'],
                  ['cookies', 'Çerez Politikası'],
                  ['terms', 'Kullanım Koşulları'],
                  ['distance-sales', 'Mesafeli Satış Bilgilendirmesi'],
                  ['returns', 'İptal ve İade Koşulları'],
                ] as [Exclude<LegalDocType, null>, string][]
              ).map(([docKey, label]) => (
                <button
                  key={docKey}
                  type="button"
                  onClick={() => setLegalDoc(docKey)}
                  className="block text-white/70 hover:text-white cursor-pointer"
                >
                  {label}
                </button>
              ))}
            </div>

            <div id="iletisim" className="space-y-2 text-xs">
              <p className="font-semibold text-white mb-2">İletişim</p>
              <a
                href={WHATSAPP_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/75 hover:text-white"
              >
                WhatsApp: {WHATSAPP_NUMBER_DISPLAY}
              </a>
              <a
                href="https://www.instagram.com/yogamatturkiye/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/75 hover:text-white"
              >
                Instagram: @yogamatturkiye
              </a>
              <button
                type="button"
                onClick={() => setLegalDoc('contact')}
                className="block text-white/75 hover:text-white cursor-pointer"
              >
                İletişim Bilgileri
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-white/60">
            <p>© {new Date().getFullYear()} Yoga Mat Türkiye By Eda. Tüm hakları saklıdır.</p>
            <div className="flex items-center gap-3">
              <p>Özel Üretim, Özel Logo ve Kurumsal Tedarik Çözümleri</p>
              {/* Subtle Yoga Snowman Easter Egg */}
              <svg
                viewBox="0 0 48 48"
                className="w-9 h-9 opacity-80 hover:opacity-100 transition-opacity shrink-0"
                role="img"
                aria-label="Kış stüdyosunda yoga yapan küçük kardan adam"
              >
                <title>Yoga Mat Türkiye kış seçkisi</title>
                <ellipse cx="24" cy="43" rx="19" ry="3.2" fill="#31254D" />
                <ellipse cx="24" cy="42.5" rx="17" ry="2.2" fill="#524475" opacity="0.65" />
                <ellipse cx="24" cy="34" rx="8.5" ry="7" fill="#FAF8F5" />
                <ellipse cx="15" cy="39" rx="3.4" ry="2" fill="#E8E1D9" />
                <ellipse cx="33" cy="39" rx="3.4" ry="2" fill="#E8E1D9" />
                <path d="M16 32 Q10 27 12 22" stroke="#8C6D4F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                <path d="M32 32 Q38 27 36 22" stroke="#8C6D4F" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                <circle cx="24" cy="21" r="6" fill="#FAF8F5" />
                <rect x="18.5" y="25.8" width="11" height="2.6" rx="1.2" fill="#6B2438" />
                <path d="M27 28 L30 33" stroke="#6B2438" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="22" cy="19.5" r="0.85" fill="#1C1917" />
                <circle cx="26" cy="19.5" r="0.85" fill="#1C1917" />
                <polygon points="24,20.8 27.5,21.8 24,22.5" fill="#D97736" />
                <path d="M22.2 23.2 Q24 24.4 25.8 23.2" stroke="#1C1917" strokeWidth="0.9" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </footer>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-[#1C1917] text-white text-xs font-medium shadow-lg"
        >
          {toastMessage}
        </div>
      )}

      {/* Modals & Drawers */}
      <Suspense fallback={null}>
        <AuthModal />
        <AccountDashboardModal onSelectProduct={(p) => navigateToProduct(p)} />
        <Quick3DModal
          product={quick3D?.product || null}
          initialColorHex={quick3D?.colorHex || '#31254D'}
          initialEndShape={quick3D?.endShape || 'rect'}
          onClose={() => setQuick3D(null)}
          onOpenDetail={navigateToProduct}
        />
        {legalDoc && <LegalModal docType={legalDoc} onClose={() => setLegalDoc(null)} />}
      </Suspense>
      <CartDrawer />
      <QuoteRequestModal />
      <SourcingRequestModal />
      <GeminiAssistantDrawer onSelectProduct={(p) => navigateToProduct(p)} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainStorefront />
    </AppProvider>
  );
}
