import {
  CATALOG_PRODUCTS,
  CATEGORIES,
  CatalogProduct,
  ECOSYSTEM_HUBS,
  MAT_GROUPS,
  ProductCategorySlug,
} from '../data/catalog.ts';
import { JOURNAL_ARTICLES, JournalArticle } from '../data/journal.ts';
import { SEO_301_REDIRECTS, SOLUTION_HUBS, SolutionHubPage } from '../data/seoStrategy.ts';
import {
  buildCategoryJsonLdSlots,
  buildHomeJsonLdSlots,
  buildJournalJsonLdSlots,
  buildProductJsonLdSlots,
  buildSolutionJsonLdSlots,
  DEFAULT_OG_IMAGE_PATH,
  getProductShareImageUrl,
  JsonLdSlotId,
  resolveCanonicalUrl,
  stripLocalePrefix,
} from '../utils/seo.ts';

const HOME_FAQS = [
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

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getCategoryProducts(slug: ProductCategorySlug): CatalogProduct[] {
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
}

export function checkRedirectPath(rawPath: string): string | null {
  const { cleanPath } = stripLocalePrefix(rawPath || '/');
  const normalized = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : cleanPath;

  const matchedRule = SEO_301_REDIRECTS.find((r) => r.from === normalized);
  if (matchedRule) {
    return matchedRule.to;
  }
  if (normalized.startsWith('/urun/')) {
    const slug = normalized.replace('/urun/', '');
    if (CATALOG_PRODUCTS.some((p) => p.slug === slug)) {
      return `/urunler/${slug}`;
    }
  }
  return null;
}

export function getPrerenderRoutes(): string[] {
  return [
    '/',
    '/rehber',
    ...SOLUTION_HUBS.map((s) => `/${s.slug}`),
    ...CATEGORIES.map((c) => `/kategori/${c.slug}`),
    ...JOURNAL_ARTICLES.map((a) => `/rehber/${a.slug}`),
    ...CATALOG_PRODUCTS.map((p) => `/urunler/${p.slug}`),
  ];
}

function buildHeadTagReplacements(params: {
  title: string;
  description: string;
  robots: string;
  canonical: string;
  ogType: string;
  ogImage: string;
  jsonLdSlots: Partial<Record<JsonLdSlotId, object>>;
}) {
  const { title, description, robots, canonical, ogType, ogImage, jsonLdSlots } = params;
  const gscToken = (process.env.VITE_GSC_VERIFICATION || '').trim();
  const bingToken = (process.env.VITE_BING_VERIFICATION || '').trim();

  const verificationTags = [
    gscToken
      ? `<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`
      : '',
    bingToken ? `<meta name="msvalidate.01" content="${escapeHtml(bingToken)}" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  const jsonLdTags = Object.entries(jsonLdSlots)
    .filter(([, obj]) => Boolean(obj))
    .map(
      ([id, obj]) =>
        `<script type="application/ld+json" id="${escapeHtml(id)}">${JSON.stringify(obj).replace(
          /</g,
          '\\u003c'
        )}</script>`
    )
    .join('\n    ');

  return {
    title,
    description,
    robots,
    canonical,
    ogType,
    ogImage,
    extraHead: [verificationTags, jsonLdTags].filter(Boolean).join('\n    '),
  };
}

function renderHomeRootHtml(): string {
  const hubLinks = ECOSYSTEM_HUBS.map(
    (h) =>
      `<article><h2><a href="/kategori/${escapeHtml(h.slug)}">${escapeHtml(
        h.title
      )}</a></h2><p>${escapeHtml(h.shortDesc)}</p></article>`
  ).join('');

  const solutionLinks = SOLUTION_HUBS.map(
    (s) => `<li><a href="/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a></li>`
  ).join('');

  const categoryLinks = CATEGORIES.map(
    (c) => `<li><a href="/kategori/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a></li>`
  ).join('');

  const productLinks = CATALOG_PRODUCTS.map(
    (p) =>
      `<li><a href="${escapeHtml(p.canonicalUrl)}">${escapeHtml(p.name)}</a> — ${escapeHtml(
        p.description
      )}</li>`
  ).join('');

  const guideLinks = JOURNAL_ARTICLES.map(
    (a) => `<li><a href="/rehber/${escapeHtml(a.slug)}">${escapeHtml(a.title)}</a></li>`
  ).join('');

  const faqHtml = HOME_FAQS.map(
    (f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`
  ).join('');

  return `<main class="max-w-[1280px] mx-auto px-6 py-10 space-y-10">
  <section>
    <h1>Yoga ve Pilates Stüdyoları İçin Profesyonel Ekipman ve Toplu Tedarik</h1>
    <p>Yoga ve Pilates stüdyoları, bireysel kullanıcılar, oteller ve wellness merkezleri için profesyonel ekipmanlar, özel stüdyo paketleri ve toplu tedarik çözümleri.</p>
  </section>
  <section>${hubLinks}</section>
  <section><h2>Kurumsal &amp; Toplu Tedarik Çözümleri</h2><ul>${solutionLinks}</ul></section>
  <section><h2>Kategoriler</h2><ul>${categoryLinks}</ul></section>
  <section><h2>Ürün Koleksiyonu (${CATALOG_PRODUCTS.length})</h2><ul>${productLinks}</ul></section>
  <section><h2>Ekipman Rehberi</h2><ul>${guideLinks}</ul></section>
  <section><h2>Sık Sorulan Sorular</h2>${faqHtml}</section>
</main>`;
}

function renderCategoryRootHtml(
  cat: (typeof CATEGORIES)[number],
  products: CatalogProduct[]
): string {
  const listHtml = products
    .map(
      (p) =>
        `<li><a href="${escapeHtml(p.canonicalUrl)}">${escapeHtml(p.name)}</a>${
          p.material ? ` (${escapeHtml(p.material)})` : ''
        }${p.thickness ? ` · ${escapeHtml(p.thickness)}` : ''} — ${escapeHtml(
          p.description
        )}</li>`
    )
    .join('');

  return `<main class="max-w-[1280px] mx-auto px-6 py-10 space-y-6">
  <nav aria-label="Breadcrumb"><a href="/">Ana Sayfa</a> / <span>${escapeHtml(cat.name)}</span></nav>
  <h1>${escapeHtml(cat.name)}</h1>
  <p>${escapeHtml(cat.description)}</p>
  <h2>Koleksiyon Ürünleri (${products.length})</h2>
  <ul>${listHtml}</ul>
</main>`;
}

function renderProductRootHtml(product: CatalogProduct): string {
  const specs = [
    product.material ? `<li>Malzeme: ${escapeHtml(product.material)}</li>` : '',
    product.thickness ? `<li>Kalınlık: ${escapeHtml(product.thickness)}</li>` : '',
    product.dimensions ? `<li>Ölçü / Kapasite: ${escapeHtml(product.dimensions)}</li>` : '',
    product.colors.length
      ? `<li>Renkler: ${escapeHtml(product.colors.map((c) => c.name).join(', '))}</li>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  const features = product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('');

  return `<main class="max-w-[1280px] mx-auto px-6 py-10 space-y-6">
  <nav aria-label="Breadcrumb"><a href="/">Ana Sayfa</a> / <a href="/kategori/${escapeHtml(
    product.category
  )}">${escapeHtml(product.categoryLabel)}</a> / <span>${escapeHtml(product.name)}</span></nav>
  <h1>${escapeHtml(product.name)}</h1>
  <p>${escapeHtml(product.description)}</p>
  ${specs ? `<h2>Teknik Özellikler</h2><ul>${specs}</ul>` : ''}
  ${features ? `<h2>Öne Çıkan Detaylar</h2><ul>${features}</ul>` : ''}
</main>`;
}

function renderSolutionRootHtml(hub: SolutionHubPage, products: CatalogProduct[]): string {
  const intro = hub.introParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('');
  const tableHtml =
    hub.comparisonHeaders && hub.comparisonRows
      ? `<table><thead><tr>${hub.comparisonHeaders
          .map((h) => `<th>${escapeHtml(h)}</th>`)
          .join('')}</tr></thead><tbody>${hub.comparisonRows
          .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      : '';
  const prodList = products
    .map(
      (p) =>
        `<li><a href="${escapeHtml(p.canonicalUrl)}">${escapeHtml(p.name)}</a> — ${escapeHtml(
          p.description
        )}</li>`
    )
    .join('');
  const faqs = hub.faqs
    .map((f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`)
    .join('');

  return `<main class="max-w-[1280px] mx-auto px-6 py-10 space-y-6">
  <nav aria-label="Breadcrumb"><a href="/">Ana Sayfa</a> / <span>${escapeHtml(hub.title)}</span></nav>
  <h1>${escapeHtml(hub.h1)}</h1>
  <p>${escapeHtml(hub.subtitle)}</p>
  ${intro}
  ${tableHtml}
  ${prodList ? `<h2>Öne Çıkan Ekipmanlar</h2><ul>${prodList}</ul>` : ''}
  ${faqs ? `<h2>Sık Sorulan Sorular</h2>${faqs}` : ''}
</main>`;
}

function renderJournalRootHtml(article?: JournalArticle): string {
  if (!article) {
    const items = JOURNAL_ARTICLES.map(
      (a) =>
        `<article><h2><a href="/rehber/${escapeHtml(a.slug)}">${escapeHtml(
          a.title
        )}</a></h2><p>${escapeHtml(a.summary)}</p></article>`
    ).join('');
    return `<main class="max-w-[1100px] mx-auto px-6 py-10 space-y-6">
  <nav aria-label="Breadcrumb"><a href="/">Ana Sayfa</a> / <span>Rehber &amp; Journal</span></nav>
  <h1>Yoga, Pilates ve Wellness Rehberleri</h1>
  ${items}
</main>`;
  }

  const sections = article.sections
    .map(
      (s) =>
        `<section><h2>${escapeHtml(s.heading)}</h2>${s.paragraphs
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('')}</section>`
    )
    .join('');

  const faqs = article.faqs?.length
    ? `<section><h2>Sık Sorulan Sorular</h2>${article.faqs
        .map((f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`)
        .join('')}</section>`
    : '';

  return `<main class="max-w-[960px] mx-auto px-6 py-10 space-y-6">
  <nav aria-label="Breadcrumb"><a href="/">Ana Sayfa</a> / <a href="/rehber">Rehber &amp; Journal</a> / <span>${escapeHtml(
    article.title
  )}</span></nav>
  <article>
    <h1>${escapeHtml(article.title)}</h1>
    <p>${escapeHtml(article.summary)}</p>
    ${sections}
    ${faqs}
  </article>
</main>`;
}

function injectIntoTemplate(
  templateHtml: string,
  meta: ReturnType<typeof buildHeadTagReplacements>,
  rootHtml: string
): string {
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"[^>]*>/i,
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImage)}" />`
  );

  if (meta.extraHead) {
    html = html.replace('</head>', `    ${meta.extraHead}\n  </head>`);
  }

  html = html.replace('<div id="root"></div>', `<div id="root">${rootHtml}</div>`);
  return html;
}

export function renderSeoHtmlForPath(
  templateHtml: string,
  reqPath: string
): { status: number; html: string; redirectTo?: string } {
  const redirectTo = checkRedirectPath(reqPath);
  if (redirectTo) {
    return { status: 301, html: '', redirectTo };
  }

  const { cleanPath } = stripLocalePrefix(reqPath || '/');
  const path = cleanPath.length > 1 ? cleanPath.replace(/\/+$/, '') : cleanPath;

  if (path === '/' || path === '') {
    const meta = buildHeadTagReplacements({
      title: 'Yoga Mat Türkiye | Yoga, Pilates ve Wellness Ekipmanları',
      description:
        'Kişiselleştirilebilir yoga matları, pilates ekipmanları, özel logo ve özel üretim çözümleri ile stüdyo, otel ve kurumsal tedarik.',
      robots: 'index, follow',
      canonical: resolveCanonicalUrl('/'),
      ogType: 'website',
      ogImage: resolveCanonicalUrl(DEFAULT_OG_IMAGE_PATH),
      jsonLdSlots: buildHomeJsonLdSlots(CATALOG_PRODUCTS, HOME_FAQS),
    });
    return {
      status: 200,
      html: injectIntoTemplate(templateHtml, meta, renderHomeRootHtml()),
    };
  }

  const matchedSolution = SOLUTION_HUBS.find((s) => `/${s.slug}` === path);
  if (matchedSolution) {
    const featured = matchedSolution.featuredProductSlugs
      .map((s) => CATALOG_PRODUCTS.find((p) => p.slug === s))
      .filter((p): p is CatalogProduct => Boolean(p));
    const meta = buildHeadTagReplacements({
      title: matchedSolution.seoTitle,
      description: matchedSolution.metaDescription,
      robots: 'index, follow',
      canonical: resolveCanonicalUrl(`/${matchedSolution.slug}`),
      ogType: 'website',
      ogImage: resolveCanonicalUrl(matchedSolution.heroImage || DEFAULT_OG_IMAGE_PATH),
      jsonLdSlots: buildSolutionJsonLdSlots(matchedSolution, featured),
    });
    return {
      status: 200,
      html: injectIntoTemplate(templateHtml, meta, renderSolutionRootHtml(matchedSolution, featured)),
    };
  }

  if (path.startsWith('/kategori/')) {
    const slug = path.replace('/kategori/', '') as ProductCategorySlug;
    const cat = CATEGORIES.find((c) => c.slug === slug);
    if (cat) {
      const catProducts = getCategoryProducts(cat.slug);
      const ogImage =
        catProducts.length > 0
          ? getProductShareImageUrl(catProducts[0])
          : resolveCanonicalUrl(DEFAULT_OG_IMAGE_PATH);
      const meta = buildHeadTagReplacements({
        title: cat.seoTitle,
        description: cat.metaDescription,
        robots: 'index, follow',
        canonical: resolveCanonicalUrl(`/kategori/${cat.slug}`),
        ogType: 'website',
        ogImage,
        jsonLdSlots: buildCategoryJsonLdSlots(cat, catProducts),
      });
      return {
        status: 200,
        html: injectIntoTemplate(templateHtml, meta, renderCategoryRootHtml(cat, catProducts)),
      };
    }
  }

  if (path.startsWith('/urunler/')) {
    const slug = path.replace('/urunler/', '');
    const product = CATALOG_PRODUCTS.find((p) => p.slug === slug);
    if (product) {
      const meta = buildHeadTagReplacements({
        title: product.seoTitle,
        description: product.metaDescription,
        robots: 'index, follow',
        canonical: resolveCanonicalUrl(product.canonicalUrl),
        ogType: 'product',
        ogImage: getProductShareImageUrl(product),
        jsonLdSlots: buildProductJsonLdSlots(product, []),
      });
      return {
        status: 200,
        html: injectIntoTemplate(templateHtml, meta, renderProductRootHtml(product)),
      };
    }
  }

  if (path === '/rehber') {
    const meta = buildHeadTagReplacements({
      title: 'Ekipman Rehberi ve Journal | Yoga Mat Türkiye',
      description:
        'Yoga matı seçimi, malzeme karşılaştırmaları, pilates ekipmanları ve kurumsal stüdyo planlama rehberleri.',
      robots: 'index, follow',
      canonical: resolveCanonicalUrl('/rehber'),
      ogType: 'website',
      ogImage: resolveCanonicalUrl(DEFAULT_OG_IMAGE_PATH),
      jsonLdSlots: buildJournalJsonLdSlots(),
    });
    return {
      status: 200,
      html: injectIntoTemplate(templateHtml, meta, renderJournalRootHtml()),
    };
  }

  if (path.startsWith('/rehber/')) {
    const slug = path.replace('/rehber/', '');
    const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);
    if (article) {
      const meta = buildHeadTagReplacements({
        title: article.seoTitle,
        description: article.metaDescription,
        robots: 'index, follow',
        canonical: resolveCanonicalUrl(`/rehber/${article.slug}`),
        ogType: 'article',
        ogImage: resolveCanonicalUrl(DEFAULT_OG_IMAGE_PATH),
        jsonLdSlots: buildJournalJsonLdSlots(article),
      });
      return {
        status: 200,
        html: injectIntoTemplate(templateHtml, meta, renderJournalRootHtml(article)),
      };
    }
  }

  const notFoundMeta = buildHeadTagReplacements({
    title: 'Sayfa Bulunamadı (404) | Yoga Mat Türkiye',
    description:
      'Aradığınız sayfa bulunamadı. Yoga Mat Türkiye ürün kataloğu ve iletişim kanallarına dönebilirsiniz.',
    robots: 'noindex, nofollow',
    canonical: resolveCanonicalUrl(path || '/404'),
    ogType: 'website',
    ogImage: resolveCanonicalUrl(DEFAULT_OG_IMAGE_PATH),
    jsonLdSlots: {},
  });
  return {
    status: 404,
    html: injectIntoTemplate(
      templateHtml,
      notFoundMeta,
      `<main class="max-w-[900px] mx-auto px-6 py-16"><h1>Sayfa Bulunamadı (404)</h1><p>Aradığınız içerik taşınmış veya kaldırılmış olabilir. <a href="/">Ana sayfaya dönün</a>.</p></main>`
    ),
  };
}
