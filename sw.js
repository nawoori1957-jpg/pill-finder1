// 약 파인더: 약 자료를 휴대폰에 저장해 빠르게 열기
const CACHE = "pill-finder-v2";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if(url.origin !== location.origin || e.request.method !== "GET") return;   // 식약처 사진 등은 그대로
  const save = res => { if(res.ok){ const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return res; };
  if(url.pathname.endsWith("/data/slim.json")){
    // 약 자료: 저장본으로 바로 열고, 뒤에서 새 자료 받아 두기 (다음에 열 때 반영)
    e.respondWith(caches.match(e.request).then(hit => {
      const fresh = fetch(e.request).then(save).catch(() => hit);
      return hit || fresh;
    }));
  } else {
    // 앱 화면: 인터넷 먼저(새 버전 바로 반영), 안 되면 저장본
    e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request)));
  }
});
