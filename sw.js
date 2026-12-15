/* 빈 서비스워커 — 앱 설치 조건만 채웁니다.
   요청(fetch)은 가로채지 않으므로 화면은 언제나 최신 홈페이지 그대로입니다(오프라인 저장 없음). */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
