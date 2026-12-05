import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, MessageCircle } from 'lucide-react';
import { CATALOG_PRODUCTS, CATEGORIES, CatalogProduct, ProductCategorySlug } from '../data/catalog';
import { JOURNAL_ARTICLES, JournalArticle } from '../data/journal';
import { SOLUTION_HUBS, SolutionHubPage } from '../data/seoStrategy';
import {
  buildCorporateQuoteMessage,
  buildWhatsAppUrl,
  WHATSAPP_NUMBER_DISPLAY,
} from '../utils/whatsapp';

interface JournalViewProps {
  articleSlug?: string;
  onBackHome: () => void;
  onSelectArticle: (article: JournalArticle) => void;
  onSelectJournalIndex: () => void;
  onSelectProduct: (product: CatalogProduct) => void;
  onSelectCategory?: (slug: ProductCategorySlug) => void;
  onSelectSolution?: (slug: SolutionHubPage['slug']) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  articleSlug,
  onBackHome,
  onSelectArticle,
  onSelectJournalIndex,
  onSelectProduct,
  onSelectCategory,
  onSelectSolution,
}) => {
  const activeArticle = articleSlug
    ? JOURNAL_ARTICLES.find((a) => a.slug === articleSlug)
    : undefined;

  if (activeArticle) {
    const relatedProducts = CATALOG_PRODUCTS.filter((p) =>
      activeArticle.relatedProductSlugs.includes(p.slug)
    );
    const relatedCategories = (activeArticle.relatedCategorySlugs || [])
      .map((slug) => CATEGORIES.find((c) => c.slug === slug))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
    const relatedSolutions = (activeArticle.relatedSolutionSlugs || [])
      .map((slug) => SOLUTION_HUBS.find((s) => s.slug === slug))
      .filter((s): s is SolutionHubPage => Boolean(s));

    return (
      <section className="max-w-[960px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#1C1917]/8 text-xs text-[#57534E]"
        >
          <div className="flex items-center gap-2">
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
            <a
              href="/rehber"
              onClick={(e) => {
                e.preventDefault();
                onSelectJournalIndex();
              }}
              className="hover:text-[#1C1917]"
            >
              Rehber &amp; Journal
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#1C1917] font-medium line-clamp-1">{activeArticle.title}</span>
          </div>
          <a
            href="/rehber"
            onClick={(e) => {
              e.preventDefault();
              onSelectJournalIndex();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#31254D] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Tüm Rehberler
          </a>
        </nav>

        <article className="bg-white border-b border-[#1C1917]/10 pb-8 space-y-8">
          <header className="space-y-3 border-b border-[#1C1917]/8 pb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#31254D]">
              {activeArticle.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight">
              {activeArticle.title}
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              {activeArticle.summary}
            </p>
          </header>

          <div className="space-y-6">
            {activeArticle.sections.map((sec) => (
              <section key={sec.heading} className="space-y-2.5">
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {activeArticle.tableHeaders && activeArticle.tableRows && (
            <div className="pt-2 space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                Karşılaştırma &amp; Teknik Özet
              </h2>
              <div className="overflow-x-auto border-y border-[#1C1917]/12">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#1C1917]/12 text-[#31254D] font-semibold">
                      {activeArticle.tableHeaders.map((h) => (
                        <th key={h} className="py-3 pr-4">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1917]/8 text-[#57534E]">
                    {activeArticle.tableRows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`py-2.5 pr-4 ${cIdx === 0 ? 'font-medium text-[#1C1917]' : ''}`}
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

          {activeArticle.faqs && activeArticle.faqs.length > 0 && (
            <div className="pt-2 space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                Sık Sorulan Sorular
              </h2>
              <div className="divide-y divide-[#1C1917]/10 border-y border-[#1C1917]/10">
                {activeArticle.faqs.map((faq) => (
                  <div key={faq.q} className="py-3.5 space-y-1">
                    <h3 className="text-sm font-semibold text-[#1C1917]">{faq.q}</h3>
                    <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(relatedCategories.length > 0 || relatedSolutions.length > 0) && (
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
              {relatedCategories.map((cat) => (
                <a
                  key={cat.slug}
                  href={`/kategori/${cat.slug}`}
                  onClick={(e) => {
                    if (onSelectCategory) {
                      e.preventDefault();
                      onSelectCategory(cat.slug);
                    }
                  }}
                  className="font-semibold text-[#31254D] hover:underline"
                >
                  {cat.name} ↗
                </a>
              ))}
              {relatedSolutions.map((sol) => (
                <a
                  key={sol.slug}
                  href={`/${sol.slug}`}
                  onClick={(e) => {
                    if (onSelectSolution) {
                      e.preventDefault();
                      onSelectSolution(sol.slug);
                    }
                  }}
                  className="font-semibold text-[#881837] hover:underline"
                >
                  {sol.title} ↗
                </a>
              ))}
            </div>
          )}

          {relatedProducts.length > 0 && (
            <div className="pt-6 border-t border-[#1C1917]/8 space-y-3">
              <h2 className="font-display text-xl font-semibold text-[#1C1917]">
                İlgili Katalog Ürünleri
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedProducts.map((prod) => (
                  <a
                    key={prod.id}
                    href={prod.canonicalUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectProduct(prod);
                    }}
                    className="py-3 px-4 border-b border-[#1C1917]/12 hover:border-[#31254D] bg-[#FAF9F7] flex items-center justify-between gap-3 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#1C1917]">{prod.name}</p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {prod.thickness || prod.material || prod.categoryLabel}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#31254D] shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1917]/8">
            <a
              href={buildWhatsAppUrl(buildCorporateQuoteMessage(activeArticle.title))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#166534] hover:underline"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp ile Danış ({WHATSAPP_NUMBER_DISPLAY}) ↗
            </a>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onBackHome();
              }}
              className="text-xs font-medium text-[#31254D] hover:underline"
            >
              Ana Sayfaya Dön →
            </a>
          </div>
        </article>
      </section>
    );
  }

  return (
    <section className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#1C1917]/8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#31254D]">
            Ekipman Rehberi &amp; Journal
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            Yoga, Pilates ve Wellness Rehberleri
          </h1>
          <p className="text-sm text-[#57534E] mt-2 max-w-2xl leading-relaxed">
            Stüdyolar, oteller ve bireysel pratikler için malzeme seçimi, kalınlık farkları ve kurumsal tedarik süreçleri hakkında teknik bilgiler.
          </p>
        </div>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {JOURNAL_ARTICLES.map((article) => (
          <article
            key={article.slug}
            className="pb-6 border-b border-[#1C1917]/10 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#31254D]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{article.category}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1C1917] leading-snug">
                <a
                  href={`/rehber/${article.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArticle(article);
                  }}
                  className="hover:text-[#31254D] transition-colors"
                >
                  {article.title}
                </a>
              </h2>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                {article.summary}
              </p>
            </div>
            <a
              href={`/rehber/${article.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onSelectArticle(article);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#31254D] hover:underline w-fit"
            >
              <span>Rehberi İncele</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
};
