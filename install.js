/* 앱으로 설치 안내 — 모든 페이지가 읽습니다.
 * - 서비스워커(sw.js)를 등록해 「앱 설치」 조건을 채웁니다.
 * - 첫 화면(index.html)에서 1.2초 뒤 아래에서 설치 안내 창이 올라옵니다.
 *     안드로이드: ① 크롬으로 열기 › ② 설치 › ③ 완료  (지금 단계에 불이 들어옵니다)
 *     아이폰 사파리: 공유 → 홈 화면에 추가
 * - 「나중에」를 누르면 창은 닫히고 작은 「앱으로 설치」 단추만 남습니다(다음에도 창 대신 단추만).
 * - 설치가 확인되면(앱으로 열렸거나 설치 완료 신호) 다시 띄우지 않습니다.
 */
(function () {
  'use strict';
  var K_LATER = 'jsstudio.install.later', K_DONE = 'jsstudio.install.done';
  var ua = navigator.userAgent || '';
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /android/i.test(ua);
  var isInApp = /KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua);
  var isIOSSafari = isIOS && /safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|KAKAOTALK|NAVER|Instagram|FBAN/i.test(ua);
  var isChrome = /Chrome\//.test(ua) && !/EdgA|SamsungBrowser|OPR|Whale/i.test(ua) && !isInApp;
  var deferred = null, sheet, mini, opened = false;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }

  /* 서비스워커 등록 */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  if (standalone()) { set(K_DONE, '1'); return; }   /* 앱으로 열렸다 = 설치됨 */
  /* 「설치됨」 기억이 있어도 끝내지 않습니다: 앱을 지운 뒤 다시 오면 크롬이 설치 신호(beforeinstallprompt)를 다시 보내고,
     그때 기억을 지우고 단추를 다시 보여 줍니다. */

  /* 모양 */
  var css = '' +
    '#ai-sheet{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#fff;color:#222;border-radius:18px 18px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.25);padding:22px 22px calc(20px + env(safe-area-inset-bottom));transform:translateY(110%);transition:transform .45s cubic-bezier(.2,.8,.2,1);font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif;max-width:560px;margin:0 auto}' +
    '#ai-sheet.on{transform:none}' +
    '#ai-sheet .hd{display:flex;gap:14px;align-items:center}' +
    '#ai-sheet .hd img{width:56px;height:56px;border-radius:13px}' +
    '#ai-sheet .hd b{display:block;font-size:18px}#ai-sheet .hd span{font-size:13.5px;color:#666}' +
    '#ai-sheet ol.st{display:flex;gap:6px;list-style:none;padding:0;margin:18px 0 12px;font-size:13px}' +
    '#ai-sheet ol.st li{flex:1;text-align:center;padding:8px 4px;border-radius:8px;background:#f2efea;color:#888}' +
    '#ai-sheet ol.st li.now{background:#770f00;color:#fff;font-weight:700}#ai-sheet ol.st li.ok{background:#e9dcd6;color:#770f00}' +
    '#ai-sheet .msg{font-size:14.5px;line-height:1.6;margin:0 0 14px}' +
    '#ai-sheet .msg .sh{display:inline-block;border:1px solid #ccc;border-radius:5px;padding:0 6px;font-size:13px}' +
    '#ai-sheet .bt{display:flex;gap:10px}' +
    '#ai-sheet .bt button,#ai-sheet .bt a{flex:1;border:0;border-radius:10px;padding:13px;font-size:15px;font-weight:700;cursor:pointer;text-align:center;text-decoration:none}' +
    '#ai-sheet .go{background:#770f00;color:#fff}#ai-sheet .later{background:#f2efea;color:#555}' +
    '#ai-mini{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9998;background:#770f00;color:#fff;border:0;border-radius:999px;padding:10px 16px;font-size:13.5px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;display:none;font-family:inherit}' +
    '#ai-mini.on{display:block}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* 지금 어느 단계인가 */
  function step() {
    if (isAndroid && !isChrome) return 1;   /* 카카오톡 · 네이버 앱 안 브라우저 등 → 크롬으로 열기부터 */
    return 2;
  }
  function chromeLink() {
    return 'intent://' + location.host + location.pathname + location.search + '#Intent;scheme=https;package=com.android.chrome;end';
  }
  function body(done) {
    var h = '<div class="hd"><img src="/icons/icon-192.png" alt=""><div><b>JS studio 앱으로 설치</b><span>홈 화면에서 한 번에 열려요</span></div></div>';
    if (isIOS) {
      if (!isIOSSafari) return h + '<p class="msg" style="margin-top:16px">아이폰은 <b>사파리</b>에서만 설치할 수 있어요. 이 주소를 사파리로 열어 주세요.</p><div class="bt"><button class="later" data-ai="later">나중에</button></div>';
      return h + '<p class="msg" style="margin-top:16px">아래 <span class="sh">공유 ⬆︎</span> 단추를 누른 뒤 <b>「홈 화면에 추가」</b>를 눌러 주세요.</p><div class="bt"><button class="later" data-ai="later">나중에</button><button class="go" data-ai="ok">알겠어요</button></div>';
    }
    var s = done ? 3 : step();
    var li = ['① 크롬으로 열기', '② 설치', '③ 완료'].map(function (t, i) { return '<li class="' + (i + 1 === s ? 'now' : i + 1 < s ? 'ok' : '') + '">' + t + '</li>'; }).join('');
    h += '<ol class="st">' + li + '</ol>';
    if (s === 3) return h + '<p class="msg">설치됐어요! 홈 화면의 <b>JS studio</b> 아이콘으로 열어 보세요.</p><div class="bt"><button class="go" data-ai="close">닫기</button></div>';
    if (s === 1) return h + '<p class="msg">지금 브라우저에서는 설치가 안 돼요. <b>크롬</b>으로 열어 주세요.</p><div class="bt"><button class="later" data-ai="later">나중에</button><a class="go" href="' + chromeLink() + '">크롬으로 열기</a></div>';
    if (deferred) return h + '<p class="msg">아래 <b>설치</b>를 누르면 홈 화면에 앱이 생겨요.</p><div class="bt"><button class="later" data-ai="later">나중에</button><button class="go" data-ai="install">설치</button></div>';
    return h + '<p class="msg">크롬 오른쪽 위 <span class="sh">⋮</span> 메뉴에서 <b>「앱 설치」</b> 또는 <b>「홈 화면에 추가」</b>를 눌러 주세요.</p><div class="bt"><button class="later" data-ai="later">나중에</button></div>';
  }
  function build() {
    if (sheet) return;
    sheet = document.createElement('div'); sheet.id = 'ai-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '앱으로 설치');
    mini = document.createElement('button'); mini.id = 'ai-mini'; mini.type = 'button'; mini.textContent = '📲 앱으로 설치';
    document.body.appendChild(sheet); document.body.appendChild(mini);
    mini.onclick = function () { open(); };
    sheet.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-ai'); if (!a) return;
      if (a === 'later') { set(K_LATER, '1'); close(true); }
      if (a === 'ok' || a === 'close') close(a === 'ok');
      if (a === 'install' && deferred) {
        deferred.prompt();
        deferred.userChoice.then(function (c) { if (c.outcome === 'accepted') { set(K_DONE, '1'); deferred = null; sheet.innerHTML = body(true); } });
      }
    });
  }
  function open() { build(); sheet.innerHTML = body(false); mini.classList.remove('on'); requestAnimationFrame(function () { sheet.classList.add('on'); }); }
  function close(keepMini) { sheet.classList.remove('on'); if (keepMini && !get(K_DONE)) mini.classList.add('on'); }
  function showMini() { build(); mini.classList.add('on'); }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    var wasDone = !!get(K_DONE);
    if (wasDone) { try { localStorage.removeItem(K_DONE); } catch (x) {} }   /* 앱을 지웠다 = 다시 설치 가능 */
    if (sheet && sheet.classList.contains('on')) { sheet.innerHTML = body(false); return; }
    if (document.readyState === 'loading') return;
    if (!isAndroid && !isIOS) { showMini(); return; }   /* 컴퓨터 크롬: 작은 단추만 */
    if (wasDone) start();   /* 폰: 예전에 설치했다가 지운 경우, 처음처럼 안내 */
    else if (!sheet || !sheet.classList.contains('on')) showMini();
  });
  window.addEventListener('appinstalled', function () {
    set(K_DONE, '1'); deferred = null;
    if (sheet && sheet.classList.contains('on')) sheet.innerHTML = body(true); else if (mini) mini.classList.remove('on');
  });

  function start() {
    var mobile = isAndroid || isIOS;
    if (!mobile) { if (deferred) showMini(); return; }
    if (get(K_DONE)) return;   /* 설치돼 있으면 조용히 — 지웠다면 크롬 신호가 와서 다시 부릅니다 */
    if (opened) return; opened = true;
    var home = /(^\/$|\/index\.html$)/.test(location.pathname);
    if (get(K_LATER) || !home) { showMini(); return; }
    setTimeout(open, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
