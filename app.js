// Each sighting is one pin on the map and one card.
// To add photos: put files in img/ and list them, e.g. images: ['img/ladoo-1.jpg', 'img/ladoo-2.jpg'].
const SIGHTINGS = [
  {
    title: 'Ladoo', role: 'Founder', dates: 'Jun 2026 to now', place: 'Huntington Beach, CA',
    lat: 33.66, lng: -118.0, status: 'active', images: [],
    bullets: [
      'The first platform for learning Punjabi in both of its written scripts, Gurmukhi and Shahmukhi.',
      '7,000+ users and $2,000 MRR on $0 of paid acquisition.',
      '4M+ organic views, 200,000+ likes and 9,000+ followers from TikToks made for the Punjabi diaspora.',
      'Gujarati and Malayalam are in development.',
    ],
    links: [['ladoo.net', 'https://ladoo.net/'], ['TikTok', 'https://www.tiktok.com/@ladooapp']],
  },
  {
    title: 'NASA', role: 'Robotics Intern', dates: 'Jul to Sep 2024', place: 'Ames Research Center, CA',
    lat: 37.409, lng: -122.064, status: 'confirmed', images: [],
    bullets: [
      'Co-authored a NASA technical memorandum on UAVs that find and kill desert locust swarms in Sub-Saharan Africa.',
      'Set up aircraft survey routing as a range-constrained Prize-Collecting TSP.',
      'Integrated thermal, hyperspectral, pheromone and GPS sensors into the proposed UAVs to detect and map swarms from about 1,600 m up.',
      'The design can target one swarm a day, which saves the crops of about 35,000 people a day.',
    ],
    links: [['Read the paper', 'https://ntrs.nasa.gov/citations/20240011386']],
  },
  {
    title: 'Acrescope', role: 'Founder', dates: 'Sep 2025 to Jun 2026', place: 'Sahel locust belt', zoom: 5,
    lat: 16.97, lng: 7.99, status: 'confirmed', images: [],
    bullets: [
      'A free locust-risk app for farmers. It builds on the NASA finding that stopping locusts early beats treating swarms.',
      'CatBoost models trained with AutoGluon on 40,000+ FAO RAMSES records and NASA satellite data: SMAP soil moisture, GPM rainfall, MODIS vegetation and land temperature, ERA5 wind.',
      'Tuned on 2025 and tested on held-out 2026 data: 86% of high-risk alerts matched real swarms and 93% of swarms were flagged.',
      '6,000+ sightings tracked.',
    ],
    links: [['App Store', 'https://apps.apple.com/us/app/fieldfriend/id6752820398']],
  },
  {
    title: 'Cleerly', role: 'Quality Engineering Intern, Medical AI', dates: 'Jun to Aug 2025', place: 'Denver, CO', zoom: 7,
    lat: 39.7392, lng: -104.9903, status: 'confirmed', images: [],
    bullets: [
      'Led the compliance transition to QMSR, the new medical technology regulation, and updated company practice with the R&amp;D department.',
      'Assessed supplier and third-party provider risk to make digital interactions with patients more secure.',
    ],
    links: [],
  },
  {
    title: 'UCLA', role: 'B.S. Computer Engineering', dates: 'Now', place: 'Westwood, Los Angeles',
    lat: 34.0689, lng: -118.4452, status: 'active', images: [],
    bullets: [
      'Bruin Formula Racing, X1 Robotics and the Taekwondo Club.',
      'Before UCLA: Fountain Valley High School, 4.0 unweighted GPA (4.50 weighted).',
    ],
    links: [],
  },
  {
    title: 'YC Startup School', role: 'Selected Attendee', dates: '2026', place: 'San Francisco, CA',
    lat: 37.7749, lng: -122.4194, status: 'confirmed', images: [],
    bullets: ['Hand-selected for the in-person 2026 cohort in San Francisco.'],
    links: [],
  },
  {
    title: 'LBC Laser MD', role: 'Growth Lead', dates: 'Jan 2023 to now', place: 'Long Beach, CA',
    lat: 33.7701, lng: -118.1937, status: 'active', images: [],
    bullets: [
      'Built an AI retention CRM that moves low-paying Groupon customers up to higher-profit services.',
      'Run the clinic\'s Instagram Reels and TikToks.',
    ],
    links: [],
  },
  {
    title: '4th Degree Black Belt', role: 'Instructor, Elevate Martial Arts', dates: 'Nov 2023 to Sep 2026', place: 'Orange County, CA',
    lat: 33.72, lng: -117.95, status: 'confirmed', images: [],
    bullets: ['Fourth-degree black belt in Taekwondo.', 'Taught children\'s classes.'],
    links: [],
  },
];
const N = SIGHTINGS.length;
SIGHTINGS.forEach(s => console.assert(s.title && isFinite(s.lat) && isFinite(s.lng) && /^(active|confirmed)$/.test(s.status), 'bad sighting', s));

// ---------- pixel ladoo ----------
const LADOO = [
  '....oooooooo....',
  '..ooabbaaaaaoo..',
  '.oabbaaaaaadaao.',
  '.oabaaaaaaaaaao.',
  'oaaaaaaaaaaaaaao',
  'oaawwwaaaawwwaao',
  'oaawkkaaaawkkaao',
  'oaawkkaaaawkkaao',
  'oaaaaaaaaaaaaado',
  'oadaakaaaakaaaao',
  '.oaaaakkkkaaaao.',
  '.oadaaaaaaaadao.',
  '..oodaaaaaadoo..',
  '....oooooooo....',
];
const PAL = { o: '#7a3b00', a: '#f89d51', b: '#ffd9a8', d: '#d9742a', w: '#ffffff', k: '#1a0800' };
console.assert(LADOO.every(r => r.length === 16), 'ladoo rows must be 16 wide');

function sprite(rows, pal) {
  const c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c.toDataURL();
}
const ladoo = sprite(LADOO, PAL);
document.documentElement.style.setProperty('--ladoo', `url(${ladoo})`);
document.head.insertAdjacentHTML('beforeend', `<link rel="icon" href="${ladoo}">`);

// ---------- state ----------
const $ = id => document.getElementById(id);
const root = $('console'), card = $('card'), panel = $('panel');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tracking = () => root.dataset.screen === 'tracker';
let map, markers = [], i = -1, typing;

function say(text) {
  $('live').textContent = text;
  clearInterval(typing);
  if (reduced) { $('ticker').textContent = text; return; }
  let k = 0;
  typing = setInterval(() => { $('ticker').textContent = text.slice(0, ++k); if (k >= text.length) clearInterval(typing); }, 16);
}

const bounds = () => L.latLngBounds(SIGHTINGS.map(s => [s.lat, s.lng])).pad(0.3);

// land.json: Natural Earth 1:110m countries plus US Census 1:10m states (both public domain),
// flattened to GeoJSON once. Hosted here so the map needs no tile server or API key.
const land = fetch('land.json').then(r => r.json());

function initMap() {
  map = L.map('map', { zoomControl: false, keyboard: false, minZoom: 2, maxZoom: 11, zoomSnap: 0.5, worldCopyJump: true, renderer: L.canvas({ padding: 0.5 }) });
  map.attributionControl.setPosition('bottomleft').setPrefix(false).addAttribution('Map data: Natural Earth, US Census');
  land.then(d => L.geoJSON(d, { interactive: false, style: { color: '#2fc9ff', weight: 1.5, fillColor: '#123463', fillOpacity: 1 } }).addTo(map))
    .catch(() => say('Map outlines failed to load. Pins still work.'));
  markers = SIGHTINGS.map((s, n) => L.marker([s.lat, s.lng], {
    keyboard: false,
    icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<button class="pin ${s.status}" aria-label="${s.title}"><i></i><span>${s.title}</span></button>` }),
    zIndexOffset: s.status === 'active' ? 500 : 0,
  }).on('click', () => go(n)).addTo(map));
  map.fitBounds(bounds(), { animate: false });
}

function start() {
  root.dataset.screen = 'tracker';
  $('nextBtn').textContent = 'Next >';
  if (map) map.invalidateSize(); else initMap();
  if (i < 0) say(`${N} sightings located. Press next.`);
}

function home() {
  root.dataset.screen = 'intro';
  $('nextBtn').textContent = 'Start >';
  panel.hidden = true;
  say('Press start');
}

function overview() {
  start();
  i = -1; card.hidden = true; panel.hidden = true;
  markers.forEach(m => m.getElement().firstChild.classList.remove('on'));
  map.flyToBounds(bounds(), { duration: reduced ? 0 : 1.2 });
  say(`${N} sightings located. Press next.`);
}

function go(n) {
  start();
  i = (n + N) % N;
  const s = SIGHTINGS[i], z = s.zoom || 9, size = map.getSize();
  card.innerHTML = `
    <button class="x" aria-label="Close">x</button>
    <div class="tag"><span class="dot ${s.status}"></span>${s.status} &middot; sighting ${i + 1}/${N}</div>
    <h2>${s.title}</h2>
    <p class="role">${s.role}</p>
    <p class="meta">${s.dates} &middot; ${s.place}</p>
    <div class="shots">${s.images.length ? s.images.map(src => `<img src="${src}" alt="${s.title}" loading="lazy">`).join('') : '<div>Image pending</div><div>Image pending</div>'}</div>
    <ul>${s.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
    <div class="links">${s.links.map(([label, url]) => `<a class="btn px orange" href="${url}" target="_blank" rel="noopener">${label}</a>`).join('')}</div>`;
  card.hidden = false; panel.hidden = true; card.scrollTop = 0;
  // Keep the pin clear of the card: card sits on the right on desktop, at the bottom on phones.
  const wide = matchMedia('(min-width: 769px)').matches;
  const shift = wide ? L.point((card.offsetWidth + 16) / 2, 0) : L.point(0, size.y * 0.25);
  map.flyTo(map.unproject(map.project([s.lat, s.lng], z).add(shift), z), z, { duration: reduced ? 0 : 1.4 });
  markers.forEach((m, k) => { m.getElement().firstChild.classList.toggle('on', k === i); m.setZIndexOffset(k === i ? 1000 : SIGHTINGS[k].status === 'active' ? 500 : 0); });
  say(`Sighting ${i + 1}/${N} · ${s.title} · ${s.place}`);
}

function openPanel(kind) {
  start();
  if (!panel.hidden && panel.dataset.kind === kind) { panel.hidden = true; return; }
  panel.dataset.kind = kind;
  panel.innerHTML = '<button class="x" aria-label="Close">x</button>' + (kind === 'log'
    ? `<h2>Activity log</h2><ol>${SIGHTINGS.map((s, n) => `<li><button data-go="${n}" class="${n === i ? 'on' : ''}"><span class="dot ${s.status}"></span>${String(n + 1).padStart(2, '0')} ${s.title}</button></li>`).join('')}</ol>`
    : `<h2>Help</h2>
       <p><span class="dot active"></span>Orange pin: active, still going.</p>
       <p><span class="dot confirmed"></span>Green pin: confirmed, done.</p>
       <p>Next and Prev (or the arrow keys) move between sightings. You can also click any pin.</p>
       <p>Log lists every sighting. Map zooms back out. Esc closes a panel.</p>`);
  panel.hidden = false;
}

// ---------- controls ----------
$('startBtn').onclick = start;
$('nextBtn').onclick = () => tracking() ? go(i + 1) : start();
$('prevBtn').onclick = () => go(i < 0 ? N - 1 : i - 1);
$('homeBtn').onclick = home;
$('helpBtn').onclick = () => openPanel('help');
$('logBtn').onclick = () => openPanel('log');
$('mapBtn').onclick = overview;
root.addEventListener('click', e => {
  if (e.target.closest('.x')) e.target.closest('.card, .panel').hidden = true;
  const jump = e.target.closest('[data-go]');
  if (jump) go(+jump.dataset.go);
});
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const onControl = e.target.closest?.('a, button');
  if (!tracking()) {
    if (e.key === 'ArrowRight' || (!onControl && (e.key === 'Enter' || e.key === ' '))) { e.preventDefault(); start(); }
  } else if (e.key === 'ArrowRight') go(i + 1);
  else if (e.key === 'ArrowLeft') go(i < 0 ? N - 1 : i - 1);
  else if (e.key === 'Escape') { if (!panel.hidden) panel.hidden = true; else card.hidden = true; }
});
