// Grammar24 service worker
const APP_CACHE = 'app-cache-v1';

const APP_URLS = [
  // Root
  './index.html',
  './manifest.webmanifest',
  // HTML
  './HTML/adjective.html',
  './HTML/adverb.html',
  './HTML/article.html',
  './HTML/conjunction.html',
  './HTML/figures_of_speech.html',
  './HTML/interjection.html',
  './HTML/introduction.html',
  './HTML/morpheme.html',
  './HTML/noun_1.html',
  './HTML/noun_2.html',
  './HTML/numeral.html',
  './HTML/orthography_1.html',
  './HTML/orthography_2.html',
  './HTML/preposition.html',
  './HTML/pronoun.html',
  './HTML/tense.html',
  './HTML/verb_1.html',
  './HTML/verb_2.html',
  './HTML/word.html',
  // Placeholder HTML
  './HTML/glossary.html',
  './HTML/reported_speech.html',
  './HTML/sentence_1.html',
  './HTML/sentence_2.html',
  './HTML/syntax_1.html',
  './HTML/syntax_2.html',
  // Account
  './Account/account.html',
  './Account/about.html',
  './Account/privacy.html',
  './Account/refund.html',
  './Account/agreement.html',
  // CSS
  './CSS/styles.css',
  './CSS/index.css',
  './CSS/glossary.css',
  './CSS/account.css',
  // JS
  './JS/account.js',
  './JS/index.js',
  './JS/unlock.js',
  './JS/utility.js',
  // Encrypted premium content
  './Premium-enc/glossary.enc',
  './Premium-enc/reported_speech.enc',
  './Premium-enc/sentence_1.enc',
  './Premium-enc/sentence_2.enc',
  './Premium-enc/syntax_1.enc',
  './Premium-enc/syntax_2.enc',
  // Images
  './Assets/Images/account.png',
  './Assets/Images/contact.png',
  './Assets/Images/locked.png',
  './Assets/Images/share.png',
  './Assets/Images/unlocked.png',
  // Icons
  './Assets/Icons/android-chrome-192x192.png',
  './Assets/Icons/android-chrome-512x512.png',
  './Assets/Icons/apple-touch-icon.png',
  './Assets/Icons/favicon-32x32.png',
  './Assets/Icons/favicon-16x16.png',
  './Assets/Icons/favicon.ico'
];

const SCOPE = new URL(self.registration.scope);
const APP_PATHS = new Set(APP_URLS.map(path => new URL(path, SCOPE).pathname));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    const results = await Promise.allSettled(APP_URLS.map(path =>
      cache.add(new URL(path, SCOPE).href)
    ));
    results.forEach((result, i) => {
      if (result.status === 'rejected') {
        console.error('Precache failed:', APP_URLS[i], result.reason);
      }
    });
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key =>
      key !== APP_CACHE && key.startsWith('app-cache-')
    ).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // External services, including the authentication backend, are untouched.
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;

  // Audio is intentionally not managed by the service worker.
  if (url.pathname.startsWith(new URL('./Assets/Audio/', SCOPE).pathname)) return;

  const isNavigation = request.mode === 'navigate';
  const isAppResource = APP_PATHS.has(url.pathname);
  if (!isNavigation && !isAppResource) return;

  event.respondWith((async () => {
    const cache = await caches.open(APP_CACHE);
    try {
      const response = await fetch(request);
      if (isAppResource && response.ok && response.status === 200) {
        event.waitUntil(cache.put(request, response.clone()));
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      return new Response('This page is not available offline.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
