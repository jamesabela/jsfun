const CACHE_NAME = 'python-code-lab-v77';
const APP_SHELL = [
  './pythoncopy.html',
  './privacy.html',
  './favicon.svg',
  './favicon.ico',
  './privacy.js',
  './privacy.css',
  './privacy-summary.css',
  './pythoncopy.css',
  './pythoncopy.js',
  './pythoncopy-errors.js',
  './pythoncopy-activity.js',
  './pythoncopyblocks.js',
  './pythoncopycarousel.fragment',
  './pythoncopy.webmanifest',
  './python_educator_hero.png',
  './python_blocks_mode.png',
  './python_edit_run_mode.png',
  './python_trace_mode.png',
  './python_variables_trace.png',
  './gist.jpg',
  './turtlepuzzles.html',
  './turtlepuzzles-guide.html',
  './turtlepuzzles.css',
  './turtlepuzzles.js',
  './turtlepuzzles-engine.js',
  './turtlepuzzles-levels.js',
  './turtlepuzzles.webmanifest',
  './images/turtlequest/course-cover.jpg',
  './images/turtlequest/icon-192.png',
  './images/turtlequest/icon-512.png',
  './images/turtlequest/world1-training.jpg',
  './images/turtlequest/world2-forest.jpg',
  './images/turtlequest/world3-studio.jpg',
  './images/turtlequest/world4-caves.jpg',
  './images/turtlequest/world5-kingdom.jpg',
  './images/turtlequest/how-to-play.jpg',
  './images/turtlequest/help-step-1.jpg',
  './images/turtlequest/help-step-2.jpg',
  './images/turtlequest/help-step-3.jpg',
  './images/turtlequest/help-step-4.jpg',
  './images/turtlequest/help-step-5.jpg',
  './images/turtlequest/help-step-6.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith('python-code-lab-') && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);

  if (event.request.mode === 'navigate' && requestUrl.origin === self.location.origin) {
    const fallbackUrl = requestUrl.pathname.includes('turtlepuzzles')
      ? './turtlepuzzles.html'
      : './pythoncopy.html';
    event.respondWith(
      fetch(event.request)
        .catch(() => caches.match(event.request, { ignoreSearch: true }).then(cached => cached || caches.match(fallbackUrl)))
    );
    return;
  }

  if (requestUrl.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true })
      .then(cached => cached || fetch(event.request).then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      }))
  );
});
