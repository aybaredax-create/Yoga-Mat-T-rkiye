import { ProductCategorySlug } from './catalog';

export type SearchIntentType = 'Bilgi' | 'Ticari Araştırma' | 'Satın Alma' | 'B2B Teklif';

export interface KeywordStrategyEntry {
  keyword: string;
  cluster: string;
  intent: SearchIntentType;
  commercialValue: 'Yüksek' | 'Orta-Yüksek' | 'Orta';
  targetUrl: string;
  researchNote: string;
}

export interface SolutionHubPage {
  slug:
    | 'toptan-yoga-mati'
    | 'toplu-pilates-ekipmanlari'
    | 'ozel-logolu-yoga-mati'
    | 'ozel-uretim'
    | 'studyo-paketleri'
    | 'urun-tedarik-talebi';
  title: string;
  h1: string;
  subtitle: string;
  seoTitle: string;
  metaDescription: string;
  heroImage: string;
  introParagraphs: string[];
  comparisonHeaders?: string[];
  comparisonRows?: string[][];
  relatedCategorySlugs: ProductCategorySlug[];
  featuredProductSlugs: string[];
  faqs: { q: string; a: string }[];
  actionMode: 'quote' | 'package' | 'sourcing';
}

export interface RedirectRule {
  from: string;
  to: string;
  reason: string;
}

/**
 * Clean 301 canonical redirects for legacy URLs & short commercial aliases
 * without altering existing working /kategori/ and /urunler/ canonicals.
 */
export const SEO_301_REDIRECTS: RedirectRule[] = [
  { from: '/kategori/otel-spa', to: '/kategori/otel-wellness-kurumsal', reason: 'Birleştirilmiş otel & kurumsal wellness kategorisi' },
  { from: '/kategori/wellness-kurumsal', to: '/kategori/otel-wellness-kurumsal', reason: 'Birleştirilmiş otel & kurumsal wellness kategorisi' },
  { from: '/yoga-matlari', to: '/kategori/yoga-matlari', reason: 'Kısa kategori yönlendirmesi' },
  { from: '/pilates-matlari', to: '/kategori/pilates-mati', reason: 'Kısa pilates matı kategori yönlendirmesi' },
  { from: '/pilates-ekipmanlari', to: '/kategori/pilates-matlari-ve-ekipmanlari', reason: 'Kısa pilates ekipmanları kategori yönlendirmesi' },
  { from: '/yoga-aksesuarlari', to: '/kategori/tasima-ve-aksesuar', reason: 'Yoga taşıma ve aksesuar kategorisi' },
  { from: '/fitness-ekipmanlari', to: '/kategori/agirlik-ve-denge', reason: 'Ağırlık ve denge ekipmanları kategorisi' },
  { from: '/yoga-studyo-ekipmanlari', to: '/kategori/yoga-studyolari', reason: 'Yoga stüdyoları merkezi' },
  { from: '/pilates-studyo-ekipmanlari', to: '/kategori/pilates-studyolari', reason: 'Pilates stüdyoları merkezi' },
  { from: '/otel-wellness-ekipmanlari', to: '/kategori/otel-wellness-kurumsal', reason: 'Otel, spa ve kurumsal wellness merkezi' },
];

export const SOLUTION_HUBS: SolutionHubPage[] = [
  {
    slug: 'toptan-yoga-mati',
    title: 'Toptan Yoga Matı Tedariki',
    h1: 'Toptan Yoga Matı & Stüdyo Toplu Tedarik',
    subtitle:
      'Yoga stüdyoları, spor salonları, oteller ve kurumsal projeler için PU + doğal kauçuk, %100 doğal kauçuk, mantar, TPE, PVC ve NBR serilerinde doğrudan toplu mat tedariki.',
    seoTitle: 'Toptan Yoga Matı & Toplu Mat Tedariki | Yoga Mat Türkiye',
    metaDescription:
      'Stüdyolar, oteller ve spor salonları için PU kauçuk, TPE, PVC, NBR ve doğal mantar toptan yoga matı çözümleri. Toplu teklif alın.',
    heroImage: '/assets/seo/pu-kaucuk-profesyonel-kaymaz-yoga-mat.webp',
    introParagraphs: [
      'Yoga Mat Türkiye; hem tekli alımlar hem de stüdyo, spor salonu, okul, belediye ve kurumsal projeler için toptan yoga matı tedarik eder. Koleksiyonumuzda 1–2 mm seyahat matlarından 4–6 mm profesyonel PU + doğal kauçuk stüdyo matlarına ve 8–15 mm ekstra kalın NBR serilere kadar farklı yoğunluklar yer alır.',
      'Toplu alımlarda stüdyo konseptinize göre renk bütünlüğü, oval veya dikdörtgen uç kesimi ve lazer/UV/gofre logo uygulaması planlanabilir. İhtiyacınız olan ürün ve adetleri paket oluşturucudan seçerek hızlı teklif alabilirsiniz.',
    ],
    comparisonHeaders: ['Seri', 'Malzeme', 'Kalınlık', 'Önerilen Kullanım'],
    comparisonRows: [
      ['Profesyonel Kaymaz', 'PU + Doğal Kauçuk', '4–6 mm', 'Yoğun Vinyasa, Ashtanga ve stüdyo dersleri'],
      ['Doğal Kauçuk / Cork', 'Doğal Kauçuk / Mantar', '4–5 mm', 'Yüksek zemin tutuşu ve hot yoga'],
      ['TPE / Katlanabilir', 'Çift Katman TPE', '4–6 mm', 'Hafif taşıma, etkinlik ve kamplar'],
      ['Stüdyo PVC / NBR', 'Kapalı Hücre PVC / NBR', '4–15 mm', 'Grup dersleri, restoratif ve eklem desteği'],
    ],
    relatedCategorySlugs: ['yoga-matlari', 'yoga-studyolari', 'yoga-mati'],
    featuredProductSlugs: [
      'profesyonel-kaymaz-yoga-mat',
      'pu-kaucuk-yoga-mat',
      'dogal-kaucuk-yoga-mat',
      'cork-yoga-mat',
      'tpe-yoga-mat',
      'ozel-logolu-yoga-mat',
    ],
    faqs: [
      {
        q: 'Toptan yoga matı siparişlerinde hangi malzemeler tercih edilebilir?',
        a: 'PU + Doğal Kauçuk, %100 Doğal Kauçuk, Doğal Mantar (Cork), Süet + Kauçuk, TPE, PVC ve 8–15 mm NBR seçenekleri stüdyo ihtiyacına göre tedarik edilmektedir.',
      },
      {
        q: 'Toplu yoga matı siparişlerinde oval veya dikdörtgen uç seçilebilir mi?',
        a: 'Evet. Katalogdaki uygun mat serilerinde klasik dikdörtgen kesimin yanı sıra oval uçlu kesim seçeneği de sunulmaktadır.',
      },
      {
        q: 'Toptan matlarda tek renk yerine karma renk seçimi yapılabilir mi?',
        a: 'Evet. Paket oluşturucu veya kurumsal teklif formu üzerinden farklı renk ve modellerden karma adetlerle teklif talep edebilirsiniz.',
      },
    ],
    actionMode: 'quote',
  },
  {
    slug: 'toplu-pilates-ekipmanlari',
    title: 'Toplu Pilates Ekipmanları',
    h1: 'Toplu Pilates Ekipmanları & Stüdyo Tedarik Çözümleri',
    subtitle:
      'Mat pilates ve reformer stüdyoları için 10–20 mm stüdyo tipi pilates matları, Pilates Ring, Mini Ball, Anti-Burst Gym Ball, direnç bantları ve kaymaz çorap tedariki.',
    seoTitle: 'Toplu Pilates Ekipmanları & Stüdyo Tedarik | Yoga Mat Türkiye',
    metaDescription:
      'Pilates stüdyoları için 15-20 mm stüdyo tipi pilates matı, pilates ring, mini top, kumaş kalça bandı ve gym ball toplu tedariki.',
    heroImage: '/assets/seo/kurumsal-yoga-pilates-ekipman-seckisi.webp',
    introParagraphs: [
      'Pilates stüdyolarında ekipmanların aynı renk dilinde, kolay temizlenebilir ve yoğun grup derslerine dayanıklı olması gerekir. Stüdyo tipi 15–20 mm pilates matlarından 20/25 cm mini toplara, 55/65/75 cm Anti-Burst gym ball modellerinden dokuma kumaş kalça bantlarına kadar tüm temel ürünleri tek noktadan planlayabilirsiniz.',
      'Reformer ve mat derslerini desteklemek için 1 kg ve 2 kg soft dambıllar, silikon bilek/ayak ağırlıkları, Pilates çemberi (Ring), kayan disk (Slider Disc) ve silikon tabanlı pilates çoraplarını karma paket hâlinde bir araya getirebilirsiniz.',
    ],
    comparisonHeaders: ['Ekipman Grubu', 'Ölçü / Teknik Detay', 'Kullanım Alanı'],
    comparisonRows: [
      ['Stüdyo Tipi Pilates Matı', '15–20 mm, ≈ 185–200 × 61–70 cm', 'Grup mat dersleri ve omurga desteği'],
      ['Pilates Ring & Toplar', '38 cm Çember · 20/25/55/65/75 cm', 'İç bacak, core ve stabilite'],
      ['Direnç Bantları', 'Flat, Mini Loop, Fabric Glute, 5’li Set', 'Mobilite, glute ve reformer desteği'],
      ['Ağırlık & Çorap', '1–2 kg Dambıl · Bilek Ağırlığı · S/M/L Çorap', 'Tonlama ve stüdyo hijyeni'],
    ],
    relatedCategorySlugs: ['pilates-studyolari', 'pilates-matlari-ve-ekipmanlari', 'direnc-bantlari', 'agirlik-ve-denge'],
    featuredProductSlugs: [
      'studyo-tipi-pilates-mati',
      'pilates-mati',
      'pilates-ring',
      'mini-pilates-ball-25-cm',
      'gym-ball-65-cm',
      'kumas-kalca-bandi',
      'pilates-socks',
      'wrist-weight',
    ],
    faqs: [
      {
        q: 'Pilates matı ile yoga matı arasındaki temel fark nedir?',
        a: 'Pilates matları omurga yuvarlanma ve eklem konforu için genellikle 10–20 mm kalınlığında yüksek yoğunluklu sünger yapıda üretilirken, yoga matları denge duruşları için 4–6 mm yüksek tutuşlu yüzeylere sahiptir.',
      },
      {
        q: 'Pilates stüdyosu açılışı için örnek ekipman listesi oluşturulabilir mi?',
        a: 'Evet. Pilates Stüdyoları koleksiyon sayfasından veya Kendi Paketini Oluştur alanından başlangıç paketini inceleyip adetleri kendi salon kapasitenize göre düzenleyebilirsiniz.',
      },
    ],
    actionMode: 'package',
  },
  {
    slug: 'ozel-logolu-yoga-mati',
    title: 'Özel Logolu Yoga Matı',
    h1: 'Özel Logolu Yoga Matı & Kurumsal Markalama',
    subtitle:
      'Stüdyo, otel, wellness markası ve kurumsal etkinlikler için lazer kazıma, UV baskı ve gofre kabartma logo uygulamalı mat üretimi.',
    seoTitle: 'Özel Logolu Yoga Matı Üretimi | Yoga Mat Türkiye',
    metaDescription:
      'Lazer kazıma, UV baskı veya kabartma logo seçenekleriyle markanıza özel logolu yoga matı, çanta, band ve pilates ekipmanları.',
    heroImage: '/assets/seo/ozel-logolu-yoga-mat-kurumsal.webp',
    introParagraphs: [
      'Özel logolu yoga matları yalnızca bir spor ekipmanı değil, stüdyonuzun ve otelinizin misafir deneyimini güçlendiren kalıcı bir marka temasıdır. PU + kauçuk ve mantar yüzeylerde ince detaylı lazer kazıma (laser engraving) veya gofre kabartma, süet ve dokuma ürünlerde ise yüksek çözünürlüklü baskı veya etiket teknikleri uygulanabilir.',
      'Yalnızca matlarda değil; dokuma kumaş kalça bantları, yoga blokları, taşıma çantaları, silikon tabanlı pilates çorapları ve mat havlularında da marka bütünlüğü sağlayabilirsiniz. Teklif formuna doğrudan PNG, SVG veya PDF formatında logonuzu yükleyebilirsiniz.',
    ],
    comparisonHeaders: ['Uygulama Tekniği', 'Uyumlu Yüzeyler', 'Görünüm Karakteri'],
    comparisonRows: [
      ['Lazer Kazıma', 'PU + Doğal Kauçuk, Mantar, Mantar Blok', 'Mat içine işlenmiş silinmez, zarif ton-sür-ton iz'],
      ['Tam Yüzey Baskı', 'Mikrofiber Süet, Mat Havlusu', 'Sınırsız renk, illüstrasyon veya marka deseni'],
      ['Gofre / Baskı / Nakış', 'TPE, NBR, Kanvas Çanta, Çorap, Kumaş Bant', 'Dokulu veya net kontrastlı kurumsal logo'],
    ],
    relatedCategorySlugs: ['otel-wellness-kurumsal', 'yoga-matlari', 'tasima-ve-aksesuar'],
    featuredProductSlugs: [
      'ozel-logolu-yoga-mat',
      'baskili-ozel-tasarim-yoga-mat',
      'yilbasina-ozel-ekoseli-yoga-mat',
      'yoga-mat-bag',
      'mat-havlusu',
      'pilates-socks',
    ],
    faqs: [
      {
        q: 'Logo dosyası olarak hangi formatları paylaşmalıyım?',
        a: 'Teklif formumuz üzerinden PNG, JPG, SVG veya PDF formatındaki marka logonuzu doğrudan yükleyebilirsiniz.',
      },
      {
        q: 'Mat dışında hangi ürünlere özel logo uygulanabiliyor?',
        a: 'Mat havlusu, yoga mat çantası, kumaş kalça bandı (Fabric Glute Band), yoga blokları, pilates çorapları ve pamuk yoga kemeri gibi birçok ekipmana markalama yapılabilir.',
      },
    ],
    actionMode: 'quote',
  },
  {
    slug: 'ozel-uretim',
    title: 'Özel Üretim & Markaya Özel Tasarım',
    h1: 'Markanıza Özel Üretim, Renk ve Desen Çözümleri',
    subtitle:
      'Kendi ekipman markasını kuran girişimler, otel zincirleri ve stüdyolar için özel renk, özel kesim, hizalama çizgisi ve ambalaj çözümleri.',
    seoTitle: 'Markaya Özel Yoga & Pilates Üretimi | Yoga Mat Türkiye',
    metaDescription:
      'Özel renk paleti, özel desen, oval/dikdörtgen kesim ve lazer hizalama çizgileriyle markanıza özel yoga matı ve wellness ekipmanı üretimi.',
    heroImage: '/assets/seo/yoga-mati-uretim-tesisi.webp',
    introParagraphs: [
      'Hazır katalog renklerinin ötesinde; kurumsal kimliğinize uygun renk tonları, stüdyonuza özel poz hizalama (alignment) çizgileri, sezonluk desenler ve dikdörtgen ya da oval uç alternatifleriyle ürünlerinizi özgünleştirebilirsiniz.',
      'Üretim ve tedarik talebinizde hedef malzeme grubunu, kalınlık tercihini ve yaklaşık adet bilgisini paylaşmanız yeterlidir; teknik uygunluk ve üretim planlaması ekibimiz tarafından projelendirilir.',
    ],
    relatedCategorySlugs: ['otel-wellness-kurumsal', 'yoga-studyolari', 'pilates-studyolari'],
    featuredProductSlugs: [
      'yilbasina-ozel-ekoseli-yoga-mat',
      'dogal-tasli-yoga-mati',
      'baskili-ozel-tasarim-yoga-mat',
      'ozel-logolu-yoga-mat',
      'kumas-kalca-bandi',
      'yoga-bloklari',
    ],
    faqs: [
      {
        q: 'Özel üretimde hangi özelleştirmeler yapılabilir?',
        a: 'Malzeme seçimi, kalınlık ve ölçü tercihi, oval veya dikdörtgen uç kesimi, özel renk/desen tasarımı ve marka logosu uygulaması talep edilebilir.',
      },
      {
        q: 'Özel üretim öncesi numune talep edebilir miyim?',
        a: 'Evet. Hesabınız üzerinden ürün sayfalarındaki Numune Talebi adımını kullanabilir veya kurumsal teklif formundan numune isteğinizi belirtebilirsiniz.',
      },
    ],
    actionMode: 'quote',
  },
  {
    slug: 'studyo-paketleri',
    title: 'Stüdyo Paketleri & Kişiselleştirilmiş Setler',
    h1: 'Yoga & Pilates Stüdyo Paketleri (10, 20 ve 50+ Kişilik Planlama)',
    subtitle:
      'Yeni açılan veya ekipman yenileyen stüdyolar, oteller ve kurumsal etkinlikler için tamamen değiştirilebilir hazır başlangıç paketleri ve özel paket oluşturucu.',
    seoTitle: 'Yoga ve Pilates Stüdyo Paketleri | Yoga Mat Türkiye',
    metaDescription:
      '10, 20 ve 50 kişilik stüdyolar ile oteller için yoga matı, blok, kemer, pilates matı ve aksesuar setleri. Kendi paketinizi oluşturun.',
    heroImage: '/assets/seo/ozel-uretim-yoga-studyo-seti.webp',
    introParagraphs: [
      'Bir yoga veya pilates stüdyosunu kurarken her ekipmanı ayrı ayrı aramak yerine, birbiriyle uyumlu mat, blok, kemer, çember, top ve hijyen havlularını tek pakette toplamak hem bütçe hem zaman planlamasını kolaylaştırır.',
      'Yoga Stüdyosu, Pilates Stüdyosu ve Otel Wellness başlangıç şablonlarımız örnek niteliğindedir; ürün ekleyip çıkarabilir, adetleri salon kapasitenize göre güncelleyip hesabınıza kaydedebilir veya doğrudan WhatsApp ve teklif formundan paylaşabilirsiniz.',
    ],
    relatedCategorySlugs: ['yoga-studyolari', 'pilates-studyolari', 'otel-wellness-kurumsal'],
    featuredProductSlugs: [
      'profesyonel-kaymaz-yoga-mat',
      'studyo-tipi-pilates-mati',
      'yoga-bloklari',
      'pilates-ring',
      'yoga-strap',
      'mat-havlusu',
    ],
    faqs: [
      {
        q: 'Hazır stüdyo paketlerindeki ürün ve adetleri değiştirebilir miyim?',
        a: 'Evet. Tüm şablonlar başlangıç örneğidir; Kendi Paketini Oluştur alanından istediğiniz ürünü silebilir, yeni ekipman ekleyebilir ve her ürünün adedini ayrı ayrı belirleyebilirsiniz.',
      },
      {
        q: 'Oluşturduğum paketi daha sonra tekrar kullanabilir miyim?',
        a: 'Evet. Üye hesabınıza giriş yaptığınızda oluşturduğunuz paketleri Paketlerim ve Ekipman Depom alanlarına kaydedebilirsiniz.',
      },
    ],
    actionMode: 'package',
  },
  {
    slug: 'urun-tedarik-talebi',
    title: 'Katalog Dışı Özel Ürün Tedarik Talebi',
    h1: 'Aradığınız Özel Ekipmanı Sizin İçin Araştıralım ve Tedarik Edelim',
    subtitle:
      'Resmi katalogda yer almayan yoga, pilates, reformer, recovery veya wellness ekipmanları için görsel, bağlantı ve teknik özellik paylaşarak özel tedarik talebi oluşturun.',
    seoTitle: 'Özel Ürün Araştırma ve Tedarik Talebi | Yoga Mat Türkiye',
    metaDescription:
      'Katalogda bulamadığınız yoga, pilates, reformer veya kurumsal wellness ekipmanları için özel ürün araştırma ve tedarik talebi oluşturun.',
    heroImage: '/assets/seo/yoga-pilates-wellness-ekipman-agi.webp',
    introParagraphs: [
      'Büyük ölçekli stüdyo projeleri, otel spa alanları veya kurumsal wellness etkinlikleri standart katalog dışındaki niş ekipmanlara ihtiyaç duyabilir. Aradığınız ürünün adını, görselini, referans bağlantısını, hedef adedini ve renk/ölçü beklentinizi bizimle paylaşabilirsiniz.',
      'Talebiniz ekibimiz tarafından ürün ve tedarik ağı üzerinden değerlendirilir; uygun üretim veya tedarik alternatifleri size e-posta veya WhatsApp üzerinden iletilir.',
    ],
    relatedCategorySlugs: ['otel-wellness-kurumsal', 'tasima-ve-aksesuar', 'masaj-ve-recovery'],
    featuredProductSlugs: [
      'yoga-bolster',
      'meditasyon-zafu-minderi',
      'pamuk-yoga-battaniyesi',
      'ozel-logolu-yoga-mat',
    ],
    faqs: [
      {
        q: 'Katalog dışı hangi ürünler için tedarik talebi oluşturabilirim?',
        a: 'Reformer aksesuarları, farklı ebatlarda minderler, özel kurumsal hediye kitleri veya spesifik fitness/wellness ürünleri dahil tüm ekipman taleplerinizi iletebilirsiniz.',
      },
      {
        q: 'Talep oluştururken referans fotoğraf yükleyebilir miyim?',
        a: 'Evet. Katalog Dışı Ürün Araştırması formunda ürün fotoğrafı veya referans link paylaşabilirsiniz.',
      },
    ],
    actionMode: 'sourcing',
  },
];

/**
 * 105-Keyword Intent-Clustered Strategy Map (Zero fabricated search volume or competition numbers).
 */
export const KEYWORD_STRATEGY_MAP: KeywordStrategyEntry[] = [
  // 1. Yoga Matı ve Profesyonel Yoga Matı (12)
  { keyword: 'yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/kategori/yoga-mati', researchNote: 'Ana kategori çekirdek araması — malzeme ve kalınlık filtreleri ile karşılanır.' },
  { keyword: 'profesyonel yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/profesyonel-kaymaz-yoga-mat', researchNote: 'Lazer hizalamalı PU + kauçuk ürün odaklı.' },
  { keyword: 'kaymaz yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/profesyonel-kaymaz-yoga-mat', researchNote: 'Ter ve kuru zeminde tutuş arayan kullanıcılar.' },
  { keyword: 'pu doğal kauçuk yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/pu-kaucuk-yoga-mat', researchNote: 'Yüksek performans arayan stüdyo/eğitmen segmenti.' },
  { keyword: 'doğal kauçuk yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/dogal-kaucuk-yoga-mat', researchNote: '%100 doğal kauçuk araması.' },
  { keyword: 'mantar yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/cork-yoga-mat', researchNote: 'Sürdürülebilir ve antibakteriyel tercih.' },
  { keyword: 'cork yoga mat', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/cork-yoga-mat', researchNote: 'İngilizce terimle arayan Türkiye kullanıcıları.' },
  { keyword: 'tpe yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/tpe-yoga-mat', researchNote: 'Hafif ve koku yapmayan günlük mat.' },
  { keyword: 'pvc yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/pvc-yoga-mat', researchNote: 'Sık dezenfeksiyona uygun stüdyo matı.' },
  { keyword: 'nbr yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/nbr-yoga-mat', researchNote: '8-15 mm ekstra kalın konfor segmenti.' },
  { keyword: 'süet yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/suet-suede-yoga-mat', researchNote: 'Kadifemsi yüzey ve baskı dostu doku.' },
  { keyword: 'doğal taşlı yoga matı', cluster: 'Yoga Matı & Profesyonel Seriler', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/dogal-tasli-yoga-mati', researchNote: 'Marka imzası özel mineral doku.' },

  // 2. Özel Ölçü, Seyahat, Kalınlık & Form (8)
  { keyword: 'ekstra kalın yoga matı', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/ekstra-kalin-yoga-mat', researchNote: 'Diz/eklem hassasiyeti araması.' },
  { keyword: 'ince seyahat yoga matı', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/kategori/seyahat-tipi-mat', researchNote: '1-2 mm kompakt seyahat serisi.' },
  { keyword: 'katlanabilir yoga matı', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/katlanabilir-yoga-mat', researchNote: 'Akordeon katlamalı seyahat çözümü.' },
  { keyword: 'uzun yoga matı extra long', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/extra-long-yoga-mat', researchNote: '200-220 cm uzun boy segmenti.' },
  { keyword: 'oval uçlu yoga matı', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/yilbasina-ozel-ekoseli-yoga-mat', researchNote: 'Oval kesim ayrışan ürün özelliği.' },
  { keyword: 'ekoseli yoga matı', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/yilbasina-ozel-ekoseli-yoga-mat', researchNote: 'Sezonluk öne çıkan özel tasarım.' },
  { keyword: 'yoga matı havlusu kaymaz', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/kategori/mat-havlusu', researchNote: 'Hot yoga ve stüdyo hijyeni.' },
  { keyword: 'baskılı desenli yoga matı', cluster: 'Ölçü & Form Odaklı Matlar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/baskili-ozel-tasarim-yoga-mat', researchNote: 'Tam yüzey tasarım baskı.' },

  // 3. Toptan Yoga Matı ve Toplu Mat Tedariki (10)
  { keyword: 'toptan yoga matı', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Ana B2B ticari arama.' },
  { keyword: 'toptan yoga matı fiyatları', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Teklif formu & WhatsApp dönüşümü.' },
  { keyword: 'toplu yoga matı siparişi', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Stüdyo ve kurum satın alımı.' },
  { keyword: 'stüdyolar için toptan mat', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Stüdyo yenileme ve açılış alımları.' },
  { keyword: 'toptan pilates matı', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toplu-pilates-ekipmanlari', researchNote: 'Stüdyo tipi kalın pilates matı B2B.' },
  { keyword: 'spor salonu toplu yoga matı', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Fitness kulüpleri grup ders matı.' },
  { keyword: 'toptan pu kauçuk yoga matı', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Premium stüdyo toplu alımı.' },
  { keyword: 'yoga matı tedarikçisi türkiye', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Doğrudan tedarikçi arayan B2B alıcılar.' },
  { keyword: 'toptan spor ve pilates matı', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toplu-pilates-ekipmanlari', researchNote: 'Karma mat tedariki.' },
  { keyword: 'yoga matı toptan satış', cluster: 'Toptan & Toplu Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Yüksek niyetli B2B.' },

  // 4. Pilates Matı ve Pilates Ekipmanları (12)
  { keyword: 'pilates matı', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/kategori/pilates-mati', researchNote: '10-20 mm omurga destekli seri.' },
  { keyword: 'stüdyo tipi pilates matı', cluster: 'Pilates Matı & Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/urunler/studyo-tipi-pilates-mati', researchNote: '15-20 mm profesyonel stüdyo serisi.' },
  { keyword: 'pilates ekipmanları', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/kategori/pilates-matlari-ve-ekipmanlari', researchNote: 'Ana kategori araması.' },
  { keyword: 'pilates ring çemberi', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/pilates-ring', researchNote: '38 cm fiberglas pilates çemberi.' },
  { keyword: 'mini pilates topu 20 cm', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/mini-pilates-ball-20-cm', researchNote: 'Core ve pelvik çalışmalar.' },
  { keyword: 'mini pilates topu 25 cm', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/mini-pilates-ball-25-cm', researchNote: 'Stüdyo ve reformer destek topu.' },
  { keyword: 'pilates gym ball 65 cm', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/gym-ball-65-cm', researchNote: 'Anti-Burst büyük pilates topu.' },
  { keyword: 'pilates topu 55 cm', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/gym-ball-55-cm', researchNote: '150-165 cm boy grubu topu.' },
  { keyword: 'pilates topu 75 cm', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/gym-ball-75-cm', researchNote: '180+ cm boy grubu topu.' },
  { keyword: 'kaymaz pilates çorabı', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/pilates-socks', researchNote: 'Silikon tabanlı reformer çorabı.' },
  { keyword: 'kumaş kalça bandı fabric glute band', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/kumas-kalca-bandi', researchNote: 'Kıvrılmayan dokuma bant.' },
  { keyword: '5li pilates direnç bandı seti', cluster: 'Pilates Matı & Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/5li-band-set', researchNote: 'Çoklu direnç seti.' },

  // 5. Yoga Stüdyosu Ekipmanları (8)
  { keyword: 'yoga stüdyosu ekipmanları', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/yoga-studyolari', researchNote: 'Yoga stüdyoları merkezi.' },
  { keyword: 'yoga stüdyosu için toplu ekipman', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/yoga-studyolari', researchNote: 'Toplu paket + kategori Grid.' },
  { keyword: 'yoga bloku mantar eva', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/yoga-bloklari', researchNote: 'Doğal mantar ve EVA bloklar.' },
  { keyword: 'pamuk yoga kemeri strap', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/yoga-strap', researchNote: 'D-halkalı pamuk kemer.' },
  { keyword: 'yoga bolster yastığı', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/yoga-bolster', researchNote: 'Restoratif ve yin yoga desteği.' },
  { keyword: 'meditasyon zafu minderi', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/meditasyon-zafu-minderi', researchNote: 'Meditasyon stüdyosu ürünü.' },
  { keyword: 'pamuk yoga battaniyesi', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/pamuk-yoga-battaniyesi', researchNote: 'Savasana ve destek battaniyesi.' },
  { keyword: 'yoga wheel çemberi', cluster: 'Yoga Stüdyosu Ekipmanları', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/yoga-wheel', researchNote: 'Omurga açıcı çember.' },

  // 6. Pilates Stüdyosu Ekipmanları (7)
  { keyword: 'pilates stüdyosu ekipmanları', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/pilates-studyolari', researchNote: 'Pilates stüdyoları merkezi.' },
  { keyword: 'pilates stüdyosu açmak için gerekli ekipmanlar', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'Ticari Araştırma', commercialValue: 'Yüksek', targetUrl: '/rehber/pilates-studyosu-acmak-icin-gerekli-ekipmanlar', researchNote: 'AEO & B2B rehber girişi.' },
  { keyword: 'toplu pilates ekipmanları', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toplu-pilates-ekipmanlari', researchNote: 'Özel B2B landing sayfası.' },
  { keyword: 'reformer pilates yardımcı ekipmanları', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toplu-pilates-ekipmanlari', researchNote: 'Çorap, top, band, ağırlık paketi.' },
  { keyword: 'toptan pilates çemberi ve topu', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toplu-pilates-ekipmanlari', researchNote: 'Stüdyo çoklu alımı.' },
  { keyword: 'pilates salonu ekipman listesi', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'Ticari Araştırma', commercialValue: 'Yüksek', targetUrl: '/rehber/pilates-studyosu-acmak-icin-gerekli-ekipmanlar', researchNote: 'AEO liste araması.' },
  { keyword: 'stüdyo pilates aksesuar seti', cluster: 'Pilates Stüdyosu Ekipmanları', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/studyo-paketleri', researchNote: 'Hazır stüdyo paketi.' },

  // 7. Fitness ve Fonksiyonel Antrenman Ekipmanları (10)
  { keyword: 'direnç bandı çeşitleri', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/kategori/direnc-bantlari', researchNote: 'Tüm direnç bandı koleksiyonu.' },
  { keyword: 'düz direnç bandı flat band', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/flat-resistance-band', researchNote: 'Esneme ve fizyoterapi.' },
  { keyword: 'mini loop band', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/mini-loop-band', researchNote: 'Halka lateks direnç bandı.' },
  { keyword: 'uzun direnç bandı long resistance band', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/long-resistance-band', researchNote: 'Barfiks ve kuvvet desteği.' },
  { keyword: 'tutma saplı direnç bandı resistance tube', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/resistance-tube', researchNote: 'Fonksiyonel çekiş egzersizleri.' },
  { keyword: '1 kg soft dambıl', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/1-kg-dumbbell', researchNote: 'Pilates ve barre ağırlığı.' },
  { keyword: '2 kg soft dambıl', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/2-kg-dumbbell', researchNote: 'Tonlama ve fitness.' },
  { keyword: 'silikon el bilek ağırlığı wrist weight', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/wrist-weight', researchNote: 'Giyilebilir segmentli ağırlık.' },
  { keyword: 'ayak bileği ağırlığı ankle weight', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/ankle-weight', researchNote: 'Alt vücut direnci.' },
  { keyword: 'denge pedi balance pad', cluster: 'Fitness & Fonksiyonel Antrenman', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/balance-pad', researchNote: 'Rehabilitasyon ve denge.' },

  // 8. Masaj, Recovery ve Yoga Aksesuarları (8)
  { keyword: 'foam roller masaj rulosu', cluster: 'Masaj, Recovery & Aksesuar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/foam-roller', researchNote: 'Miyofasyal gevşetme.' },
  { keyword: 'tetik nokta masaj topu', cluster: 'Masaj, Recovery & Aksesuar', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/massage-ball', researchNote: 'Bölgesel kas gevşetme.' },
  { keyword: 'peanut ball fıstık masaj topu', cluster: 'Masaj, Recovery & Aksesuar', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/peanut-ball', researchNote: 'Omurga çevresi recovery.' },
  { keyword: 'kayan disk slider disc', cluster: 'Masaj, Recovery & Aksesuar', intent: 'Satın Alma', commercialValue: 'Orta', targetUrl: '/urunler/slider-disc', researchNote: 'Core ve tüm vücut stabilitesi.' },
  { keyword: 'yoga mat taşıma çantası', cluster: 'Masaj, Recovery & Aksesuar', intent: 'Satın Alma', commercialValue: 'Yüksek', targetUrl: '/urunler/yoga-mat-bag', researchNote: 'Çok bölmeli taşıma çantası.' },
  { keyword: 'toptan yoga blok ve kemer', cluster: 'Masaj, Recovery & Aksesuar', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/tasima-ve-aksesuar', researchNote: 'Stüdyo tamamlayıcı set.' },
  { keyword: 'yoga ve pilates aksesuarları', cluster: 'Masaj, Recovery & Aksesuar', intent: 'Satın Alma', commercialValue: 'Orta-Yüksek', targetUrl: '/kategori/tasima-ve-aksesuar', researchNote: 'Aksesuar ana sayfası.' },
  { keyword: 'recovery ekipmanları toptan', cluster: 'Masaj, Recovery & Aksesuar', intent: 'B2B Teklif', commercialValue: 'Orta-Yüksek', targetUrl: '/kategori/masaj-ve-recovery', researchNote: 'Stüdyo & klinik recovery.' },

  // 9. Otel, Spa ve Kurumsal Wellness Ekipmanları (10)
  { keyword: 'oteller için yoga matı', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/otel-wellness-kurumsal', researchNote: 'Otel oda & spa kullanımı.' },
  { keyword: 'otel wellness ekipmanları', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/otel-wellness-kurumsal', researchNote: 'Resorts, thermal & boutique oteller.' },
  { keyword: 'spa merkezi yoga ve pilates ekipmanları', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/otel-wellness-kurumsal', researchNote: 'Spa wellness alanları.' },
  { keyword: 'kurumsal wellness hediye seti', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-logolu-yoga-mati', researchNote: 'Çalışan ve etkinlik hediyeleri.' },
  { keyword: 'kurumsal etkinlik yoga matı tedariki', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/otel-wellness-kurumsal', researchNote: 'Festival, lansman ve marka etkinlikleri.' },
  { keyword: 'oteller için wellness ekipmanları nasıl seçilir', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'Ticari Araştırma', commercialValue: 'Yüksek', targetUrl: '/rehber/oteller-icin-wellness-ekipmanlari-nasil-secilir', researchNote: 'AEO & otel satın alma yöneticisi rehberi.' },
  { keyword: 'butik otel yoga ve meditasyon seti', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/kategori/otel-wellness-kurumsal', researchNote: 'Bolster, zafu ve mat paketi.' },
  { keyword: 'şirket içi spor alanı ekipmanları', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/studyo-paketleri', researchNote: 'Kurumsal ofis wellness odaları.' },
  { keyword: 'retreat kampı yoga ekipmanı tedariki', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Retreat organizatörleri.' },
  { keyword: 'beach club ve marina yoga matı', cluster: 'Otel, Spa & Kurumsal Wellness', intent: 'B2B Teklif', commercialValue: 'Orta-Yüksek', targetUrl: '/kategori/otel-wellness-kurumsal', researchNote: 'Dış mekan & suya dayanıklı yüzeyler.' },

  // 10. Özel Logolu, Özel Renk & Özel Üretim (10)
  { keyword: 'özel logolu yoga matı', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-logolu-yoga-mati', researchNote: 'Ana kurumsal markalama hedefi.' },
  { keyword: 'logolu yoga matı üretimi', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-logolu-yoga-mati', researchNote: 'Özel üretim talebi.' },
  { keyword: 'lazer baskılı yoga matı', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-logolu-yoga-mati', researchNote: 'PU ve mantar lazer kazıma.' },
  { keyword: 'özel üretim yoga matı', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-uretim', researchNote: 'Markaya özel OEM/ODM üretim.' },
  { keyword: 'markaya özel yoga ve pilates ekipmanı', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-uretim', researchNote: 'Özel marka kurmak isteyen girişimler.' },
  { keyword: 'özel renk yoga matı üretimi', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-uretim', researchNote: 'Kurumsal renk paleti üretimi.' },
  { keyword: 'özel logolu pilates çorabı', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/urunler/pilates-socks', researchNote: 'Stüdyo markalı taban/dokuma.' },
  { keyword: 'özel logolu kumaş direnç bandı', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/urunler/kumas-kalca-bandi', researchNote: 'Dokuma etiket & renk.' },
  { keyword: 'özel logolu yoga mat çantası', cluster: 'Özel Logo, Renk & Üretim', intent: 'B2B Teklif', commercialValue: 'Orta-Yüksek', targetUrl: '/urunler/yoga-mat-bag', researchNote: 'Nakış ve baskı uygulamalı.' },
  { keyword: 'özel logolu yoga matı nasıl sipariş edilir', cluster: 'Özel Logo, Renk & Üretim', intent: 'Bilgi', commercialValue: 'Yüksek', targetUrl: '/rehber/ozel-logolu-yoga-mati-nasil-siparis-edilir', researchNote: 'AEO süreç açıklaması.' },

  // 11. Stüdyo Paketleri, Özel Tedarik & Uluslararası B2B (12)
  { keyword: 'yoga stüdyosu kurulum paketi', cluster: 'Stüdyo Paketleri & Özel Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/studyo-paketleri', researchNote: 'Hazır stüdyo paketi oluşturucu.' },
  { keyword: '10 kişilik yoga stüdyo paketi', cluster: 'Stüdyo Paketleri & Özel Tedarik', intent: 'Ticari Araştırma', commercialValue: 'Yüksek', targetUrl: '/rehber/10-20-ve-50-kisilik-studyo-paketleri-planlama', researchNote: 'Butik stüdyo planlama rehberi.' },
  { keyword: '20 kişilik pilates stüdyo paketi', cluster: 'Stüdyo Paketleri & Özel Tedarik', intent: 'Ticari Araştırma', commercialValue: 'Yüksek', targetUrl: '/rehber/10-20-ve-50-kisilik-studyo-paketleri-planlama', researchNote: 'Orta ölçekli stüdyo paketi.' },
  { keyword: '50 kişilik wellness ekipman paketi', cluster: 'Stüdyo Paketleri & Özel Tedarik', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/studyo-paketleri', researchNote: 'Büyük spor salonu / otel alımı.' },
  { keyword: 'katalog dışı yoga ekipmanı tedariki', cluster: 'Stüdyo Paketleri & Özel Tedarik', intent: 'B2B Teklif', commercialValue: 'Orta-Yüksek', targetUrl: '/urun-tedarik-talebi', researchNote: 'Özel ürün bulma hizmeti.' },
  { keyword: 'özel spor ekipmanı bulma ve tedarik', cluster: 'Stüdyo Paketleri & Özel Tedarik', intent: 'B2B Teklif', commercialValue: 'Orta-Yüksek', targetUrl: '/urun-tedarik-talebi', researchNote: 'Sourcing request sayfası.' },
  { keyword: 'yoga matı nasıl seçilir', cluster: 'Rehber & Karşılaştırma (AEO)', intent: 'Bilgi', commercialValue: 'Orta-Yüksek', targetUrl: '/rehber/yoga-mati-nasil-secilir', researchNote: 'Yüksek bilgi/AEO trafiği.' },
  { keyword: 'doğal kauçuk ve tpe yoga matı farkları', cluster: 'Rehber & Karşılaştırma (AEO)', intent: 'Bilgi', commercialValue: 'Orta-Yüksek', targetUrl: '/rehber/dogal-kaucuk-ve-tpe-yoga-mati-farklari', researchNote: 'Malzeme karşılaştırma rehberi.' },
  { keyword: 'custom logo yoga mat supplier turkey', cluster: 'Uluslararası B2B Aramalar', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-logolu-yoga-mati', researchNote: 'Yurt dışı ve Türkiye bazlı İngilizce B2B talepler.' },
  { keyword: 'wholesale yoga mats and pilates equipment', cluster: 'Uluslararası B2B Aramalar', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'Uluslararası otel ve stüdyo tedariki.' },
  { keyword: 'private label yoga mat manufacturing', cluster: 'Uluslararası B2B Aramalar', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/ozel-uretim', researchNote: 'OEM / özel üretim B2B.' },
  { keyword: 'istanbul yoga stüdyo ekipman tedarikçisi', cluster: 'Türkiye Geneli Yerel B2B', intent: 'B2B Teklif', commercialValue: 'Yüksek', targetUrl: '/toptan-yoga-mati', researchNote: 'İstanbul & Türkiye geneli teslimat aramaları.' },
];

export interface CompetitorGapInsight {
  segment: string;
  marketPattern: string;
  ymtAdvantage: string;
}

export const MARKET_COMPETITOR_INSIGHTS: CompetitorGapInsight[] = [
  {
    segment: 'Bireysel Perakende Pazar Yerleri',
    marketPattern: 'Tek tip standart ölçülü ürün sunar; toplu stüdyo paketi, özel logo, oval/dikdörtgen uç seçimi veya numune süreci bulunmaz.',
    ymtAdvantage: 'Tekli satın alma akışının yanında stüdyo paket oluşturucu, ürün başına renk/uç seçimi ve doğrudan özel marka üretimi sunar.',
  },
  {
    segment: 'Genel Spor Mağazaları',
    marketPattern: 'Yoga ve pilates matları arasındaki kalınlık/yoğunluk farkları yüzeyseldir; doğal kauçuk, PU, mantar ve süet ayrımı net değildir.',
    ymtAdvantage: '48 gerçek ürünlük net malzeme sınıflandırması, teknik kalınlık/ölçü verisi ve AEO odaklı karşılaştırma rehberleri sunar.',
  },
  {
    segment: 'Klasik Toptan / Promosyon Firmaları',
    marketPattern: 'Kataloglar dağınıktır, ürünlerin teknik özellikleri belirsizdir ve müşterinin kendi karma paketini oluşturabileceği interaktif bir yapı yoktur.',
    ymtAdvantage: 'Kategori bazlı özelleştirilebilir toplu paketler, Ekipman Depom envanter takibi ve Katalog Dışı Özel Tedarik altyapısını tek platformda birleştirir.',
  },
];
