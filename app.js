/* ========= ДАНІ ========= */
const PROPS = [
  { id: 1, m: 'aframe', name: 'A-Frame «Сосновий берег»', type: 'A-Frame', zone: 'Лісова зона', rating: 4.9, guests: 4, m2: 65, beds: '1 спальня + лофт', wd: 3800, we: 4900, hol: 6200, dep: 3000, acc: '#1f7a5c', tags: ['Генератор/Starlink', 'Мангал-зона'], feats: ['Панорамні вікна', 'Тераса', 'Мангал', 'Wi‑Fi Starlink', 'Парковка на 2 авто'], desc: 'Дерев’яний A-Frame з панорамним склінням, лофтом-спальнею та терасою з мангалом. Швидкий інтернет Starlink і паркування на два авто.' },
  { id: 2, m: 'barn', name: 'Барнхаус «River House»', type: 'Барнхаус', zone: 'Біля води', rating: 4.95, guests: 6, m2: 110, beds: '2 спальні + вітальня', wd: 5500, we: 7200, hol: 9000, dep: 4000, acc: '#c2410c', tags: ['Басейн', 'Чан', 'Камін'], feats: ['Підігрівний басейн', 'Карпатський чан', 'Камін', 'Закритий двір 10 соток'], desc: 'Просторий барнхаус із підігрівним басейном, карпатським чаном і каміном. Закритий двір на 10 соток для відпочинку компанією.' },
  { id: 3, m: 'villa', name: 'Резиденція «Grand Villa»', type: 'Резиденція', zone: 'Приміська зона', rating: 4.97, guests: 12, m2: 240, beds: '4 спальні + банкетна зала', wd: 9500, we: 13500, hol: 16500, dep: 5000, acc: '#0b5fff', tags: ['Басейн', 'Баня/сауна', 'Мангал-зона', 'Генератор/Starlink'], feats: ['Великий басейн', 'Фінська сауна', 'Альтанка з тандиром', 'Генератор 15 кВт'], desc: 'Резиденція для великих свят: банкетна зала, великий басейн, фінська сауна, альтанка з тандиром і генератор 15 кВт.' }
];

const ADDONS = [
  { k: 'chan', n: 'Карпатський чан на дровах (розпалювання на 4 год)', p: 2000, only: 'Чан' },
  { k: 'sauna', n: 'Баня / фінська сауна (3 год)', p: 1500, only: 'Баня/сауна' },
  { k: 'bbq', n: 'Набір для барбекю (дрова, розпалювання, решітки)', p: 450 },
  { k: 'pet', n: 'Улюбленець до 10 кг (за весь період)', p: 500 },
  { k: 'late', n: 'Ранній заїзд з 11:00 або пізній виїзд до 16:00', half: 1 }
];

const DEFAULT_BOOKED = [
  { id: 'demo-1', pid: 1, rooms: ['all'], from: '2026-12-30', to: '2027-01-03', guestName: 'Демо-бронювання' },
  { id: 'demo-2', pid: 1, rooms: ['all'], from: '2026-12-12', to: '2026-12-14', guestName: 'Демо-бронювання' },
  { id: 'demo-3', pid: 2, rooms: ['all'], from: '2026-12-18', to: '2026-12-21', guestName: 'Демо-бронювання' },
  { id: 'demo-4', pid: 2, rooms: ['bed1'], from: '2026-12-31', to: '2027-01-02', guestName: 'Демо-бронювання' },
  { id: 'demo-5', pid: 3, rooms: ['master'], from: '2026-12-28', to: '2027-01-02', guestName: 'Демо-бронювання' },
  { id: 'demo-6', pid: 3, rooms: ['guest'], from: '2026-12-20', to: '2026-12-24', guestName: 'Демо-бронювання' }
];

const TG = 'RavoryPrince';

/* ========= УТИЛІТИ ТА СТАН ========= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const T = THREE;
const money = n => Math.round(n).toLocaleString('uk-UA') + '\u00a0₴';
const today = new Date().toISOString().slice(0, 10);

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch { /* ignore */ }
}

let BOOKED = loadJSON('khata_booked', DEFAULT_BOOKED);
let FAVS = new Set(loadJSON('khata_favs', []));

const S = {
  p: PROPS[0],
  mode: 'house',
  room: null,
  from: '2026-12-18',
  to: '2026-12-20',
  doll: false,
  up: false,
  night: false,
  wire: false,
  auto: false,
  onlyFavs: false,
  add: {}
};

let toastT;
const toast = t => {
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => e.classList.remove('on'), 2800);
};

const over = (b, f, t) => b.from < t && f < b.to;
const DOW = d => new Date(d + 'T12:00:00').getDay();
const addDay = (d, n) => {
  const x = new Date(d + 'T12:00:00');
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
};
const isHol = d => {
  const m = d.slice(5);
  return m >= '12-25' || m <= '01-02' || m === '01-07';
};
const isWe = d => [5, 6, 0].includes(DOW(d));
const dayPrice = (p, d) => (isHol(d) ? p.hol : isWe(d) ? p.we : p.wd);
const pl = n => (n % 10 === 1 && n !== 11 ? 'доба' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'доби' : 'діб');
const blk = (id, f, t, pid) => BOOKED.some(b => b.pid === (pid || S.p.id) && (id === 'all' || b.rooms.includes('all') || b.rooms.includes(id)) && over(b, f, t));
const roomFree = id => !blk(id, S.from, S.to);
const houseFree = () => !blk('all', S.from, S.to);

function nightsList() {
  const a = [];
  if (S.to > S.from) for (let d = S.from; d < S.to && a.length < 61; d = addDay(d, 1)) a.push(d);
  return a;
}

/* ========= ТЕМА (СВІТЛА / ТЕМНА) ========= */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  saveJSON('khata_theme', theme);
  const dark = theme === 'dark';
  const btn = $('#btnTheme');
  btn.setAttribute('aria-pressed', dark);
  btn.textContent = dark ? '☀️ Світла тема' : '🌙 Темна тема';
  if (typeof cur !== 'undefined' && cur) {
    cDay.set(dark ? 0x162033 : cur.sky);
  }
}

const initialTheme = loadJSON('khata_theme', null) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

$('#btnTheme').addEventListener('click', () => {
  const curTheme = document.documentElement.getAttribute('data-theme');
  applyTheme(curTheme === 'dark' ? 'light' : 'dark');
});

function updateBookingsBadge() {
  $('#bookingsCount').textContent = BOOKED.length;
}

/* ========= КАТАЛОГ ========= */
const SV = {
  aframe: `<svg viewBox="0 0 400 300" role="img" aria-label="A-Frame"><rect width="400" height="300" fill="#dbe9e0"/><rect y="238" width="400" height="62" fill="#9db98f"/><polygon points="110,238 200,60 290,238" fill="#3b2a1e"/><polygon points="150,238 200,120 250,238" fill="#a9d1e6" opacity=".85"/><path d="M200 120V238M175 180V238M225 180V238" stroke="#3b2a1e" stroke-width="3"/><rect x="95" y="232" width="210" height="12" fill="#8a6a48"/><g fill="#2f5d44"><polygon points="40,238 62,170 84,238"/><polygon points="320,238 345,150 370,238"/><polygon points="350,238 368,190 386,238"/></g></svg>`,
  barn: `<svg viewBox="0 0 400 300" role="img" aria-label="Барнхаус"><rect width="400" height="300" fill="#f2eadf"/><rect y="238" width="400" height="62" fill="#c9cfae"/><rect x="50" y="150" width="230" height="88" fill="#2b2f33"/><polygon points="38,152 165,96 292,152" fill="#20242a"/><rect x="62" y="166" width="140" height="60" fill="#e8c27a" opacity=".9"/><rect x="214" y="166" width="54" height="60" fill="#a9d1e6" opacity=".85"/><rect x="290" y="228" width="92" height="14" fill="#5fc3e0"/><circle cx="302" cy="214" r="12" fill="#6b4a2f"/></svg>`,
  villa: `<svg viewBox="0 0 400 300" role="img" aria-label="Резиденція"><rect width="400" height="300" fill="#dbe7f5"/><rect y="238" width="400" height="62" fill="#cfd9c6"/><rect x="60" y="150" width="230" height="88" fill="#ebe8e1"/><rect x="90" y="92" width="170" height="58" fill="#dedad0"/><rect x="50" y="84" width="200" height="8" fill="#20242a"/><rect x="50" y="146" width="250" height="7" fill="#20242a"/><rect x="72" y="162" width="190" height="64" fill="#9fc3df" opacity=".8"/><rect x="104" y="102" width="130" height="38" fill="#9fc3df" opacity=".8"/><rect x="300" y="226" width="86" height="16" fill="#5fc3e0"/></svg>`
};

$('#fl').innerHTML = '<option value="">Усі локації</option>' + [...new Set(PROPS.map(p => p.zone))].map(z => `<option>${z}</option>`).join('');
$('#ams').innerHTML = ['Басейн', 'Чан', 'Баня/сауна', 'Камін', 'Генератор/Starlink', 'Мангал-зона'].map(a => `<button type="button" class="chip" data-a="${a}" aria-pressed="false">${a}</button>`).join('');

function renderList() {
  const q = $('#fq').value.trim().toLowerCase();
  const z = $('#fl').value;
  const g = +$('#fg').value || 1;
  const sort = $('#fs').value;
  const am = $$('#ams [aria-pressed=true]').map(b => b.dataset.a);

  let a = PROPS.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.type.toLowerCase().includes(q) || p.zone.toLowerCase().includes(q);
    const matchZ = !z || p.zone === z;
    const matchG = p.guests >= g;
    const matchAm = am.every(x => p.tags.includes(x));
    const matchFav = !S.onlyFavs || FAVS.has(p.id);
    return matchQ && matchZ && matchG && matchAm && matchFav;
  });

  if (sort === 'price-asc') a = [...a].sort((x, y) => x.wd - y.wd);
  if (sort === 'price-desc') a = [...a].sort((x, y) => y.wd - x.wd);
  if (sort === 'rating') a = [...a].sort((x, y) => y.rating - x.rating);

  $('#list').innerHTML = a.map(p => {
    const f = !blk('all', S.from, S.to, p.id);
    const isFav = FAVS.has(p.id);
    return `<article class="pc" style="--acc:${p.acc}">
      <button class="fav-card-btn" type="button" data-fav="${p.id}" aria-pressed="${isFav}" aria-label="Додати ${p.name} в обране">${isFav ? '♥' : '♡'}</button>
      <a class="pc-link" href="#/p/${p.id}">
        <div class="im">${SV[p.m]}<span class="badge">3D Tour Available</span><span class="av ${f ? 'f' : 'b'}">${f ? 'Вільно на ваші дати' : 'Зайнято на ваші дати'}</span></div>
        <div class="pb">
          <div class="m" style="color:${p.acc};font-weight:700">${p.type} · ${p.zone}</div>
          <h3>${p.name}</h3>
          <div class="m">до ${p.guests} гостей · ${p.beds} · ${p.m2} м² · ★ ${p.rating}</div>
          <div class="tr"><div>Будні<b>${money(p.wd)}</b></div><div>Вихідні<b>${money(p.we)}</b></div><div>Свята<b>${money(p.hol)}</b></div></div>
          <div class="tags">${p.feats.slice(0, 4).map(x => `<span>${x}</span>`).join('')}</div>
          <div class="go" style="color:${p.acc}">Відкрити 3D-тур →</div>
        </div>
      </a>
    </article>`;
  }).join('') || '<p class="meta">За цими фільтрами нічого не знайдено. Змініть зручності або натисніть «Скинути фільтри».</p>';
}

$('#list').addEventListener('click', e => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  const id = +b.dataset.fav;
  if (FAVS.has(id)) FAVS.delete(id);
  else FAVS.add(id);
  saveJSON('khata_favs', [...FAVS]);
  renderList();
});

$('#ams').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  renderList();
});

$('#fFav').addEventListener('click', () => {
  S.onlyFavs = !S.onlyFavs;
  $('#fFav').setAttribute('aria-pressed', S.onlyFavs);
  $('#fFav').textContent = S.onlyFavs ? '♥ Тільки обране' : '♡ Обране';
  renderList();
});

$('#fReset').addEventListener('click', () => {
  $('#fq').value = '';
  $('#fl').value = '';
  $('#fg').value = 2;
  $('#ft').value = 'house';
  $('#fs').value = 'default';
  S.mode = 'house';
  S.onlyFavs = false;
  $('#fFav').setAttribute('aria-pressed', 'false');
  $('#fFav').textContent = '♡ Обране';
  $$('#ams .chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
  renderList();
});

$('#sf').addEventListener('input', e => {
  if (e.target.id === 'fa' && $('#fa').value) S.from = $('#fa').value;
  if (e.target.id === 'fb' && $('#fb').value) S.to = $('#fb').value;
  if (e.target.id === 'ft') S.mode = $('#ft').value;
  renderList();
});
$('#sf').addEventListener('submit', e => e.preventDefault());
$('#chk').addEventListener('click', () => {
  $('#sf').scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('#fa').focus({ preventScroll: true });
});
$('#fa').min = $('#fb').min = today;

function renderExtra() {
  const SVC = [
    ['🔥', 'Карпатський чан на дровах', 'Розпалювання на 4 години', '+2 000 ₴'],
    ['♨', 'Баня / фінська сауна', '3 години', '+1 500 ₴'],
    ['🍖', 'Набір для барбекю', 'Дрова/вугілля, розпалювання, решітки', '+450 ₴'],
    ['🐾', 'Проживання з улюбленцем', 'До 10 кг, за весь період', '+500 ₴'],
    ['⏰', 'Ранній заїзд з 11:00 / пізній виїзд до 16:00', 'За наявності вільного вікна', '+50% доби']
  ];
  const FAQ = [
    ['Як працює безконтактний заїзд?', 'Код від сейфа з ключами ми надсилаємо в день заїзду. Заселення можливе з 15:00 до 21:00.'],
    ['Що буде, якщо скасувати бронь пізніше за 5 діб?', 'Передоплата не повертається, але її можна перенести на інші дати.'],
    ['Коли повертається страховий депозит?', 'Протягом 3 годин після виїзду та огляду будинку, на вашу картку.'],
    ['Чи можна приїхати з улюбленцем?', 'Так, з тваринами до 10 кг. Це +500 ₴ за весь період проживання.'],
    ['Чи входять прибирання та білизна у вартість?', 'Так. Професійне прибирання після кожного гостя, свіжа білизна й рушники вже включені.'],
    ['Що робити, якщо вимкнули світло?', 'У кожному будинку є резервне живлення (генератор або EcoFlow) і стабільний інтернет.']
  ];
  $('#extra').innerHTML = `
    <section class="band b1"><div class="wrap"><h2>Як це працює</h2><div class="cols">${[
      ['1', 'Оберіть дім і дати', 'Календар зайнятості актуальний у реальному часі.'],
      ['2', 'Огляньте 3D-тур', 'Зайдіть у кожну кімнату ще до бронювання.'],
      ['3', 'Внесіть 30% передоплати', 'Решта при заселенні або за 24 години до заїзду.']
    ].map(([n, t, d]) => `<div class="tile"><div class="num">${n}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>
    <section class="band b4"><div class="wrap"><h2>Тарифи та знижки</h2><div class="sc"><table class="tb"><thead><tr><th>Будинок</th><th>Формат</th><th>Будні пн–чт</th><th>Вихідні пт–нд</th><th>Свята</th></tr></thead><tbody>${PROPS.map(p => `<tr><td><b>${p.name}</b></td><td>До ${p.guests} гостей · ${p.beds} · ${p.m2} м²</td><td>${money(p.wd)}</td><td>${money(p.we)}</td><td>${money(p.hol)}</td></tr>`).join('')}</tbody></table></div><p class="meta" style="margin-top:.9rem">Знижка за довге проживання: від 3 ночей у будні −10%, від 7 ночей −15%. Мінімум: у будні від 1 доби, у вихідні (пт–сб) від 2 діб. Святкові дати: 25.12–02.01 та 07.01.</p></div></section>
    <section class="band b2"><div class="wrap"><h2>Додаткові послуги</h2><div class="cols">${SVC.map(([i, n, d, pr]) => `<div class="tile"><div class="ic">${i}</div><h3>${n}</h3><p>${d}</p><div class="num" style="font-size:1.3rem;margin-top:.6rem">${pr}</div></div>`).join('')}</div></div></section>
    <section class="band b3"><div class="wrap"><h2>Заїзд, оплата та скасування</h2><div class="cols">${[
      ['15:00–21:00', 'Заїзд. Можливий безконтактний за кодом від сейфа'],
      ['до 12:00', 'Виїзд'],
      ['30%', 'Передоплата онлайн для фіксації дат'],
      ['3–5 тис. ₴', 'Страховий депозит, повертаємо за 3 години після огляду'],
      ['5 діб', 'Безкоштовне скасування. Пізніше передоплата переноситься']
    ].map(([n, d]) => `<div class="tile"><div class="num">${n}</div><p>${d}</p></div>`).join('')}</div></div></section>
    <section class="band b4"><div class="wrap"><h2>Довіра та правила дому</h2><div class="cols">${[
      ['⚡', 'Автономність', 'У кожному будинку резервне живлення (генератор або EcoFlow) і стабільний інтернет.'],
      ['🧼', 'Чистота', 'Професійне прибирання після кожного гостя, свіжа білизна та рушники входять у вартість.'],
      ['💬', 'Підтримка 24/7', 'Адміністратор на зв’язку в Telegram / Viber протягом усього відпочинку.'],
      ['🌙', 'Тиша після 22:00', 'Тихий режим на вулиці згідно із законом про тишу.'],
      ['🚭', 'Не палити в домі', 'Лише в спеціально відведеній зоні на терасі.'],
      ['🎆', 'Без піротехніки', 'Піротехніка й конфетті на території заборонені.']
    ].map(([i, t, d]) => `<div class="tile"><div class="ic">${i}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>
    <section class="band b1"><div class="wrap" style="max-width:820px"><h2>Часті запитання</h2>${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>`;
}
renderExtra();

/* ========= 3D-СЦЕНА ========= */
const gl = $('#gl');
const R = new T.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true;
R.shadowMap.type = T.PCFSoftShadowMap;
R.toneMapping = T.ACESFilmicToneMapping;
R.outputEncoding = T.sRGBEncoding;
gl.appendChild(R.domElement);

const scene = new T.Scene();
const cam = new T.PerspectiveCamera(38, 1, 0.1, 250);
const ctl = new T.OrbitControls(cam, R.domElement);
ctl.enableDamping = true;
ctl.maxPolarAngle = Math.PI * 0.49;
ctl.minDistance = 2;
ctl.maxDistance = 48;
ctl.autoRotateSpeed = 1.2;
cam.position.set(19, 11, 21);
ctl.target.set(2, 2.5, 0);

new ResizeObserver(() => {
  const w = gl.clientWidth;
  const h = gl.clientHeight;
  if (w && h) {
    R.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
}).observe(gl);

const allMats = [];
const M = (c, o) => {
  const mat = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o || {}));
  if (!mat.transparent) allMats.push(mat);
  return mat;
};

const wallM = M(0xece8e0);
const floorM = M(0xcaa77c, { roughness: 0.6 });
const floor2M = M(0xd6b88f, { roughness: 0.6 });
const darkM = M(0x1f2430, { roughness: 0.5, metalness: 0.3 });
const woodM = M(0x7a5a3c);
const whiteM = M(0xf7f7f5);
const glassM = M(0xb8dcef, { transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
const lampM = M(0xffe2b0, { emissive: 0xffc66d, emissiveIntensity: 0 });
const waterM = M(0x4fc3e0, { roughness: 0.1, metalness: 0.1, emissive: 0x0e7ea0, emissiveIntensity: 0.15 });
const stoneM = M(0xd9d6cf);
const grassM = M(0xcfd9c6);
const fabM = M(0x7c8a99);
const fabM2 = M(0xb9a894);

const G0 = new T.Group();
const G2 = new T.Group();
const RF = new T.Group();
scene.add(G0, G2, RF);

const gridHelper = new T.GridHelper(56, 28, 0x3b82f6, 0x3b82f6);
gridHelper.position.y = 0.02;
gridHelper.visible = false;
scene.add(gridHelper);

function box(w, h, d, x, y, z, m, g, sh) {
  const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z);
  if (sh !== 0) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
  (g || G0).add(o);
  return o;
}

function cyl(r, h, x, y, z, m, g, s) {
  const o = new T.Mesh(new T.CylinderGeometry(r, r, h, s || 16), m);
  o.position.set(x, y, z);
  o.castShadow = true;
  (g || G0).add(o);
  return o;
}

function wall(g, x1, z1, x2, z2, y0, h, gap) {
  const hz = z1 === z2;
  const L = hz ? x2 - x1 : z2 - z1;
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const t = 0.2;
  const seg = (a, b, yy, hh) => {
    if (b - a < 0.01) return;
    const c = (a + b) / 2 - L / 2;
    box(hz ? b - a : t, hh, hz ? t : b - a, hz ? cx + c : cx, yy + hh / 2, hz ? cz : cz + c, wallM, g);
  };
  if (!gap) return seg(0, L, y0, h);
  seg(0, gap[0], y0, h);
  seg(gap[0] + gap[1], L, y0, h);
  seg(gap[0], gap[0] + gap[1], y0 + 2.2, h - 2.2);
}

function glassWall(g, x1, z1, x2, z2, y0, h) {
  const hz = z1 === z2;
  const L = hz ? x2 - x1 : z2 - z1;
  const n = Math.round(L / 2);
  box(hz ? L : 0.04, h, hz ? 0.04 : L, (x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2, glassM, g, 0);
  for (let i = 0; i <= n; i++) {
    const p = (i * L) / n;
    box(hz ? 0.09 : 0.12, h, hz ? 0.12 : 0.09, hz ? x1 + p : x1, y0 + h / 2, hz ? z1 : z1 + p, darkM, g);
  }
  box(hz ? L : 0.12, 0.1, hz ? 0.12 : L, (x1 + x2) / 2, y0 + 0.05, (z1 + z2) / 2, darkM, g);
  box(hz ? L : 0.12, 0.1, hz ? 0.12 : L, (x1 + x2) / 2, y0 + h - 0.05, (z1 + z2) / 2, darkM, g);
}

/* земля та двір */
{
  const o = new T.Mesh(new T.CircleGeometry(70, 48), grassM);
  o.rotation.x = -Math.PI / 2;
  o.position.y = -0.01;
  o.receiveShadow = true;
  scene.add(o);
}
const n0 = scene.children.length;
box(9, 0.1, 9.2, 8.5, 0.05, 0, M(0xa88460, { roughness: 0.7 }), scene);
box(7.6, 0.14, 4.6, 9, 0.07, 0, stoneM, scene);
box(7, 0.03, 4, 9, 0.15, 0, waterM, scene);
box(2, 0.06, 14, -1, 0.03, -14, M(0xbfc3c7), scene);
[-1, 1].forEach((s, i) => { box(0.8, 0.14, 2, 7 + i * 3, 0.2, 3.6 * s * 0.6 + 0.2, whiteM, scene); });
for (let i = 0; i < 14; i++) {
  const a = i * 0.9 + 0.3;
  const r = 20 + (i % 4) * 5;
  const x = Math.cos(a) * r;
  const z = Math.sin(a) * r - 6;
  cyl(0.25, 2, x, 1, z, woodM, scene, 8);
  [0, 1, 2].forEach(k => {
    const c = new T.Mesh(new T.ConeGeometry(2 - k * 0.5, 2.4, 10), M(0x2f5d44));
    c.position.set(x, 2.8 + k * 1.3, z);
    c.castShadow = true;
    scene.add(c);
  });
}
/* оболонка: 1 поверх */
box(12.4, 0.2, 9.4, -2, 0, 0, floorM);
wall(G0, -8, -4.5, 4, -4.5, 0.1, 3);
wall(G0, -8, -4.5, -8, 4.5, 0.1, 3);
wall(G0, 0, -4.5, 0, 4.5, 0.1, 3, [2, 4]);
glassWall(G0, -8, 4.5, 4, 4.5, 0.1, 3);
glassWall(G0, 4, -4.5, 4, 4.5, 0.1, 3);
/* 2 поверх */
box(12.4, 0.2, 9.4, -2, 3.2, 0, floor2M, G2);
wall(G2, -8, -4.5, 4, -4.5, 3.3, 3);
wall(G2, -8, -4.5, -8, 4.5, 3.3, 3);
wall(G2, 4, -4.5, 4, 4.5, 3.3, 3);
wall(G2, -2, -4.5, -2, 4.5, 3.3, 3, [1, 1.1]);
wall(G2, 0, -4.5, 0, 4.5, 3.3, 3, [1, 1.1]);
glassWall(G2, -8, 4.5, 4, 4.5, 3.3, 3);
/* дах */
box(13.6, 0.3, 10.6, -2, 6.45, 0.5, whiteM, RF);
box(13.6, 0.12, 10.6, -2, 6.25, 0.5, woodM, RF);
/* меблі */
box(3.4, 0.5, 1, -4.2, 0.4, -2.7, fabM);
box(3.4, 0.7, 0.25, -4.2, 0.9, -3.2, fabM);
box(0.3, 0.6, 1, -5.7, 0.65, -2.7, fabM);
box(0.3, 0.6, 1, -2.7, 0.65, -2.7, fabM);
box(3.6, 0.02, 2.6, -4.2, 0.11, -1.2, fabM2, G0, 0);
box(1.6, 0.35, 0.8, -4.2, 0.3, -1.2, woodM);
box(0.9, 0.8, 0.9, -6.8, 0.5, 0.4, fabM2);
box(0.9, 0.8, 0.9, -6.8, 0.5, 2, fabM2);
box(2.4, 0.06, 1, -3.5, 0.78, 2.6, woodM);
[[-4.5, 2.2], [-2.5, 2.2], [-4.5, 3], [-2.5, 3]].forEach(([x, z]) => box(0.4, 0.5, 0.4, x, 0.4, z, darkM));
box(0.1, 1.2, 2.2, -7.85, 0.8, -1, darkM);
box(0.05, 0.8, 1.6, -7.78, 0.7, -1, lampM);
box(0.3, 1.6, 0.3, -6.4, 0.9, -3.9, darkM);
cyl(0.22, 0.3, -6.4, 1.8, -3.9, lampM);
box(2.7, 0.95, 1.1, 2, 0.58, 0.8, whiteM);
box(2.8, 0.05, 1.2, 2, 1.08, 0.8, darkM);
[1.2, 2, 2.8].forEach(x => { cyl(0.2, 0.7, x, 0.45, 1.9, woodM); });
box(3.6, 0.95, 0.65, 2, 0.58, -4.1, darkM);
box(3.6, 0.9, 0.4, 2, 2.3, -4.25, whiteM);
box(3.4, 0.04, 0.3, 2, 1.7, -4.25, lampM);
[1.2, 2.8].forEach(x => { cyl(0.05, 0.9, x, 2.4, 0.8, darkM); cyl(0.2, 0.2, x, 1.9, 0.8, lampM); });
box(2.2, 0.4, 2, -6.6, 3.5, -0.5, woodM, G2);
box(2.1, 0.24, 1.9, -6.55, 3.82, -0.5, whiteM, G2);
box(1.4, 0.1, 1.95, -5.9, 3.99, -0.5, fabM, G2);
[-1.1, 0.1].forEach(z => box(0.5, 0.15, 0.6, -7.4, 3.98, z, whiteM, G2));
box(0.15, 1.2, 2.4, -7.75, 4.1, -0.5, darkM, G2);
[-1.9, 0.9].forEach(z => { box(0.5, 0.45, 0.5, -7.5, 3.55, z, woodM, G2); cyl(0.1, 0.2, -7.5, 4, z, lampM, G2); });
box(2.4, 2.5, 0.6, -4.2, 4.55, -4.1, woodM, G2);
box(3.4, 0.02, 2.6, -5.6, 3.31, -0.5, fabM2, G2, 0);
box(1.6, 0.6, 0.8, -1, 3.6, -4, whiteM, G2);
box(0.9, 0.85, 0.5, -1, 3.75, -2.4, whiteM, G2);
box(0.45, 0.4, 0.6, -0.55, 3.5, -1.2, whiteM, G2);
box(0.7, 0.8, 0.04, -1, 4.9, -4.4, glassM, G2, 0);
box(2, 0.4, 2.2, 1.8, 3.5, -3.2, woodM, G2);
box(1.9, 0.24, 2.1, 1.8, 3.82, -3.2, whiteM, G2);
box(2, 0.1, 1.3, 1.8, 3.99, -2.7, fabM2, G2);
[1.3, 2.3].forEach(x => box(0.55, 0.15, 0.4, x, 3.98, -4.1, whiteM, G2));
box(2.6, 0.8, 0.12, 1.8, 4.3, -4.4, darkM, G2);
box(1.4, 0.05, 0.6, 3.2, 4.05, 2.2, woodM, G2);
[2.6, 3.8].forEach(x => box(0.05, 0.75, 0.5, x, 3.7, 2.2, darkM, G2));
cyl(0.2, 0.5, 3.2, 3.6, 3.3, fabM, G2);
[[6.5, -8], [9.5, -8], [6.5, -6], [9.5, -6]].forEach(([x, z]) => box(0.2, 2.4, 0.2, x, 1.2, z, woodM, scene));
box(4.2, 0.2, 3.2, 8, 2.5, -7, darkM, scene);
box(1.8, 0.06, 1, 8, 0.85, -7, woodM, scene);
cyl(0.4, 0.8, 6.9, 0.4, -7.6, M(0xb5651d), scene);
box(3, 2.4, 2.6, 12.5, 1.2, -7, woodM, scene);
box(0.9, 1.9, 0.05, 12.5, 0.95, -5.68, darkM, scene);
const VILLA = scene.children.slice(n0);

/* освітлення */
const hemi = new T.HemisphereLight(0xffffff, 0xb8c4b0, 0.9);
const sun = new T.DirectionalLight(0xfff4e0, 1.1);
sun.position.set(14, 22, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 70 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.0004;
scene.add(hemi, sun);

const pls = [[-4, 2.4, 0, 1], [2, 2.4, 0.5, 1], [-5, 5.6, 0, 2], [2, 5.6, 0, 2], [-1, 5.6, -1, 2]].map(([x, y, z, f]) => {
  const l = new T.PointLight(0xffcf8a, 0, 10, 1.6);
  l.position.set(x, y, z);
  (f === 1 ? G0 : G2).add(l);
  return l;
});
const pool = new T.PointLight(0x39b6e6, 0, 10, 1.5);
pool.position.set(9, 0.8, 0);
scene.add(pool);

scene.background = new T.Color(0xdfe9f2);
scene.fog = new T.Fog(0xdfe9f2, 60, 130);
const cDay = new T.Color(0xdfe9f2);
const cNight = new T.Color(0x0b1328);
let tod = 0;

/* ---------- моделі будинків ---------- */
const MODELS = {};
const rr = (n, fl, b, m2, bed, am, hs, cm, o) => ({ n, fl, b, m2, bed, am, hs, cam: cm, ...o });
const lamp = (g, x, y, z) => cyl(0.1, 0.2, x, y, z, lampM, g);
const light = (g, x, y, z) => {
  const l = new T.PointLight(0xffcf8a, 0, 10, 1.6);
  l.position.set(x, y, z);
  g.add(l);
  pls.push(l);
};

function tree(x, z, sc, g) {
  cyl(0.22 * sc, 1.6 * sc, x, 0.8 * sc, z, woodM, g, 8);
  [0, 1, 2].forEach(k => {
    const c = new T.Mesh(new T.ConeGeometry((1.9 - k * 0.5) * sc, 2.3 * sc, 10), M(0x2f5d44));
    c.position.set(x, (2.2 + k * 1.2) * sc, z);
    c.castShadow = true;
    g.add(c);
  });
}

function bed(g, x, y, z, w) {
  box(w, 0.4, 2.2, x, y + 0.2, z, woodM, g);
  box(w - 0.1, 0.24, 2.1, x, y + 0.52, z, whiteM, g);
  box(w - 0.2, 0.1, 1.3, x, y + 0.69, z + 0.5, fabM, g);
  [-1, 1].forEach(s => {
    box(0.55, 0.15, 0.4, x + s * w * 0.25, y + 0.68, z - 0.9, whiteM, g);
    box(0.45, 0.45, 0.45, x + s * (w / 2 + 0.35), y + 0.22, z - 0.9, woodM, g);
    lamp(g, x + s * (w / 2 + 0.35), y + 0.6, z - 0.9);
  });
  box(w + 0.1, 1, 0.12, x, y + 0.7, z - 1.15, darkM, g);
}

MODELS.villa = {
  all: VILLA, up: G2, roof: RF, g0: G0, g2: G2, f2: 1, y1: 0.12, sky: 0xdfe9f2, grass: 0xcfd9c6, pl: [9, 0.8, 0], ov: { p: [19, 11, 21], t: [2, 2.5, 0] },
  rooms: {
    living: rr('Вітальня-банкетна зала', 1, [-8, 0, -4.5, 4.5], 62, 'Диван-трансформер', ['Камін', 'Панорамні вікна', 'Банкетний стіл на 12'], [-4, 2.3, 0.5], [[-4, 2.3, 12.5], [-4, 1.3, 0]]),
    kitchen: rr('Кухня-острів', 1, [0, 4, -4.5, 4.5], 36, '—', ['Острів на 3 місця', 'Техніка', 'Вихід на терасу'], [2, 2.3, 0.5], [[2, 2.3, 12.5], [2, 1.3, 0]]),
    master: rr('Master Suite', 2, [-8, -2, -4.5, 4.5], 34, 'King size 200×200', ['Гардероб', 'Панорамний вид', 'Wi‑Fi'], [-5, 5.6, 0], [[-5, 6, 12.5], [-5, 4.4, 0]], { bk: 1, share: 0.3 }),
    bath: rr('Ванна кімната', 2, [-2, 0, -4.5, 4.5], 18, '—', ['Окрема ванна', 'Теплі підлоги'], [-1, 5.6, 0], [[-1, 5.8, 12.5], [-1, 4.4, 0]]),
    guest: rr('Гостьова спальня', 2, [0, 4, -4.5, 4.5], 30, 'Queen size 160×200', ['Робочий стіл', 'Панорамний вид'], [2, 5.6, 0], [[2, 6, 12.5], [2, 4.4, 0]], { bk: 1, share: 0.22 }),
    pool: rr('Тераса з басейном', 1, null, 80, '—', ['Великий басейн', 'Альтанка з тандиром', 'Фінська сауна'], [9, 1.6, 0], [[16, 4.5, 11], [8.5, 0.4, 0]], { sn: 'Басейн' })
  }
};

{
  /* A-Frame */
  const g0 = new T.Group(), g2 = new T.Group(), rf = new T.Group(), dk = M(0x3b2a1e), sh = new T.Shape();
  scene.add(g0, g2, rf);
  sh.moveTo(-3.5, 0); sh.lineTo(3.5, 0); sh.lineTo(0, 7);
  const bk = new T.Mesh(new T.ShapeGeometry(sh), M(0x6a4a2e, { side: T.DoubleSide }));
  bk.position.set(0, 0.2, -4.6); g0.add(bk);
  const fr = new T.Mesh(new T.ShapeGeometry(sh), M(0xb8dcef, { transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, roughness: 0.05 }));
  fr.position.set(0, 0.2, 4.6); g0.add(fr);
  [-2.4, -1.2, 0, 1.2, 2.4].forEach(x => { const h = 7 * (1 - Math.abs(x) / 3.5); box(0.1, h, 0.1, x, 0.2 + h / 2, 4.6, dk, g0); });
  box(4.8, 0.1, 0.1, 0, 3.5, 4.6, dk, g0);
  const L = Math.hypot(3.5, 7), a = Math.atan2(7, 3.5);
  [-1, 1].forEach(s => { box(L, 0.22, 9.4, s * 1.75, 3.7, 0, dk, rf).rotation.z = -s * a; });
  box(7.6, 0.2, 9.4, 0, 0.1, 0, floorM, g0);
  box(3.6, 0.2, 4.2, 0, 3.2, -2, floor2M, g2);
  bed(g2, 0, 3.3, -3, 1.9);
  box(3.4, 0.9, 0.05, 0, 3.75, 0.1, glassM, g2, 0);
  box(2.8, 0.5, 1, -0.3, 0.45, -1.2, fabM, g0);
  box(2.8, 0.7, 0.25, -0.3, 0.85, -1.75, fabM, g0);
  box(3, 0.02, 2.2, -0.3, 0.21, 0.1, fabM2, g0, 0);
  box(1.2, 0.3, 0.7, -0.3, 0.35, 0.1, woodM, g0);
  box(1.4, 0.06, 0.8, 2, 0.78, 1.8, woodM, g0);
  [[1.3, 1.8], [2.7, 1.8]].forEach(([x, z]) => box(0.45, 0.45, 0.45, x, 0.45, z, darkM, g0));
  box(1.6, 0.95, 0.6, 2.4, 0.68, -3.7, darkM, g0);
  box(9, 0.2, 4.8, 0, 0.1, 7, M(0x8a6a48), g0);
  cyl(0.7, 0.3, 2.6, 0.35, 7.4, stoneM, g0, 20);
  cyl(0.5, 0.05, 2.6, 0.52, 7.4, lampM, g0, 20);
  box(0.9, 0.7, 0.5, -3, 0.55, 7.2, darkM, g0);
  [[-1, 6.2], [1, 6.2]].forEach(([x, z]) => box(0.8, 0.6, 0.8, x, 0.5, z, fabM2, g0));
  cyl(0.03, 2.2, -3.6, 1.3, 5.6, darkM, g0);
  cyl(0.45, 0.05, -3.6, 2.4, 5.6, whiteM, g0).rotation.x = 0.9;
  [-3, 3].forEach(x => { box(1.9, 0.7, 4.2, x, 0.5, 13.5, M(0x3d4651), g0); box(1.7, 0.6, 2.2, x, 1.1, 13.2, M(0x9bb4c9), g0); });
  [[-9, -3], [9, -5], [-8, 6], [10, 4], [-12, -9], [13, -8], [-6, -11], [7, -12]].forEach(([x, z]) => tree(x, z, 1.2 + ((x * z) % 5) / 20, g0));
  light(g0, 0, 2.6, 0.5); light(g2, 0, 4.6, -2.5);
  MODELS.aframe = {
    all: [g0, g2, rf], up: g2, roof: rf, g0, g2, y1: 0.22, sky: 0xe3eee6, grass: 0xc6d4be, pl: [2.6, 0.8, 7.4], ov: { p: [15, 8, 22], t: [0, 2.5, 2] },
    rooms: {
      living: rr('Вітальня-кухня', 1, [-3, 3, -4, 4], 35, 'Диван-розкладачка', ['Панорамне скління', 'Wi‑Fi Starlink'], [0, 2.2, 1], [[0, 2.4, 13], [0, 1.4, 0]]),
      loft: rr('Лофт-спальня', 2, [-1.8, 1.8, -4.1, 0.1], 24, 'King size 180×200', ['Вікно на сосни', 'Скляне огородження'], [0, 4.7, -2], [[0, 5, 13], [0, 3.9, -1]]),
      terrace: rr('Тераса з мангалом', 1, null, 40, '—', ['Мангал', 'Вогнище'], [0, 1.6, 7], [[9, 3.5, 16], [0, 0.6, 6]], { sn: 'Тераса' })
    }
  };
}

{
  /* Barnhouse */
  const g0 = new T.Group(), g2 = new T.Group(), rf = new T.Group(), cl = M(0x2b2f33), rm = M(0x20242a, { metalness: 0.4, roughness: 0.5 }), gs = new T.Shape();
  scene.add(g0, g2, rf);
  box(14.4, 0.2, 8.4, -2, 0.1, 0, floorM, g0);
  box(14, 3.6, 0.2, -2, 2, -4, cl, g0);
  box(0.2, 3.2, 8, -9, 1.8, 0, cl, g0);
  box(14, 0.5, 0.2, -2, 3.55, 4, cl, g0);
  glassWall(g0, -9, 4, 5, 4, 0.2, 3.1);
  glassWall(g0, 5, -4, 5, 4, 0.2, 3.1);
  wall(g0, -2, -4, -2, 4, 0.2, 3.1, [1, 1.2]);
  wall(g0, 1.5, -4, 1.5, 4, 0.2, 3.1, [1, 1.2]);
  [-1, 1].forEach(s => { box(15, 0.22, 5.3, -2, 4.4, s * 2.4, rm, rf).rotation.x = s * 0.43; });
  gs.moveTo(-4.8, 3.3); gs.lineTo(4.8, 3.3); gs.lineTo(0, 5.5);
  [-9.1, 5.1].forEach(x => {
    const m = new T.Mesh(new T.ShapeGeometry(gs), M(0x2b2f33, { side: T.DoubleSide }));
    m.rotation.y = Math.PI / 2; m.position.x = x; rf.add(m);
  });
  box(0.3, 1.4, 2, -8.8, 0.9, -1, darkM, g0);
  box(0.05, 0.7, 1.4, -8.62, 0.8, -1, lampM, g0);
  box(3, 0.5, 1, -5.5, 0.45, -1.2, fabM, g0);
  box(3, 0.7, 0.25, -5.5, 0.9, -1.75, fabM, g0);
  box(3.4, 0.02, 2.4, -5.5, 0.21, 0.2, fabM2, g0, 0);
  box(1.4, 0.35, 0.7, -5.5, 0.4, 0.3, woodM, g0);
  box(2.6, 0.95, 1, -5, 0.68, 2.6, whiteM, g0);
  box(2.7, 0.05, 1.1, -5, 1.18, 2.6, darkM, g0);
  [-5.8, -5, -4.2].forEach(x => cyl(0.2, 0.7, x, 0.55, 3.5, woodM, g0));
  box(3.4, 0.95, 0.6, -6.5, 0.68, -3.6, darkM, g0);
  bed(g0, -0.25, 0.2, -2.6, 2);
  bed(g0, 3.25, 0.2, -2.6, 2);
  box(1, 2.2, 0.5, 0.9, 1.3, -3.6, woodM, g0);
  box(8.4, 0.1, 8.4, 9.4, 0.05, 0, M(0xa88460, { roughness: 0.7 }), g0);
  box(5.4, 0.14, 3.4, 10.5, 0.07, -1, stoneM, g0);
  box(4.8, 0.03, 2.8, 10.5, 0.15, -1, waterM, g0);
  cyl(1, 0.9, 7.6, 0.5, 2.8, M(0x6b4a2f), g0, 24);
  cyl(0.85, 0.03, 7.6, 0.96, 2.8, waterM, g0, 24);
  [0, 1].forEach(i => box(0.8, 0.15, 2, 10 + i * 1.8, 0.25, 2.9, whiteM, g0));
  [[-12, -8], [-12, 6], [16, -8], [16, 8], [-4, -10], [6, -10], [0, 11], [-9, 10]].forEach(([x, z]) => tree(x, z, 1.3, g0));
  light(g0, -5.5, 2.4, 0.5); light(g0, -0.25, 2.4, 0); light(g0, 3.25, 2.4, 0);
  MODELS.barn = {
    all: [g0, g2, rf], up: g2, roof: rf, g0, g2, y1: 0.22, sky: 0xf2eadf, grass: 0xd2d6bf, pl: [10, 0.9, -1], ov: { p: [22, 11, 22], t: [1, 2, 0] },
    rooms: {
      living: rr('Вітальня-кухня', 1, [-9, -2, -4, 4], 55, 'Диван', ['Камін', 'Кухня-острів'], [-5.5, 2.4, 0.5], [[-5.5, 2.4, 13.5], [-5.5, 1.4, 0]]),
      bed1: rr('Спальня 1', 1, [-2, 1.5, -4, 4], 28, 'Double 160×200', ['Вид на двір', 'Гардероб'], [-0.25, 2.4, 0.5], [[-0.25, 2.4, 13], [-0.25, 1.4, 0]], { bk: 1, share: 0.4 }),
      bed2: rr('Спальня 2', 1, [1.5, 5, -4, 4], 28, 'Double 160×200', ['Вид на терасу'], [3.25, 2.4, 0.5], [[3.25, 2.4, 13], [3.25, 1.4, 0]], { bk: 1, share: 0.35 }),
      pool: rr('Басейн і чан', 1, null, 90, '—', ['Підігрівний басейн', 'Карпатський чан'], [10, 1.6, -1], [[18, 4.5, 11], [10, 0.4, 0]], { sn: 'Басейн і чан' })
    }
  };
}

let ROOMS = {}, bookable = [], cur, PRE = {}, fly = null;
const HL = {};

function roomState(id) {
  const r = ROOMS[id];
  if (r.bk) return roomFree(id) ? 'f' : 'b';
  if (!r.b) return 'n';
  return S.mode === 'house' ? (houseFree() ? 'f' : 'b') : 'n';
}

function paint() {
  Object.entries(HL).forEach(([id, m]) => {
    const s = roomState(id), sel = S.room === id;
    m.material.color.set(s === 'f' ? 0x22a06b : s === 'b' ? 0xe5484d : 0x6b7280);
    m.material.opacity = sel ? 0.62 : (s === 'n' ? 0.08 : 0.22);
  });
  $$('.hs').forEach(b => b.classList.toggle('on', b.dataset.id === S.room));
}

function setModel(key) {
  cur = MODELS[key];
  Object.values(MODELS).forEach(m => m.all.forEach(o => { o.visible = m === cur; }));
  Object.values(HL).forEach(m => m.parent.remove(m));
  Object.keys(HL).forEach(k => delete HL[k]);
  $('#hs').innerHTML = '';
  ROOMS = cur.rooms;
  bookable = Object.keys(ROOMS).filter(i => ROOMS[i].bk);
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  cDay.set(dark ? 0x162033 : cur.sky);
  grassM.color.set(cur.grass);
  pool.position.set(...cur.pl);

  Object.entries(ROOMS).forEach(([id, r]) => {
    if (r.b) {
      const [x1, x2, z1, z2] = r.b;
      const m = new T.Mesh(
        new T.PlaneGeometry(x2 - x1 - 0.3, z2 - z1 - 0.3),
        new T.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: 0.2, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set((x1 + x2) / 2, r.fl === 1 ? cur.y1 : 3.32, (z1 + z2) / 2);
      m.userData.id = id;
      (r.fl === 1 ? cur.g0 : cur.g2).add(m);
      HL[id] = m;
    }
    const b = document.createElement('button');
    b.className = 'hs';
    b.type = 'button';
    b.dataset.id = id;
    b.setAttribute('aria-label', r.n);
    b.innerHTML = '<span></span>';
    b.addEventListener('click', () => selectRoom(id));
    r.el = b;
    r.v = new T.Vector3(...r.hs);
    $('#hs').appendChild(b);
  });

  PRE = { all: { n: 'Загальний вид', p: cur.ov.p, t: cur.ov.t } };
  if (cur.f2) {
    PRE.f1 = { n: '1 поверх', p: [4, 3, 17], t: [-1, 1.4, 0] };
    PRE.f2 = { n: '2 поверх', p: [4, 8, 17], t: [-1, 4.6, 0] };
  }
  Object.entries(ROOMS).forEach(([id, r]) => { PRE[id] = { n: r.sn || r.n, p: r.cam[0], t: r.cam[1] }; });
  $('#cams').innerHTML = Object.entries(PRE).map(([k, p]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="false">${p.n}</button>`).join('');
}

function placeHS() {
  const w = gl.clientWidth, h = gl.clientHeight;
  Object.values(ROOMS).forEach(r => {
    const v = r.v.clone().project(cam);
    const hid = v.z > 1 || (r.fl === 2 && !cur.up.visible);
    r.el.style.display = hid ? 'none' : '';
    if (!hid) r.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px)`;
  });
}

ctl.addEventListener('start', () => { fly = null; });

function go(k) {
  const p = PRE[k];
  if (!p) return;
  fly = { p: new T.Vector3(...p.p), t: new T.Vector3(...p.t) };
  if (k === 'all') {
    S.up = false;
    setDoll(false);
  } else if (k === 'f1') S.up = true;
  else if (k === 'f2') {
    S.up = false;
    setDoll(true);
  } else S.up = ROOMS[k].fl !== 2;
  $$('#cams .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === k));
}

$('#cams').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (b) {
    const k = b.dataset.k;
    S.room = ROOMS[k] ? k : null;
    go(k);
    ui();
  }
});

function setDoll(v) { S.doll = v; $('#tDoll').setAttribute('aria-pressed', v); }
function setWire(v) {
  S.wire = v;
  $('#tWire').setAttribute('aria-pressed', v);
  allMats.forEach(m => { m.wireframe = v; });
  gridHelper.visible = v;
}
function setAuto(v) {
  S.auto = v;
  ctl.autoRotate = v;
  $('#tAuto').setAttribute('aria-pressed', v);
}

$('#tBack').addEventListener('click', () => { location.hash = '#/'; });
$('#tDoll').addEventListener('click', () => setDoll(!S.doll));
$('#tNight').addEventListener('click', () => {
  S.night = !S.night;
  $('#tNight').setAttribute('aria-pressed', S.night);
  $('#tNight').textContent = S.night ? '☀️ День' : '🌙 Вечір';
});
$('#tWire').addEventListener('click', () => setWire(!S.wire));
$('#tAuto').addEventListener('click', () => setAuto(!S.auto));
$('#tReset').addEventListener('click', () => {
  S.room = null;
  setAuto(false);
  go('all');
  ui();
});
$('#tFull').addEventListener('click', async () => {
  try {
    if (!document.fullscreenElement) {
      await $('#stage').requestFullscreen();
      $('#tFull').setAttribute('aria-pressed', 'true');
    } else {
      await document.exitFullscreen();
      $('#tFull').setAttribute('aria-pressed', 'false');
    }
  } catch {
    toast('Повноекранний режим недоступний у цьому браузері');
  }
});
document.addEventListener('fullscreenchange', () => {
  $('#tFull').setAttribute('aria-pressed', !!document.fullscreenElement);
});

function selectRoom(id) {
  S.room = id;
  go(id);
  ui();
}

/* клік по 3D */
let down = null;
R.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
R.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const b = R.domElement.getBoundingClientRect(), rc = new T.Raycaster();
  rc.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
  const hit = rc.intersectObjects(Object.values(HL).filter(m => m.parent.visible)).filter(h => h.object.parent.visible)[0];
  if (hit) selectRoom(hit.object.userData.id);
});

/* цикл */
let run = false;
const clk = new T.Clock();
function loop() {
  requestAnimationFrame(loop);
  if (!run) return;
  const k = 1 - Math.pow(0.001, clk.getDelta()), roofT = (S.doll || (S.up && cur.f2)) ? 10 : 0;
  cur.roof.position.y += (roofT - cur.roof.position.y) * k * 2;
  cur.roof.visible = cur.roof.position.y < 9.4;
  cur.up.position.y += ((S.up ? 12 : 0) - cur.up.position.y) * k * 2;
  cur.up.visible = cur.up.position.y < 11.4;
  tod += ((S.night ? 1 : 0) - tod) * k * 1.5;
  const e = tod;
  sun.intensity = 1.1 - 1.02 * e;
  sun.color.set(e > 0.5 ? 0x9ab0ff : 0xfff4e0);
  hemi.intensity = 0.9 - 0.62 * e;
  R.toneMappingExposure = 1 - 0.1 * e;
  scene.background.copy(cDay).lerp(cNight, e);
  scene.fog.color.copy(scene.background);
  pls.forEach(l => { l.intensity = e * 1.3; });
  pool.intensity = e * 1.6;
  lampM.emissiveIntensity = e * 2.2;
  waterM.emissiveIntensity = 0.15 + e * 0.9;
  if (fly) {
    cam.position.lerp(fly.p, k * 2.2);
    ctl.target.lerp(fly.t, k * 2.2);
    if (cam.position.distanceTo(fly.p) < 0.05 && ctl.target.distanceTo(fly.t) < 0.05) fly = null;
  }
  ctl.update();
  R.render(scene, cam);
  placeHS();
}
loop();
$('#load').hidden = true;

/* ========= ПАНЕЛЬ БРОНЮВАННЯ ========= */
const share = () => (S.mode === 'house' ? 1 : (S.room && ROOMS[S.room] && ROOMS[S.room].bk ? ROOMS[S.room].share : 0));
const rp = r => dayPrice(S.p, S.from < today ? today : S.from) * r.share;

function quote() {
  const nl = nightsList(), p = S.p, n = nl.length, sh = share();
  if (!n || !sh) return null;
  const base = nl.reduce((a, d) => a + dayPrice(p, d) * sh, 0);
  const dp = n >= 7 ? 0.15 : (n >= 3 && nl.every(d => !isWe(d) && !isHol(d)) ? 0.1 : 0);
  const disc = base * dp;
  const add = [];
  ADDONS.forEach(a => {
    if (S.add[a.k] && (!a.only || p.tags.includes(a.only))) {
      add.push([a.n, a.half ? dayPrice(p, nl[0]) * sh * 0.5 : a.p]);
    }
  });
  const total = base - disc + add.reduce((a, x) => a + x[1], 0);
  return { n, base, dp, disc, add, total, pre: total * 0.3, rest: total * 0.7 };
}

function strip() {
  const t = S.mode === 'house' ? 'all' : (S.room && ROOMS[S.room].bk ? S.room : 'all');
  const sh = share() || 1;
  const s0 = S.from >= today ? S.from : today;
  $('#strip').innerHTML = Array.from({ length: 14 }, (_, i) => {
    const d = addDay(s0, i), b = blk(t, d, addDay(d, 1));
    return `<div class="dc${b ? ' b' : ''}${isHol(d) ? ' h' : ''}" title="${d}"><small>${['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][DOW(d)]}</small><b>${+d.slice(8)}</b><span>${b ? 'Бронь' : (dayPrice(S.p, d) * sh / 1000).toFixed(1).replace('.0', '') + 'k'}</span></div>`;
  }).join('');
}

function renderAdds() {
  $('#adds').innerHTML = ADDONS.filter(a => !a.only || S.p.tags.includes(a.only))
    .map(a => `<label class="ad"><input type="checkbox" data-k="${a.k}"${S.add[a.k] ? ' checked' : ''}><span>${a.n}</span><b>${a.half ? '+50% доби' : '+' + money(a.p)}</b></label>`)
    .join('');
}
$('#adds').addEventListener('change', e => {
  const i = e.target.closest('input');
  if (i) {
    S.add[i.dataset.k] = i.checked;
    ui();
  }
});

function renderRoomList() {
  $('#roomList').innerHTML = Object.entries(ROOMS).map(([id, r]) => {
    const st = roomState(id);
    const active = S.room === id;
    return `<button class="room-item ${active ? 'on' : ''}" type="button" data-room="${id}">
      <div class="room-item-top">
        <span>${r.n}</span>
        <i class="dot ${st}" aria-hidden="true"></i>
      </div>
      <div class="room-item-sub">${r.fl} пов. · ${r.m2} м² · ${r.bk ? money(rp(r)) : 'спільна'}</div>
    </button>`;
  }).join('');
}

$('#roomList').addEventListener('click', e => {
  const b = e.target.closest('[data-room]');
  if (b) selectRoom(b.dataset.room);
});

$('#pFav').addEventListener('click', () => {
  const id = S.p.id;
  if (FAVS.has(id)) FAVS.delete(id);
  else FAVS.add(id);
  saveJSON('khata_favs', [...FAVS]);
  ui();
  toast(FAVS.has(id) ? 'Додано в обране' : 'Прибрано з обраного');
});

$('#pShare').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    toast('Посилання скопійовано в буфер обміну');
  } catch {
    toast('Скопіюйте URL з адресного рядка');
  }
});

function renderDet(p) {
  $('#det').innerHTML = `<div class="cols">
    <div class="tile" style="grid-column:1/-1"><h3 style="font-size:1.3rem">${p.name}</h3><p>${p.desc}</p><div class="tags">${p.feats.map(f => `<span>${f}</span>`).join('')}</div></div>
    <div class="tile"><h4>Тарифи за добу</h4><p>Будні (пн–чт): <b>${money(p.wd)}</b><br>Вихідні (пт–нд): <b>${money(p.we)}</b><br>Свята: <b>${money(p.hol)}</b></p></div>
    <div class="tile"><h4>Умови</h4><p>Передоплата 30%, депозит ${money(p.dep)}. Скасування безкоштовне за 5 діб. Знижка −10% від 3 ночей у будні, −15% від 7 ночей.</p></div>
    <div class="tile"><h4>Правила</h4><p>Тиша після 22:00, не палити в домі, без піротехніки. Прибирання та білизна включені.</p></div>
  </div>`;
}

function ui() {
  const r = S.room ? ROOMS[S.room] : null, p = S.p, st = r ? roomState(S.room) : null, q = quote(), nl = nightsList(), t = S.mode === 'house' ? 'all' : (S.room && ROOMS[S.room].bk ? S.room : null);
  const isFav = FAVS.has(p.id);
  $('#pn').textContent = p.name;
  $('#pm').textContent = `${p.type} · ${p.zone} · до ${p.guests} гостей · ${p.m2} м² · ★ ${p.rating}`;
  $('#pFav').setAttribute('aria-pressed', isFav);
  $('#pFav').textContent = isFav ? '♥' : '♡';
  $('#mH').setAttribute('aria-pressed', S.mode === 'house');
  $('#mR').setAttribute('aria-pressed', S.mode === 'rooms');

  const lab = { f: ['Вільно', 'f'], b: ['Зайнято на ваші дати', 'b'], n: ['Спільна зона', 'n'] };
  $('#rc').innerHTML = r
    ? `<div class="t"><b>${r.n}</b><span class="st ${lab[st][1]}">${lab[st][0]}</span></div><div class="meta">${r.m2} м² · ${r.bed}</div><div class="am">${r.am.map(a => `<span>${a}</span>`).join('')}</div><div class="meta">${r.bk ? `<b style="color:var(--ink)">${money(rp(r))}</b> за ніч на ваші дати` : 'Входить у вартість оренди всього будинку.'}</div>`
    : `<div class="meta">Клацніть кімнату в 3D, мітку або оберіть зі списку вище. Зелений колір: вільно на ваші дати, червоний: зайнято.</div>`;

  renderRoomList();

  $('#calc').innerHTML = q
    ? `<div class="row"><span>Проживання · ${q.n} ${pl(q.n)}</span><span>${money(q.base)}</span></div>${q.dp ? `<div class="row"><span>Знижка −${Math.round(q.dp * 100)}%</span><span>−${money(q.disc)}</span></div>` : ''}${q.add.map(a => `<div class="row"><span>${a[0]}</span><span>+${money(a[1])}</span></div>`).join('')}<div class="row t"><span>Разом</span><span>${money(q.total)}</span></div><div class="row"><span>Передоплата 30% онлайн</span><span>${money(q.pre)}</span></div><div class="row"><span>Залишок при заселенні</span><span>${money(q.rest)}</span></div><div class="row"><span>Страховий депозит (повернемо за 3 год)</span><span>${money(p.dep)}</span></div>`
    : `<div class="row"><span>${S.mode === 'rooms' && !share() ? 'Оберіть кімнату для бронювання' : 'Оберіть дати'}</span><span>—</span></div>`;

  let msg = '';
  if (S.to <= S.from) msg = 'Виїзд має бути пізніше за заїзд';
  else if (S.from < today) msg = 'Дата заїзду вже минула';
  else if (nl.length >= 61) msg = 'Максимум 60 діб';
  else if (t && blk(t, S.from, S.to)) msg = 'На ці дати зайнято. Змініть дати або оберіть інший варіант';
  else if (nl.length && [5, 6].includes(DOW(nl[0])) && nl.length < 2) msg = 'Для заїзду в пт–сб мінімум 2 доби';

  $('#er').textContent = msg;
  $('#bk').disabled = !q || !!msg;
  strip();
  paint();
  Object.values(ROOMS).forEach(x => { x.el.firstChild.textContent = x.bk ? `${x.n} · ${money(rp(x))}` : x.n; });
}

$('#mH').addEventListener('click', () => { S.mode = 'house'; ui(); });
$('#mR').addEventListener('click', () => {
  if (!bookable.length) return;
  S.mode = 'rooms';
  if (!S.room || !ROOMS[S.room].bk) selectRoom(bookable[0]);
  else ui();
});
['ca', 'cb'].forEach(id => $('#' + id).addEventListener('change', () => {
  S.from = $('#ca').value || S.from;
  S.to = $('#cb').value || S.to;
  ui();
}));
$('#ca').min = $('#cb').min = today;

$('#bk').addEventListener('click', () => {
  const q = quote();
  $('#ds').innerHTML = `<b>${S.mode === 'house' ? S.p.name + ' · весь дім' : ROOMS[S.room].n + ' · ' + S.p.name}</b><br>${S.from} → ${S.to} · ${q.n} ${pl(q.n)}<br>Разом: <b>${money(q.total)}</b> · передоплата 30%: <b>${money(q.pre)}</b>`;
  $('#dlg').showModal();
});
$('#dx').addEventListener('click', () => $('#dlg').close());
$('#df').addEventListener('submit', e => {
  e.preventDefault();
  const q = quote(), t = S.mode === 'house' ? S.p.name + ' (весь дім)' : ROOMS[S.room].n + ' · ' + S.p.name;
  const txt = `Бронювання: ${t}\n${S.from} → ${S.to} (${q.n} ${pl(q.n)})\n${q.add.length ? 'Додатково: ' + q.add.map(a => a[0]).join(', ') + '\n' : ''}Разом: ${money(q.total)}, передоплата 30%: ${money(q.pre)}\n${$('#dn').value}, ${$('#dp').value}`;
  BOOKED.push({
    id: 'bk-' + Date.now(),
    pid: S.p.id,
    rooms: S.mode === 'house' ? ['all'] : [S.room],
    from: S.from,
    to: S.to,
    total: money(q.total),
    guestName: $('#dn').value.trim()
  });
  saveJSON('khata_booked', BOOKED);
  updateBookingsBadge();
  $('#dlg').close();
  ui();
  toast('Заброньовано! Дати позначено як зайняті в 3D та збережено');
  window.open('https://t.me/' + TG + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
});

/* ========= МОЇ БРОНЮВАННЯ ========= */
function renderBookingsModal() {
  const list = $('#bookingsList');
  if (!BOOKED.length) {
    list.innerHTML = '<p class="meta">У вас поки немає активних бронювань.</p>';
    return;
  }
  list.innerHTML = BOOKED.map(b => {
    const p = PROPS.find(x => x.id === b.pid) || PROPS[0];
    const roomLabel = b.rooms.includes('all') ? 'Весь дім' : b.rooms.map(k => MODELS[p.m]?.rooms[k]?.n || k).join(', ');
    return `<div class="booking-card">
      <div class="booking-card-top">
        <b>${p.name} · ${roomLabel}</b>
        <span class="meta">${b.total || ''}</span>
      </div>
      <div class="meta">${b.from} → ${b.to}${b.guestName ? ' · ' + b.guestName : ''}</div>
      <div class="booking-card-acts">
        <a class="btn sec sm" href="#/p/${p.id}" data-go="${p.id}">Відкрити в 3D</a>
        <button class="btn sec sm" type="button" data-cancel="${b.id}">Скасувати</button>
      </div>
    </div>`;
  }).join('');
}

$('#btnBookings').addEventListener('click', () => {
  renderBookingsModal();
  $('#dlgBookings').showModal();
});
$('#bx').addEventListener('click', () => $('#dlgBookings').close());
$('#bookingsList').addEventListener('click', e => {
  const cancelBtn = e.target.closest('[data-cancel]');
  if (cancelBtn) {
    BOOKED = BOOKED.filter(b => b.id !== cancelBtn.dataset.cancel);
    saveJSON('khata_booked', BOOKED);
    updateBookingsBadge();
    renderBookingsModal();
    if (!$('#prop').hidden) ui();
    else renderList();
    toast('Бронювання скасовано');
    return;
  }
  if (e.target.closest('[data-go]')) $('#dlgBookings').close();
});

/* ========= КЛАВІАТУРНІ СКОРОЧЕННЯ ========= */
document.addEventListener('keydown', e => {
  if (e.target.matches('input, select, textarea')) return;
  const k = e.key.toLowerCase();
  if (k === 't') $('#btnTheme').click();
  if (!$('#prop').hidden) {
    if (k === 'd') $('#tDoll').click();
    if (k === 'n') $('#tNight').click();
    if (k === 'w') $('#tWire').click();
    if (k === 'r') $('#tAuto').click();
    if (k === '0') $('#tReset').click();
  }
});

/* ========= РОУТЕР ========= */
function route() {
  const m = location.hash.match(/^#\/p\/(\d+)/);
  const p = m && PROPS.find(x => x.id === +m[1]);
  $('#cat').hidden = !!p;
  $('#prop').hidden = !p;
  run = !!p;
  scrollTo(0, 0);
  $('#tgl').href = 'https://t.me/' + TG;
  document.documentElement.style.setProperty('--acc', p ? p.acc : '#1f6f5b');
  if (p) {
    S.p = p;
    S.add = {};
    setModel(p.m);
    cur.roof.position.y = 0;
    cur.up.position.y = 0;
    S.room = null;
    S.up = false;
    setDoll(false);
    setWire(false);
    setAuto(false);
    if (!bookable.length) S.mode = 'house';
    $('#mR').disabled = !bookable.length;
    $('#mR').title = bookable.length ? '' : 'У цьому будинку бронюється лише весь дім';
    $('#ca').value = S.from;
    $('#cb').value = S.to;
    cam.position.set(...cur.ov.p);
    ctl.target.set(...cur.ov.t);
    fly = null;
    renderAdds();
    renderDet(p);
    go('all');
    ui();
  } else {
    $('#fa').value = S.from;
    $('#fb').value = S.to;
    $('#ft').value = S.mode;
    renderList();
  }
}

applyTheme(initialTheme);
updateBookingsBadge();
addEventListener('hashchange', route);
route();
