/* ========= ДАНІ ========= */
const PROPS = [
  { id: 1, name: 'Villa Aurora', loc: 'Буковель', rating: 4.92, price: 14500, guests: 8, k: 1, tint: '#ece8e0', tags: ['Басейн', 'Камін', 'Вид на гори'] },
  { id: 2, name: 'Loft Dnipro', loc: 'Київ', rating: 4.87, price: 11800, guests: 6, k: 0.85, tint: '#dde3ea', tags: ['Панорама', 'Тераса', 'Робоча зона'] },
  { id: 3, name: 'Casa Podillia', loc: 'Вінниця', rating: 4.95, price: 9800, guests: 6, k: 0.7, tint: '#e8e0d2', tags: ['Тихий двір', 'Підігрів басейну', 'Сад'] },
  { id: 4, name: 'Carpathian Chalet', loc: 'Яремче', rating: 4.98, price: 16200, guests: 10, k: 1.1, tint: '#dfd5c8', tags: ['Сауна поруч', 'Камін', 'Для компанії'] },
  { id: 5, name: 'Odesa Sea House', loc: 'Одеса', rating: 4.89, price: 13400, guests: 8, k: 0.95, tint: '#e4ecef', tags: ['Біля моря', 'Басейн', 'Тераса'] }
];

const ROOMS = {
  living: { n: 'Вітальня', fl: 1, b: [-8, 0, -4.5, 4.5], m2: 62, bed: 'Диван-трансформер', am: ['Камін', 'Панорамні вікна', 'Wi-Fi', 'Вихід на подвір’я'], bk: 0, hs: [-4, 2.3, 0.5], cam: [[-4, 2.3, 12.5], [-4, 1.3, 0]] },
  kitchen: { n: 'Кухня-острів', fl: 1, b: [0, 4, -4.5, 4.5], m2: 36, bed: '—', am: ['Острів на 3 місця', 'Побутова техніка', 'Вихід на терасу'], bk: 0, hs: [2, 2.3, 0.5], cam: [[2, 2.3, 12.5], [2, 1.3, 0]] },
  master: { n: 'Master Suite', fl: 2, b: [-8, -2, -4.5, 4.5], m2: 34, bed: 'King size, 200×200', am: ['Власний санвузол поруч', 'Панорамний вид', 'Гардероб', 'Wi-Fi'], bk: 1, price: 5200, hs: [-5, 5.6, 0], cam: [[-5, 6, 12.5], [-5, 4.4, 0]] },
  bath: { n: 'Ванна кімната', fl: 2, b: [-2, 0, -4.5, 4.5], m2: 18, bed: '—', am: ['Окрема ванна', 'Душ', 'Підігрів підлоги'], bk: 0, hs: [-1, 5.6, 0], cam: [[-1, 5.8, 12.5], [-1, 4.4, 0]] },
  guest: { n: 'Гостьова спальня', fl: 2, b: [0, 4, -4.5, 4.5], m2: 30, bed: 'Queen size, 160×200', am: ['Робочий стіл', 'Панорамний вид', 'Wi-Fi'], bk: 1, price: 3600, hs: [2, 5.6, 0], cam: [[2, 6, 12.5], [2, 4.4, 0]] },
  pool: { n: 'Тераса з басейном', fl: 1, b: null, m2: 80, bed: '—', am: ['Підігрів води', 'Шезлонги', 'Вечірня підсвітка'], bk: 0, hs: [9, 1.6, 0], cam: [[16, 4.5, 11], [8.5, 0.4, 0]] }
};

const DEFAULT_BOOKED = [
  { id: 'demo-1', propId: 1, rooms: ['master'], from: '2026-12-28', to: '2027-01-02', guestName: 'Демо-бронювання' },
  { id: 'demo-2', propId: 1, rooms: ['guest'], from: '2026-12-20', to: '2026-12-24', guestName: 'Демо-бронювання' },
  { id: 'demo-3', propId: 2, rooms: ['master'], from: '2026-12-29', to: '2027-01-01', guestName: 'Демо-бронювання' }
];

const PROMOS = {
  DOMIVKA10: 0.10,
  WINTER15: 0.15
};

const FEE = 0.08;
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

let BOOKED = loadJSON('domivka_booked', DEFAULT_BOOKED);
let FAVS = new Set(loadJSON('domivka_favs', []));

const S = {
  p: PROPS[0],
  mode: 'house',
  room: null,
  from: '2026-12-29',
  to: '2027-01-02',
  doll: false,
  up: false,
  night: false,
  wire: false,
  auto: false,
  guests: 2,
  onlyFavs: false,
  promo: null,
  extras: new Set()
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
const nights = () => (S.from && S.to && S.to > S.from ? Math.round((new Date(S.to) - new Date(S.from)) / 864e5) : 0);
const bookable = Object.keys(ROOMS).filter(k => ROOMS[k].bk);
const roomFree = (id, propId = S.p.id) => !BOOKED.some(b => (b.propId == null || b.propId === propId) && b.rooms.includes(id) && over(b, S.from, S.to));
const houseFree = (propId = S.p.id) => bookable.every(id => roomFree(id, propId));

/* ========= ТЕМА (БІЛИЙ / ЧОРНИЙ РЕЖИМ) ========= */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  saveJSON('domivka_theme', theme);
  const dark = theme === 'dark';
  const btn = $('#btnTheme');
  btn.setAttribute('aria-pressed', dark);
  btn.textContent = dark ? '☀️ Світла тема' : '🌙 Темна тема';
  updateSceneBackdrop();
}

const initialTheme = loadJSON('domivka_theme', null) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

$('#btnTheme').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

/* ========= КАТАЛОГ ========= */
function thumb(c) {
  return `<svg viewBox="0 0 400 300" role="img" aria-label="Архітектурний макет будинку">
    <rect width="400" height="300" fill="#d8e6f2"/>
    <rect y="226" width="400" height="74" fill="#c2d1b8"/>
    <rect x="24" y="216" width="352" height="14" fill="#b49574"/>
    <rect x="60" y="148" width="190" height="82" fill="${c}"/>
    <rect x="60" y="84" width="150" height="64" fill="${c}"/>
    <rect x="50" y="76" width="170" height="10" fill="#ffffff"/>
    <rect x="50" y="140" width="210" height="9" fill="#ffffff"/>
    <rect x="70" y="158" width="170" height="62" fill="#8fb8d8"/>
    <rect x="72" y="94" width="126" height="44" fill="#8fb8d8"/>
    <rect x="262" y="212" width="110" height="18" fill="#49b4d6"/>
    <rect x="315" y="170" width="10" height="46" fill="#7a5a3c"/>
    <polygon points="320,118 294,174 346,174" fill="#326348"/>
  </svg>`;
}

$('#fl').innerHTML = '<option value="">Усі локації</option>' + [...new Set(PROPS.map(p => p.loc))].map(l => `<option>${l}</option>`).join('');

function renderStats() {
  const freeCount = PROPS.filter(p => houseFree(p.id)).length;
  $('#heroStats').innerHTML = `
    <div class="stat-box"><b>${PROPS.length}</b><span>3D-будинків</span></div>
    <div class="stat-box"><b>${freeCount}</b><span>Вільних на дати</span></div>
    <div class="stat-box"><b>${FAVS.size}</b><span>В обраному</span></div>
  `;
}

function updateBookingsBadge() {
  $('#bookingsCount').textContent = BOOKED.length;
}

function renderList() {
  const q = $('#fq').value.trim().toLowerCase();
  const l = $('#fl').value;
  const g = +$('#fg').value || 1;
  const sort = $('#fs').value;

  let a = PROPS.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.loc.toLowerCase().includes(q) || p.tags.some(t => t.toLowerCase().includes(q));
    const matchLoc = !l || p.loc === l;
    const matchG = p.guests >= g;
    const matchFav = !S.onlyFavs || FAVS.has(p.id);
    return matchQ && matchLoc && matchG && matchFav;
  });

  const getPrice = p => (S.mode === 'rooms' ? Math.min(...bookable.map(k => ROOMS[k].price)) * p.k : p.price);
  if (sort === 'price-asc') a = [...a].sort((x, y) => getPrice(x) - getPrice(y));
  if (sort === 'price-desc') a = [...a].sort((x, y) => getPrice(y) - getPrice(x));
  if (sort === 'rating') a = [...a].sort((x, y) => y.rating - x.rating);

  renderStats();

  $('#list').innerHTML = a.map(p => {
    const isFree = S.mode === 'rooms' ? bookable.some(k => roomFree(k, p.id)) : houseFree(p.id);
    const isFav = FAVS.has(p.id);
    return `<article class="pc">
      <button class="fav-card-btn" type="button" data-fav="${p.id}" aria-pressed="${isFav}" aria-label="Додати ${p.name} в обране">${isFav ? '♥' : '♡'}</button>
      <a class="pc-link" href="#/p/${p.id}">
        <div class="im">
          ${thumb(p.tint)}
          <span class="badge">3D-тур доступний</span>
          <span class="badge-avail ${isFree ? 'free' : 'busy'}">${isFree ? 'Вільно на дати' : 'Зайнято на дати'}</span>
        </div>
        <div class="pb">
          <h3>${p.name}</h3>
          <div class="m">${p.loc} · до ${p.guests} гостей · ★ ${p.rating}</div>
          <div class="pb-tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div>
          <div class="pr">
            <span class="m">${S.mode === 'rooms' ? 'кімнати від' : 'за ніч'}</span>
            <b>${money(getPrice(p))}</b>
          </div>
        </div>
      </a>
    </article>`;
  }).join('') || '<p class="meta">За цими фільтрами нічого не знайдено. Спробуйте змінити параметри або натисніть «Скинути».</p>';
}

$('#list').addEventListener('click', e => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  const id = +b.dataset.fav;
  if (FAVS.has(id)) FAVS.delete(id);
  else FAVS.add(id);
  saveJSON('domivka_favs', [...FAVS]);
  renderList();
});

$('#sf').addEventListener('input', e => {
  if (e.target.id === 'fa' && $('#fa').value) S.from = $('#fa').value;
  if (e.target.id === 'fb' && $('#fb').value) S.to = $('#fb').value;
  if (e.target.id === 'ft') S.mode = $('#ft').value;
  renderList();
});

$('#sf').addEventListener('submit', e => e.preventDefault());
$('#fa').min = $('#fb').min = today;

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
  renderList();
});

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

const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0 }, o || {}));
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

const archMaterials = [wallM, floorM, floor2M, darkM, woodM, whiteM, stoneM, fabM, fabM2];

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
box(9, 0.1, 9.2, 8.5, 0.05, 0, M(0xa88460, { roughness: 0.7 }), scene);
box(7.6, 0.14, 4.6, 9, 0.07, 0, stoneM, scene);
box(7, 0.03, 4, 9, 0.15, 0, waterM, scene);
box(2, 0.06, 14, -1, 0.03, -14, M(0xbfc3c7), scene);
[-1, 1].forEach((s, i) => {
  box(0.8, 0.14, 2, 7 + i * 3, 0.2, 3.6 * s * 0.6 + 0.2, whiteM, scene);
});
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

/* меблі: вітальня */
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

/* кухня */
box(2.7, 0.95, 1.1, 2, 0.58, 0.8, whiteM);
box(2.8, 0.05, 1.2, 2, 1.08, 0.8, darkM);
[1.2, 2, 2.8].forEach(x => { cyl(0.2, 0.7, x, 0.45, 1.9, woodM); });
box(3.6, 0.95, 0.65, 2, 0.58, -4.1, darkM);
box(3.6, 0.9, 0.4, 2, 2.3, -4.25, whiteM);
box(3.4, 0.04, 0.3, 2, 1.7, -4.25, lampM);
[1.2, 2.8].forEach(x => {
  cyl(0.05, 0.9, x, 2.4, 0.8, darkM);
  cyl(0.2, 0.2, x, 1.9, 0.8, lampM);
});

/* master */
box(2.2, 0.4, 2, -6.6, 3.5, -0.5, woodM, G2);
box(2.1, 0.24, 1.9, -6.55, 3.82, -0.5, whiteM, G2);
box(1.4, 0.1, 1.95, -5.9, 3.99, -0.5, fabM, G2);
[-1.1, 0.1].forEach(z => box(0.5, 0.15, 0.6, -7.4, 3.98, z, whiteM, G2));
box(0.15, 1.2, 2.4, -7.75, 4.1, -0.5, darkM, G2);
[-1.9, 0.9].forEach(z => {
  box(0.5, 0.45, 0.5, -7.5, 3.55, z, woodM, G2);
  cyl(0.1, 0.2, -7.5, 4, z, lampM, G2);
});
box(2.4, 2.5, 0.6, -4.2, 4.55, -4.1, woodM, G2);
box(3.4, 0.02, 2.6, -5.6, 3.31, -0.5, fabM2, G2, 0);

/* ванна */
box(1.6, 0.6, 0.8, -1, 3.6, -4, whiteM, G2);
box(0.9, 0.85, 0.5, -1, 3.75, -2.4, whiteM, G2);
box(0.45, 0.4, 0.6, -0.55, 3.5, -1.2, whiteM, G2);
box(0.7, 0.8, 0.04, -1, 4.9, -4.4, glassM, G2, 0);

/* гостьова */
box(2, 0.4, 2.2, 1.8, 3.5, -3.2, woodM, G2);
box(1.9, 0.24, 2.1, 1.8, 3.82, -3.2, whiteM, G2);
box(2, 0.1, 1.3, 1.8, 3.99, -2.7, fabM2, G2);
[1.3, 2.3].forEach(x => box(0.55, 0.15, 0.4, x, 3.98, -4.1, whiteM, G2));
box(2.6, 0.8, 0.12, 1.8, 4.3, -4.4, darkM, G2);
box(1.4, 0.05, 0.6, 3.2, 4.05, 2.2, woodM, G2);
[2.6, 3.8].forEach(x => box(0.05, 0.75, 0.5, x, 3.7, 2.2, darkM, G2));
cyl(0.2, 0.5, 3.2, 3.6, 3.3, fabM, G2);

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

const cDayLight = new T.Color(0xdfe9f2);
const cDayDark = new T.Color(0x162033);
const cNight = new T.Color(0x0b1328);
const cDay = new T.Color(0xdfe9f2);
let tod = 0;

function updateSceneBackdrop() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  cDay.copy(dark ? cDayDark : cDayLight);
}

scene.background = new T.Color(0xdfe9f2);
scene.fog = new T.Fog(0xdfe9f2, 60, 130);

/* підсвітка кімнат */
const HL = {};
Object.entries(ROOMS).forEach(([id, r]) => {
  if (!r.b) return;
  const [x1, x2, z1, z2] = r.b;
  const m = new T.Mesh(
    new T.PlaneGeometry(x2 - x1 - 0.3, z2 - z1 - 0.3),
    new T.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: 0.2, depthWrite: false })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set((x1 + x2) / 2, r.fl === 1 ? 0.12 : 3.32, (z1 + z2) / 2);
  m.userData.id = id;
  (r.fl === 1 ? G0 : G2).add(m);
  HL[id] = m;
});

function roomState(id) {
  const r = ROOMS[id];
  if (r.bk) return roomFree(id) ? 'f' : 'b';
  if (!r.b) return 'n';
  return S.mode === 'house' ? (houseFree() ? 'f' : 'b') : 'n';
}

function paint() {
  Object.entries(HL).forEach(([id, m]) => {
    const s = roomState(id);
    const sel = S.room === id;
    m.material.color.set(s === 'f' ? 0x22a06b : s === 'b' ? 0xe5484d : 0x6b7280);
    m.material.opacity = sel ? 0.62 : s === 'n' ? 0.08 : 0.22;
  });
  $$('.hs').forEach(b => b.classList.toggle('on', b.dataset.id === S.room));
}

/* хотспоти */
Object.entries(ROOMS).forEach(([id, r]) => {
  const b = document.createElement('button');
  b.className = 'hs';
  b.type = 'button';
  b.dataset.id = id;
  b.setAttribute('aria-label', r.n);
  b.innerHTML = `<span>${r.n}${r.bk ? ' · ' + money(r.price * S.p.k) : ''}</span>`;
  b.addEventListener('click', () => selectRoom(id));
  r.el = b;
  r.v = new T.Vector3(...r.hs);
  $('#hs').appendChild(b);
});

function placeHS() {
  const w = gl.clientWidth;
  const h = gl.clientHeight;
  Object.values(ROOMS).forEach(r => {
    const v = r.v.clone().project(cam);
    const hid = v.z > 1 || (r.fl === 2 && !G2.visible);
    r.el.style.display = hid ? 'none' : '';
    if (!hid) {
      r.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px)`;
    }
  });
}

/* камера і режими 3D */
let fly = null;
ctl.addEventListener('start', () => { fly = null; });

const PRE = {
  all: { n: 'Загальний вид', p: [19, 11, 21], t: [2, 2.5, 0] },
  f1: { n: '1 поверх', p: [4, 3, 17], t: [-1, 1.4, 0], up: 1 },
  f2: { n: '2 поверх', p: [4, 8, 17], t: [-1, 4.6, 0], doll: 1 }
};
Object.entries(ROOMS).forEach(([id, r]) => {
  PRE[id] = { n: r.n.replace('Тераса з басейном', 'Басейн'), p: r.cam[0], t: r.cam[1], up: r.fl === 1 ? 1 : 0 };
});

function go(k) {
  const p = PRE[k];
  fly = { p: new T.Vector3(...p.p), t: new T.Vector3(...p.t) };
  if (k === 'all') {
    S.up = false;
    setDoll(false);
  } else if (k === 'f1') {
    S.up = true;
  } else if (k === 'f2') {
    S.up = false;
    setDoll(true);
  } else if (ROOMS[k].fl === 2) {
    S.up = false;
  } else {
    S.up = true;
  }
  $$('#cams .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.k === k));
}

$('#cams').innerHTML = Object.entries(PRE).map(([k, p]) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === 'all'}">${p.n}</button>`).join('');
$('#cams').addEventListener('click', e => {
  const b = e.target.closest('.chip');
  if (!b) return;
  const k = b.dataset.k;
  S.room = ROOMS[k] ? k : null;
  go(k);
  ui();
});

function setDoll(v) {
  S.doll = v;
  $('#tDoll').setAttribute('aria-pressed', v);
}

function setWire(v) {
  S.wire = v;
  $('#tWire').setAttribute('aria-pressed', v);
  archMaterials.forEach(m => { m.wireframe = v; });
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
  const b = R.domElement.getBoundingClientRect();
  const rc = new T.Raycaster();
  rc.setFromCamera(new T.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
  const hit = rc.intersectObjects(Object.values(HL).filter(m => m.parent.visible)).filter(h => h.object.parent.visible)[0];
  if (hit) selectRoom(hit.object.userData.id);
});

/* цикл рендеру */
let run = false;
const clk = new T.Clock();
function loop() {
  requestAnimationFrame(loop);
  if (!run) return;
  const k = 1 - Math.pow(0.001, clk.getDelta());
  const up = S.up ? 1 : 0;
  const roofT = S.doll || S.up ? 10 : 0;
  RF.position.y += (roofT - RF.position.y) * k * 2;
  RF.visible = RF.position.y < 9.4;
  G2.position.y += ((up ? 12 : 0) - G2.position.y) * k * 2;
  G2.visible = G2.position.y < 11.4;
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
function unit() {
  return S.mode === 'house' ? S.p.price : (S.room && ROOMS[S.room].bk ? ROOMS[S.room].price * S.p.k : 0);
}

function target() {
  return S.mode === 'house' ? ['house'] : (S.room && ROOMS[S.room].bk ? [S.room] : []);
}

function extrasTotal(n) {
  let sum = 0;
  $$('#extras input:checked').forEach(inp => {
    const price = +inp.dataset.price;
    sum += inp.dataset.per === 'night' ? price * n : price;
  });
  return sum;
}

function renderRoomList() {
  $('#roomList').innerHTML = Object.entries(ROOMS).map(([id, r]) => {
    const st = roomState(id);
    const active = S.room === id;
    return `<button class="room-item ${active ? 'on' : ''}" type="button" data-room="${id}">
      <div class="room-item-top">
        <span>${r.n}</span>
        <i class="dot ${st}" aria-hidden="true"></i>
      </div>
      <div class="room-item-sub">${r.fl} пов. · ${r.m2} м² · ${r.bk ? money(r.price * S.p.k) : 'спільна'}</div>
    </button>`;
  }).join('');
}

$('#roomList').addEventListener('click', e => {
  const b = e.target.closest('[data-room]');
  if (b) selectRoom(b.dataset.room);
});

$('#extras').addEventListener('change', () => ui());

$('#promoBtn').addEventListener('click', () => {
  const code = $('#promoIn').value.trim().toUpperCase();
  if (!code) {
    S.promo = null;
    ui();
    return;
  }
  if (PROMOS[code]) {
    S.promo = code;
    toast(`Промокод ${code} застосовано (−${PROMOS[code] * 100}%)`);
  } else {
    S.promo = null;
    toast('Невідомий промокод. Спробуйте DOMIVKA10');
  }
  ui();
});

$('#pFav').addEventListener('click', () => {
  const id = S.p.id;
  if (FAVS.has(id)) FAVS.delete(id);
  else FAVS.add(id);
  saveJSON('domivka_favs', [...FAVS]);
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

function ui() {
  const r = S.room ? ROOMS[S.room] : null;
  const st = r ? roomState(S.room) : null;
  const pr = S.p;
  const isFav = FAVS.has(pr.id);

  $('#pn').textContent = pr.name;
  $('#pm').textContent = `${pr.loc} · до ${pr.guests} гостей · ★ ${pr.rating}`;
  $('#pFav').setAttribute('aria-pressed', isFav);
  $('#pFav').textContent = isFav ? '♥' : '♡';

  $('#mH').setAttribute('aria-pressed', S.mode === 'house');
  $('#mR').setAttribute('aria-pressed', S.mode === 'rooms');

  const lab = { f: ['Вільно', 'f'], b: ['Зайнято на ваші дати', 'b'], n: ['Спільна зона', 'n'] };
  $('#rc').innerHTML = r
    ? `<div class="t"><b>${r.n}</b><span class="st ${lab[st][1]}">${lab[st][0]}</span></div>
       <div class="meta">${r.m2} м² · ${r.bed}</div>
       <div class="am">${r.am.map(a => `<span>${a}</span>`).join('')}</div>
       <div class="meta">${r.bk ? `<b style="color:var(--ink)">${money(r.price * pr.k)}</b> за ніч` : 'Входить у вартість оренди всього будинку.'}</div>`
    : `<div class="meta">Клацніть кімнату в 3D, на точку-мітку або оберіть зі списку вище. Зелений контур означає, що кімната вільна на ваші дати, червоний — що зайнята.</div>`;

  renderRoomList();

  const n = nights();
  const u = unit();
  const sub = n * u;
  const ok = n > 0 && u > 0;
  const ext = ok ? extrasTotal(n) : 0;
  const discRate = S.promo && PROMOS[S.promo] ? PROMOS[S.promo] : 0;
  const disc = ok ? Math.round((sub + ext) * discRate) : 0;
  const taxable = Math.max(0, sub + ext - disc);
  const fee = taxable * FEE;

  $('#cl').textContent = ok
    ? `${money(u)} × ${n} ${n % 10 === 1 && n !== 11 ? 'ніч' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? 'ночі' : 'ночей'}`
    : (S.mode === 'rooms' && !(S.room && ROOMS[S.room].bk) ? 'Оберіть кімнату для бронювання' : 'Оберіть дати');
  $('#cs').textContent = ok ? money(sub) : '—';

  $('#ceRow').hidden = !ok || ext === 0;
  $('#ce').textContent = money(ext);

  $('#cdRow').hidden = !ok || disc === 0;
  $('#cd').textContent = '−' + money(disc);

  $('#cf').textContent = ok ? money(fee) : '—';
  $('#ct').textContent = ok ? money(taxable + fee) : '—';

  const t = target();
  const free = t.length && (S.mode === 'house' ? houseFree() : roomFree(t[0]));
  let msg = '';
  if (S.to && S.from && S.to <= S.from) msg = 'Виїзд має бути пізніше за заїзд';
  else if (S.from < today) msg = 'Дата заїзду вже минула';
  else if (t.length && n > 0 && !free) msg = 'На ці дати зайнято. Змініть дати або оберіть іншу кімнату';

  $('#er').textContent = msg;
  $('#bk').disabled = !(ok && free && !msg);

  paint();
  Object.entries(ROOMS).forEach(([id, x]) => {
    if (x.bk) x.el.firstChild.textContent = `${x.n} · ${money(x.price * S.p.k)}`;
  });
}

$('#mH').addEventListener('click', () => { S.mode = 'house'; ui(); });
$('#mR').addEventListener('click', () => {
  S.mode = 'rooms';
  if (!S.room || !ROOMS[S.room].bk) selectRoom('master');
  else ui();
});

['ca', 'cb'].forEach(id => $('#' + id).addEventListener('change', () => {
  S.from = $('#ca').value || S.from;
  S.to = $('#cb').value || S.to;
  ui();
}));
$('#ca').min = $('#cb').min = today;

$('#bk').addEventListener('click', () => {
  const t = target();
  $('#ds').innerHTML = `<b>${S.mode === 'house' ? S.p.name + ' · весь дім' : S.p.name + ' · ' + ROOMS[t[0]].n}</b><br>${S.from} → ${S.to} · ${nights()} н.<br>Разом: <b>${$('#ct').textContent}</b>`;
  $('#dlg').showModal();
});
$('#dx').addEventListener('click', () => $('#dlg').close());

$('#df').addEventListener('submit', e => {
  e.preventDefault();
  const t = target();
  const entry = {
    id: 'bk-' + Date.now(),
    propId: S.p.id,
    rooms: S.mode === 'house' ? [...bookable] : [t[0]],
    from: S.from,
    to: S.to,
    total: $('#ct').textContent,
    guestName: $('#dn').value.trim(),
    comment: $('#dc').value.trim()
  };
  BOOKED.push(entry);
  saveJSON('domivka_booked', BOOKED);
  updateBookingsBadge();

  const txt = `Бронювання: ${S.mode === 'house' ? S.p.name + ' (весь дім)' : S.p.name + ' — ' + ROOMS[t[0]].n}\n${S.from} → ${S.to}\nСума: ${$('#ct').textContent}\n${$('#dn').value}, ${$('#dp').value}`;
  $('#dlg').close();
  ui();
  toast('Заброньовано! Статус оновлено в 3D та збережено');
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
    const p = PROPS.find(x => x.id === b.propId) || PROPS[0];
    const roomLabel = b.rooms.length === bookable.length ? 'Весь дім' : b.rooms.map(k => ROOMS[k]?.n || k).join(', ');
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
    saveJSON('domivka_booked', BOOKED);
    updateBookingsBadge();
    renderBookingsModal();
    if (!$('#prop').hidden) ui();
    else renderList();
    toast('Бронювання скасовано');
    return;
  }
  if (e.target.closest('[data-go]')) {
    $('#dlgBookings').close();
  }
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
  if (p) {
    S.p = p;
    wallM.color.set(p.tint);
    S.room = null;
    S.up = false;
    setDoll(false);
    setWire(false);
    setAuto(false);
    $('#ca').value = S.from;
    $('#cb').value = S.to;
    cam.position.set(...PRE.all.p);
    ctl.target.set(...PRE.all.t);
    fly = null;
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
