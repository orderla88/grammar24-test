// Version your cache to force updates when you change files
const APP_CACHE = 'app-cache-v2';
const ASSET_CACHE = 'asset-cache';

// Precache explicit files (from your list)
const NETWORK_FIRST_URLS = [
  './index.html',
  './manifest.webmanifest',
  // HTML folder:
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
  // Dummy .html 
  './HTML/glossary.html',
  './HTML/reported_speech.html',
  './HTML/sentence_1.html',
  './HTML/sentence_2.html',
  './HTML/syntax_1.html',
  './HTML/syntax_2.html',
  // Acount folder
  './Account/account.html',
  './Account/acknowledgements.html',
  './Account/privacy_policy.html',
  './Account/refund_policy.html',
  './Account/user_agreement.html',
  // CSS folder:
  './CSS/styles.css',
  './CSS/index.css',
  './CSS/glossary.css',
  './CSS/account.css',
  // JS folder:
  './JS/account.js',
  './JS/index.js',
  './JS/unlock.js',
  './JS/utility.js',
  // Premium-enc folder:
  './Premium-enc/reported_speech.enc',
  './Premium-enc/sentence_1.enc',
  './Premium-enc/sentence_2.enc',
  './Premium-enc/syntax_1.enc',
  './Premium-enc/syntax_2.enc',
  './Premium-enc/glossary.enc',
];


  const CACHE_FIRST_URLS = [
// Images
  './Assets/Images/account.png',
  './Assets/Images/Uyrenu/2shi_yereje.png',
  './Assets/Images/contact.png',
  './Assets/Images/locked.png',
  './Assets/Images/share.png',
  './Assets/Images/unlocked.png',
// Below urls are not ready yet
// Audio
  './Audio/Images/Uyrenu/daussiz_jup.png',
  './Audio/Images/Uyrenu/qos_dibis.png',
  './Audio/Images/Uyrenu/jattigu_1.png',
  './Audio/Images/Uyrenu/jattigu_2.png',
  './Audio/Images/Uyrenu/salistirma_1.png',
  './Audio/Images/Uyrenu/salistirma_2.png',
  './Audio/Images/Uyrenu/layout.png',
  './Audio/Images/Uyrenu/layout_1.png',
  './Audio/Images/Uyrenu/layout_2.png',
  './Audio/Images/Uyrenu/layout_3.png',

  './Audio/Images/Kultegin/160.jpg',
  './Audio/Images/Kultegin/127.jpg',
  './Audio/Images/Kultegin/132.jpg',
  './Audio/Images/Kultegin/134.jpg',
  './Audio/Images/Kultegin/165.jpg',
  './Audio/Images/Kultegin/137.jpg',
  './Audio/Images/Kultegin/148.jpg',
  './Audio/Images/Kultegin/153.jpg',
  './Audio/Images/Kultegin/146.jpg',
  './Audio/Images/Kultegin/1109.jpg',

];

// install event
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil((async () => {
    console.log('SW install');
    // Refresh app shell every version
    const appCache = await caches.open(APP_CACHE);
    const appResults = await Promise.allSettled(
      NETWORK_FIRST_URLS.map(url => appCache.add(url))
    );
    appResults.forEach((result, i) => {
      if (result.status === 'rejected') {
        console.error('APP failed:', NETWORK_FIRST_URLS[i], result.reason);
      }
    });
    // Cache assets only first time
    const assetCache = await caches.open(ASSET_CACHE);
    const existingAssets = await assetCache.keys();
    if (existingAssets.length === 0) {
      console.log('First install: caching assets');
      const assetResults = await Promise.allSettled(
        CACHE_FIRST_URLS.map(url =>assetCache.add(url))
      );
      assetResults.forEach((result, i) => {
        if (result.status === 'rejected') {
          console.error('ASSET failed:', CACHE_FIRST_URLS[i], result.reason);
        }
      });
    } else {console.log('Asset cache entries:', existingAssets.length);}
  })());
});

// Delete old cache
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => (
      key.startsWith('app-cache-') && 
      key !== APP_CACHE) || 
      key.startsWith('static-cache-')
      )
      .map(key => {console.log('Deleting old app cache:', key);
        return caches.delete(key);
      })
    )
  ).then(() => self.clients.claim()));
});

// fetch events
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const path = new URL(event.request.url).pathname;

// if network-first 
  if (
    NETWORK_FIRST_URLS.some(p => path.endsWith(p.substring(1)))
  ) {
    event.respondWith(
      fetch(event.request)
        .then(networkResponse => {
          if (networkResponse &&networkResponse.status === 200) 
            {const clone = networkResponse.clone();
            event.waitUntil(caches.open(APP_CACHE)
              .then(cache =>cache.put(event.request, clone))
            );
          } return networkResponse;
        })
        .catch(() =>caches.match(event.request))
    ); return;
  }
  // or cache-first
  else if (
    CACHE_FIRST_URLS.some(p => path.endsWith(p.substring(1)))
  ) {
    event.respondWith(
      caches.open(ASSET_CACHE)
        .then(async cache => {const cached = await cache.match(event.request);
          if (cached) return cached;
          try {
            const networkResponse = await fetch(event.request);
            if (networkResponse && networkResponse.status === 200) {
              cache.put(event.request,networkResponse.clone());
            }
            return networkResponse;
          } catch {return cached;}
        })
    );return;
  }

  else {
    // Default fallback: network-first
    console.warn('Unhandled request:', path);
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
  }
});





