// Breakfree 오프라인용 서비스 워커. 앱 파일을 한 번 받아 두고, 인터넷이 없어도 열리게 한다.
// 앱 파일을 고치면 VERSION을 올린다 (그래야 새 파일을 다시 받는다).
const VERSION = 'bf-v113p';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './fonts/PressStart2P-latin.woff2', './fonts/Galmuri11.woff2',
  './fonts/fusion-pixel-12px-proportional-zh_hant.woff2',
  './icons/icon-192.png', './icons/icon-512.png',
  './privacy/ko.html', './privacy/en.html', './privacy/ja.html', './privacy/zh-Hant.html', './privacy/es.html', './privacy/pt-BR.html', './privacy/de.html', './privacy/fr.html', './privacy/id.html'
];
// no-cache: 브라우저가 잠깐 들고 있던 옛 파일(공개 주소는 10분)을 새 판 이름으로 저장하지 않게, 바뀌었는지 꼭 물어보고 받는다. 안 바뀐 글꼴은 다시 내려받지 않는다
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && !k.startsWith('bf-bgm')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 같은 주소의 파일만: 받아 둔 것이 있으면 그걸 주고, 없으면 인터넷에서 받는다
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
