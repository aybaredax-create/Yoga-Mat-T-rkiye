// Google Analytics 4 and optional Google Tag Manager integration point.
// No IDs are injected unless configured via VITE_GA_MEASUREMENT_ID / VITE_GTM_ID.
export const GA_MEASUREMENT_ID = (import.meta.env?.VITE_GA_MEASUREMENT_ID || '').trim();
export const GTM_CONTAINER_ID = (import.meta.env?.VITE_GTM_ID || '').trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaInitialized = false;
let gtmInitialized = false;

export function initGoogleTagManager() {
  if (typeof window === 'undefined' || !GTM_CONTAINER_ID || gtmInitialized) return;
  if (!/^GTM-[A-Z0-9]+$/i.test(GTM_CONTAINER_ID)) return;

  gtmInitialized = true;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_CONTAINER_ID)}`;
  document.head.appendChild(script);
}

export function initGoogleAnalytics() {
  initGoogleTagManager();

  if (typeof window === 'undefined' || !GA_MEASUREMENT_ID || gaInitialized) return;
  if (!/^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)) return;

  gaInitialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function trackPageView(path: string, title: string) {
  if (typeof window === 'undefined') return;
  if (GTM_CONTAINER_ID) {
    if (!gtmInitialized) initGoogleTagManager();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'virtual_page_view',
      page_path: path,
      page_title: title,
    });
  }
  if (!GA_MEASUREMENT_ID) return;
  if (!gaInitialized) initGoogleAnalytics();
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title,
    });
  }
}
