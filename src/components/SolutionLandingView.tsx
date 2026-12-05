import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CATEGORIES,
  CatalogProduct,
  MatEndShape,
  ProductCategorySlug,
} from '../data/catalog';
import { JOURNAL_ARTICLES, JournalArticle } from '../data/journal';
import { SOLUTION_HUBS, SolutionHubPage } from '../data/seoStrategy';
import { useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';
import {
  buildCorporateQuoteMessage,
  buildWhatsAppUrl,
  WHATSAPP_NUMBER_DISPLAY,
} from '../utils/whatsapp';

interface SolutionLandingViewProps {
  hub: SolutionHubPage;
  onBackHome: () => void;
  onGoPackageBuilder: () => void;
  onSelectCategory: (slug: ProductCategorySlug) => void;
  onSelectSolution: (slug: SolutionHubPage['slug']) => void;
  onSelectArticle: (article: JournalArticle) => void;
  onSelectProduct: (
    product: CatalogProduct,
    colorHex?: string,
    endShape?: MatEndShape
  ) => void;
  onOpenQuick3D?: (product: CatalogProduct, colorHex: string, endShape?: MatEndShape) => void;
}

export const SolutionLandingView: React.FC<SolutionLandingViewProps> = ({
  hub,
  onBackHome,
  onGoPackageBuilder,
  onSelectCategory,
  onSelectSolution,
  onSelectArticle,
  onSelectProduct,
  onOpenQuick3D,
}) => {
  const { setQuoteModalOpen, setSourcingModalOpen } = useApp();

  const featuredProducts = useMemo(() => {
    const map = new Map(CATALOG_PRODUCTS.map((p) => [p.slug, p]));
    return hub.featuredProductSlugs
      .map((s) => map.get(s))
      .filter((p): p is CatalogProduct => Boolean(p));
  }, [hub.featuredProductSlugs]);

  const relatedCategories = useMemo(
    () =>
      hub.relatedCategorySlugs
        .map((slug) => CATEGORIES.find((c) => c.slug === slug))
        .filter((c): c is NonNullable<typeof c> => Boolean(c)),
    [hub.relatedCategorySlugs]
  );

  const relatedArticles = useMemo(
    () =>
      JOURNAL_ARTICLES.filter((a) => a.relatedSolutionSlugs?.includes(hub.slug)).slice(0, 4),
    [hub.slug]
  );

  const handlePrimaryAction = () => {
    if (hub.actionMode === 'package') {
      onGoPackageBuilder();
    } else if (hub.actionMode === 'sourcing') {
      setSourcingModalOpen(true);
    } else {
      setQuoteModalOpen(true);
    }
  };

  const primaryActionLabel =
    hub.actionMode === 'package'
      ? 'Kendi Paketini Oluştur ↗'
      : hub.actionMode === 'sourcing'
      ? 'Ürün Araştırma Talebi Oluştur ↗'
      : 'Kurumsal Teklif & Özel Üretim Talebi ↗';

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-20 space-y-14">
      {/* Breadcrumb & Cross-Solution Links */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1C1917]/10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#57534E]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
            className="hover:text-[#1C1917]"
          >
            Ana Sayfa
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-[#1C1917] font-medium">{hub.title}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          {SOLUTION_HUBS.map((s) => (
            <a
              key={s.slug}
              href={`/${s.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectSolution(s.slug);
              }}
              className={`py-0.5 border-b transition-colors ${
                s.slug === hub.slug
                  ? 'border-[#31254D] text-[#31254D] font-semibold'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {s.title}
            </a>
          ))}
        </div>
      </div>

      {/* Editorial Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#881837]">
            Kurumsal &amp; Stüdyo Çözümleri
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1C1917] leading-[1.08]">
            {hub.h1}
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">{hub.subtitle}</p>
          <div className="space-y-3 pt-1">
            {hub.introParagraphs.map((para, idx) => (
              <p key={idx} className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-3 text-xs sm:text-sm font-semibold">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 transition-colors cursor-pointer"
            >
              {primaryActionLabel}
            </button>

            <a
              href={buildWhatsAppUrl(buildCorporateQuoteMessage(hub.title))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#166534] hover:underline"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp ({WHATSAPP_NUMBER_DISPLAY}) ↗
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-video bg-[#FAF9F7] overflow-hidden">
          <img
            src={hub.heroImage}
            alt={hub.title}
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {/* Technical / Solution Comparison Table */}
      {hub.comparisonHeaders && hub.comparisonRows && (
        <div className="pt-2 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
            Seçenek ve Teknik Karşılaştırma
          </h2>
          <div className="overflow-x-auto border-y border-[#1C1917]/12">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#1C1917]/12 text-[#31254D] font-semibold">
                  {hub.comparisonHeaders.map((header) => (
                    <th key={header} className="py-3 pr-5">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1C1917]/8 text-[#57534E]">
                {hub.comparisonRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-3 pr-5 ${cIdx === 0 ? 'font-medium text-[#1C1917]' : ''}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Featured Catalog Products for this Solution */}
      {featuredProducts.length > 0 && (
        <div className="space-y-6 pt-2">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C1917]">
                Öne Çıkan Ekipmanlar
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] mt-1">
                Tekli alım veya toplu stüdyo paketi için ürünleri detaylandırıp sepetinize ya da teklif talebinize ekleyebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="text-xs font-semibold text-[#31254D] hover:underline cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10 sm:gap-x-8 sm:gap-y-12">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                compact
                onSelectProduct={onSelectProduct}
                onOpenQuick3D={onOpenQuick3D}
              />
            ))}
          </div>
        </div>
      )}

      {/* Related Categories & Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-8 border-t border-[#1C1917]/10">
        {relatedCategories.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              İlgili Ürün Kategorileri
            </h2>
            <div className="divide-y divide-[#1C1917]/8 border-y border-[#1C1917]/8">
              {relatedCategories.map((cat) => (
                <a
                  key={cat.slug}
                  href={`/kategori/${cat.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCategory(cat.slug);
                  }}
                  className="py-3 flex items-center justify-between gap-4 hover:text-[#31254D] transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">{cat.name}</p>
                    <p className="text-xs text-[#57534E] line-clamp-1">{cat.description}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#31254D] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}

        {relatedArticles.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
              Teknik Rehberler
            </h2>
            <div className="divide-y divide-[#1C1917]/8 border-y border-[#1C1917]/8">
              {relatedArticles.map((article) => (
                <a
                  key={article.slug}
                  href={`/rehber/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArticle(article);
                  }}
                  className="py-3 flex items-center justify-between gap-4 hover:text-[#31254D] transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1C1917]">{article.title}</p>
                    <p className="text-xs text-[#57534E] line-clamp-1">{article.summary}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#31254D] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Visible FAQ matching FAQPage JSON-LD */}
      {hub.faqs.length > 0 && (
        <div className="max-w-3xl space-y-4 pt-4">
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            Sık Sorulan Sorular
          </h2>
          <div className="divide-y divide-[#1C1917]/10 border-y border-[#1C1917]/10">
            {hub.faqs.map((faq) => (
              <details key={faq.q} className="py-4" open>
                <summary className="text-sm font-semibold text-[#1C1917] cursor-pointer list-none">
                  {faq.q}
                </summary>
                <p className="mt-2 text-xs sm:text-sm text-[#57534E] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-[#1C1917]/10">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackHome();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#31254D] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Ana Sayfaya Dön
        </a>
      </div>
    </section>
  );
};
