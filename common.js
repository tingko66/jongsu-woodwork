/* ==========================================================
   공통 부품: 상단 메뉴, 왼쪽 메뉴, 연락처, 바닥글
   ▶ 공방 이름, 연락처, 메뉴 이름은 여기 한 곳만 고치면
     모든 페이지에 한꺼번에 바뀌어요.
   ========================================================== */

// 1) 내 공방 정보 (지금은 예시 값이에요. 내 정보로 바꾸세요)
const SITE = {
  brand: 'JS studio',              // 로고 글자
  logoFont: 'Montserrat',          // 로고 JS 글자 폰트
  name: 'JS studio',
  tel: '000-0000-0000',
  fax: '000-0000-0000',
  email: 'hello@example.com',
  owner: '홍길동',
  bizNo: '000-00-00000',
  academyNo: '0000호',
  address: '내 공방 주소를 적어 주세요',
  cafe: '#',                        // 카페 주소
};

// 2) 메뉴 구조 (원본 사이트와 같은 순서)
//    [보이는 이름, 파일 이름, 하위 메뉴]
const MENU = [
  ['소개', 'about.html', [
    ['공방 소개', 'about.html'],
    ['위치', 'location.html'],
  ]],
  ['아카데미', 'academy.html', [
    ['프로그램', 'academy.html'],
    ['국비 과정', 'gov.html', [
      ['가구제작산업기사 과정평가형', 'course-regular.html'],
      ['산업구조변화대응 특화훈련', 'course-sandaetuk.html'],
      ['짜맞춤가구 기초과정', 'course-basic.html'],
      ['짜맞춤가구 실무과정', 'course-practical.html'],
      ['CNC 가구제작과정', 'course-cnc.html'],
      ['가구모델링 입문과정', 'course-modeling.html'],
    ]],
    ['일반 과정', 'course-design.html', [
      ['디자인 가구 제작반', 'course-design.html'],
    ]],
    ['시설', 'facility-guide.html', [
      ['이용안내', 'facility-guide.html'],
      ['장비', 'facility-equipment.html'],
    ]],
  ]],
  ['메이커스페이스', 'maker.html', [
    ['시설 이용 안내', 'maker.html'],
    ['목공 장비', 'maker-wood.html'],
    ['CNC', 'maker-cnc.html'],
    ['레이저', 'maker-laser.html'],
    ['작품사진', 'maker-gallery.html'],
  ]],
  ['문의', 'contact.html', []],
];

/* ---------- 아래는 화면을 그려 주는 부분 (고칠 필요 없음) ---------- */
const here = location.pathname.split('/').pop() || 'index.html';
const contains = (item) => item[1] === here || (item[2] || []).some(contains);

// 로고 (시안 C: 테이블 위의 JS). logo/logo-c-mark.svg 와 같은 그림이에요.
// 페이지 안에 바로 그려야 웹 폰트(Montserrat)가 적용돼요.
function logoSvg() {
  const f = `'${SITE.logoFont}', 'Century Gothic', Arial, sans-serif`;
  return `<svg viewBox="36 14 148 84" role="img" aria-label="${SITE.brand} 로고">
    <text x="110" y="54" text-anchor="middle" font-family="${f}" font-weight="600" font-size="46" fill="#770f00" letter-spacing="2">JS</text>
    <rect x="40" y="60" width="140" height="7" rx="2" fill="#a0673a"/>
    <g stroke="#a0673a" stroke-width="5" stroke-linecap="round"><path d="M54 67 L48 92"/><path d="M166 67 L172 92"/></g>
    <text x="110" y="91" text-anchor="middle" font-family="${f}" font-weight="600" font-size="17" fill="#3a2a22" letter-spacing="3">studio</text>
  </svg>`;
}

function buildHeader() {
  const li = MENU.map(m => {
    const subs = m[2].map(s => `<a href="${s[1]}">${s[0]}</a>`).join('');
    return `<li class="${contains(m) ? 'on' : ''}"><a href="${m[1]}">${m[0]}</a>${subs ? `<div class="sub">${subs}</div>` : ''}</li>`;
  }).join('');
  return `<header class="site-header"><div class="in">
    <a class="logo" href="index.html">${logoSvg()}</a>
    <ul class="gnb">${li}</ul></div></header>`;
}

function buildAside() {
  const top = MENU.find(contains);
  if (!top || !top[2].length) return '';
  const html = top[2].map(s => {
    const kids = s[2] || [];
    const active = contains(s);
    const self = s[1] === here && !kids.some(k => k[1] === here);
    let cls = self ? 'on' : '';
    if (kids.length && active) cls = 'open';
    let out = `<a class="${cls}" href="${s[1]}">${s[0]}</a>`;
    if (kids.length && active) {
      out += `<div class="depth3">${kids.map(k => `<a class="${k[1] === here ? 'on' : ''}" href="${k[1]}">${k[0]}</a>`).join('')}</div>`;
    }
    return out;
  }).join('');
  return `<nav class="aside">${html}</nav>`;
}

function buildFooter() {
  const s = SITE;
  return `
  <section class="info">
    <div class="col"><p>${s.name}</p><div class="gap"></div>
      <p>TEL. ${s.tel}</p><p>FAX. ${s.fax}</p><p>EMAIL. ${s.email}</p></div>
    <div class="col"><p>상호: ${s.name}</p><p>대표자: ${s.owner}</p>
      <p>사업자 등록번호: ${s.bizNo}</p><p>학원등록번호: ${s.academyNo}</p><p>주소: ${s.address}</p></div>
    <div class="sns"><span class="sns-dot">IG</span><span class="sns-dot">YT</span><span class="sns-dot">N</span><span class="sns-dot">f</span></div>
  </section>
  <footer class="site-footer"><div class="in">
    <div>
      <p>${s.name}</p>
      <p>TEL. ${s.tel} &nbsp;|&nbsp; FAX. ${s.fax} &nbsp;|&nbsp; EMAIL. ${s.email}</p>
      <p>상호: ${s.name} &nbsp;|&nbsp; 대표자: ${s.owner} &nbsp;|&nbsp; 사업자 등록번호: ${s.bizNo} &nbsp;|&nbsp; 학원등록번호: ${s.academyNo}</p>
      <p>주소: ${s.address}</p>
      <p style="margin-top:14px">Copyright ⓒ 2026 ${s.brand} All rights reserved.</p>
      <p class="photo-credit">사진: <a href="https://unsplash.com/license" target="_blank" rel="noopener">Unsplash</a> 무료 참고 사진 — 내 작업 사진으로 바꿔 갈 예정입니다.</p>
    </div>
    <div class="sns-box">SNS 바로가기<div class="row"><span class="sns-dot">IG</span><span class="sns-dot">YT</span><span class="sns-dot">f</span></div></div>
  </div></footer>`;
}

// 페이지에 끼워 넣기
document.body.insertAdjacentHTML('afterbegin', buildHeader());
const layout = document.querySelector('.layout');
if (layout) layout.insertAdjacentHTML('afterbegin', buildAside());
document.body.insertAdjacentHTML('beforeend', buildFooter());
document.querySelectorAll('[data-site]').forEach(el => { el.textContent = SITE[el.dataset.site]; });
document.querySelectorAll('a[data-cafe]').forEach(el => { el.href = SITE.cafe; });

// 사진 슬라이드: <div class="slider" data-images="주소1, 주소2, ..."></div>
document.querySelectorAll('.slider').forEach(box => {
  const urls = box.dataset.images.split(',').map(s => s.trim()).filter(Boolean);
  box.innerHTML = `<div class="track">${urls.map(u => `<div class="slide" style="background-image:url('${u}')"></div>`).join('')}</div>
    <button class="prev" aria-label="이전">‹</button><button class="next" aria-label="다음">›</button>
    <div class="dots">${urls.map(() => '<span></span>').join('')}</div>`;
  const track = box.querySelector('.track'), dots = box.querySelectorAll('.dots span');
  let i = 0;
  const go = n => { i = (n + urls.length) % urls.length; track.style.transform = `translateX(-${i * 100}%)`; dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
  box.querySelector('.prev').onclick = () => go(i - 1);
  box.querySelector('.next').onclick = () => go(i + 1);
  go(0);
  if (urls.length > 1) setInterval(() => go(i + 1), 4000);
});

// 장비 카드: <div class="card" data-img="사진주소"><div class="desc">설명</div></div>
document.querySelectorAll('.card[data-img]').forEach(c => { c.style.backgroundImage = `url('${c.dataset.img}')`; });
