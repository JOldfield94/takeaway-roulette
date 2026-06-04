/* ── Takeaway Roulette — frontend app ── */

const CUISINE_ICONS = {
  pizza:          '🍕',
  italian:        '🍝',
  burgers:        '🍔',
  american:       '🍔',
  indian:         '🍛',
  curry:          '🍛',
  chinese:        '🥡',
  asian:          '🥢',
  japanese:       '🍣',
  sushi:          '🍣',
  thai:           '🌶️',
  korean:         '🍜',
  noodles:        '🍜',
  kebabs:         '🥙',
  turkish:        '🥙',
  greek:          '🫒',
  mediterranean:  '🫒',
  mexican:        '🌮',
  burritos:       '🌮',
  chicken:        '🍗',
  desserts:       '🍦',
  breakfast:      '🍳',
  sandwiches:     '🥪',
  'fish & chips': '🐟',
  vegan:          '🥗',
  vegetarian:     '🥗',
  healthy:        '🥗',
  caribbean:      '🌴',
  lebanese:       '🫙',
  vietnamese:     '🍲',
  groceries:      '🛒',
  convenience:    '🛒',
  coffee:         '☕',
  cafe:           '☕',
  salads:         '🥗',
  british:        '🍺',
  halal:          '🌙',
  bakery:         '🥐',
  cakes:          '🎂',
  'bubble tea':   '🧋',
  african:        '🌍',
  'middle eastern': '🫙',
  pasta:          '🍝',
  lucky:          '🎲',
};

// Ordered priority for cuisine display
const CUISINE_ORDER = [
  'pizza', 'burgers', 'indian', 'chinese', 'japanese', 'kebabs', 'thai',
  'chicken', 'mexican', 'greek', 'desserts', 'italian', 'american', 'asian',
  'sushi', 'curry', 'noodles', 'turkish', 'lebanese', 'breakfast',
  'mediterranean', 'vietnamese', 'korean', 'caribbean', 'african', 'british',
  'vegan', 'vegetarian', 'fish & chips', 'coffee', 'healthy',
];

/* ── State ── */
let state = {
  postcode: '',
  allRestaurants: [],
  cuisineMap: {},        // { cuisineName: [restaurant, ...] }
  selectedCuisine: null,
  lastPick: null,
};

/* ── Helpers ── */
function goToStep(id) {
  document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg || '';
}

function validateUKPostcode(raw) {
  const cleaned = raw.replace(/\s/g, '').toUpperCase();
  // Full postcode or outcode
  return /^[A-Z]{1,2}[0-9][0-9A-Z]?[0-9][A-Z]{2}$/.test(cleaned)
      || /^[A-Z]{1,2}[0-9][0-9A-Z]?$/.test(cleaned);
}

/* ── Step 1: Postcode submission ── */
function submitPostcode() {
  const raw = document.getElementById('postcode-input').value.trim();
  setError('pc-err', '');

  if (!raw) { setError('pc-err', 'Please enter your postcode.'); return; }
  if (!validateUKPostcode(raw)) { setError('pc-err', 'That doesn\'t look like a valid UK postcode — try again.'); return; }

  state.postcode = raw.toUpperCase().replace(/([A-Z0-9]+)\s*([0-9][A-Z]{2})$/i, '$1 $2');
  fetchRestaurants();
}

/* ── Step 2: Fetch from our proxy backend ── */
async function fetchRestaurants() {
  const pc = state.postcode.replace(/\s/g, '');
  document.getElementById('loading-pc').textContent = state.postcode;
  goToStep('step-loading');

  try {
    const res = await fetch(`/api/restaurants/${encodeURIComponent(pc)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Server error ${res.status}`);
    }

    const data = await res.json();
    const restaurants = data.Restaurants || [];

    if (!restaurants.length) {
      setError('pc-err', 'No restaurants found for that postcode — try a nearby one.');
      goToStep('step-postcode');
      return;
    }

    state.allRestaurants = restaurants;
    state.cuisineMap = buildCuisineMap(restaurants);
    state.selectedCuisine = null;
    state.lastPick = null;

    // Update cuisine step UI
    document.getElementById('cuisine-pc').textContent = state.postcode;
    document.getElementById('rest-count-text').textContent =
      `${restaurants.length} restaurant${restaurants.length !== 1 ? 's' : ''}`;
    document.getElementById('result-pc').textContent = state.postcode;

    renderCuisineGrid();
    goToStep('step-cuisine');

  } catch (err) {
    setError('pc-err', `Could not load restaurants: ${err.message}`);
    goToStep('step-postcode');
  }
}

/* ── Build cuisine → restaurants map ── */
function buildCuisineMap(restaurants) {
  const map = {};
  restaurants.forEach(r => {
    (r.CuisineTypes || []).forEach(ct => {
      const key = ct.Name.toLowerCase();
      if (!map[key]) map[key] = [];
      map[key].push(r);
    });
  });
  // Lucky dip = all restaurants
  map['lucky'] = restaurants;
  return map;
}

/* ── Render cuisine grid ── */
function renderCuisineGrid() {
  const grid = document.getElementById('cuisine-grid');
  grid.innerHTML = '';

  const available = Object.keys(state.cuisineMap).filter(k => k !== 'lucky');
  // Sort: priority-ordered first, then alphabetical remainder, then lucky last
  const ordered   = CUISINE_ORDER.filter(k => available.includes(k));
  const remainder = available.filter(k => !CUISINE_ORDER.includes(k)).sort();
  const all       = [...ordered, ...remainder.slice(0, 10), 'lucky'];

  all.forEach(key => {
    const count = state.cuisineMap[key]?.length || 0;
    const label = key === 'lucky' ? 'Lucky Dip'
                : key.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const icon  = CUISINE_ICONS[key] || '🍽️';

    const card = document.createElement('div');
    card.className = 'cuisine-card' + (state.selectedCuisine === key ? ' selected' : '');
    card.innerHTML = `
      <span class="c-icon">${icon}</span>
      <span class="c-name">${label}</span>
      <span class="c-count">${key === 'lucky' ? state.allRestaurants.length : count}</span>
    `;
    card.addEventListener('click', () => selectCuisine(key, card));
    grid.appendChild(card);
  });
}

function selectCuisine(key, el) {
  document.querySelectorAll('.cuisine-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  state.selectedCuisine = key;
  setError('cuis-err', '');
}

/* ── Step 3: Spin for a restaurant ── */
const CUISINE_EMOJIS = Object.values(CUISINE_ICONS);

function spinRestaurant() {
  if (!state.selectedCuisine) {
    setError('cuis-err', 'Pick a cuisine first.');
    return;
  }
  setError('cuis-err', '');

  const pool = state.cuisineMap[state.selectedCuisine] || [];
  if (!pool.length) { setError('cuis-err', 'No restaurants for that cuisine.'); return; }

  // Show spin animation
  const icon = CUISINE_ICONS[state.selectedCuisine] || '🍽️';
  document.getElementById('spin-emoji').textContent = icon;
  document.getElementById('spinning-count').textContent =
    `${pool.length} ${state.selectedCuisine === 'lucky' ? 'restaurants' : state.selectedCuisine + ' restaurants'}`;
  goToStep('step-spinning');

  // Animate emoji cycling
  const emojis = Object.values(CUISINE_ICONS).filter(e => e !== '🎲');
  let i = 0;
  const ticker = setInterval(() => {
    document.getElementById('spin-emoji').textContent = emojis[i % emojis.length];
    i++;
  }, 80);

  setTimeout(() => {
    clearInterval(ticker);
    document.getElementById('spin-emoji').textContent = icon;

    // Prefer open restaurants; avoid repeating last pick
    const openPool    = pool.filter(r => r.IsOpenNow);
    const pickFrom    = openPool.length ? openPool : pool;
    const deduplicated = pickFrom.filter(r => r.Name !== (state.lastPick?.Name));
    const finalPool   = deduplicated.length ? deduplicated : pickFrom;

    const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
    state.lastPick = pick;

    renderResult(pick, openPool.length > 0);
    goToStep('step-result');
  }, 1600);
}

/* ── Render result card ── */
function renderResult(r, anyOpen) {
  const isOpen      = !!r.IsOpenNow;
  const isNew       = !!r.IsNew;
  const name        = r.Name || 'Restaurant';
  const logo        = r.LogoUrl || '';
  const uniqueName  = r.UniqueName || '';

  const rating      = r.RatingStars || r.Rating?.Average || 0;
  const ratingCount = r.NumberOfRatings || r.Rating?.Count || 0;

  const address     = [r.Address?.FirstLine, r.Address?.City, r.Address?.Postcode]
                        .filter(Boolean).join(', ');

  const cuisines    = (r.CuisineTypes || []).map(c => c.Name).slice(0, 6);

  // Delivery info
  const etaLow  = r.DeliveryEtaMinutes?.RangeLower;
  const etaHigh = r.DeliveryEtaMinutes?.RangeUpper;
  const eta     = (etaLow && etaHigh) ? `${etaLow}–${etaHigh} min` : null;

  const deliveryCharge = r.DeliveryCharge;
  const delivery = deliveryCharge === 0 ? 'Free delivery'
                 : deliveryCharge != null ? `£${deliveryCharge.toFixed(2)}`
                 : null;

  const minOrder = r.MinimumDeliveryValue != null
                 ? `£${r.MinimumDeliveryValue.toFixed(2)}`
                 : null;

  // Star display
  const filled   = Math.round(rating);
  const starsHtml = Array.from({length: 5}, (_, i) =>
    `<span style="opacity:${i < filled ? 1 : 0.25}">★</span>`
  ).join('');

  // Build just-eat URL
  const jeUrl = uniqueName
    ? `https://www.just-eat.co.uk/restaurants/${uniqueName}/menu`
    : `https://www.just-eat.co.uk/restaurants?q=${encodeURIComponent(name)}`;

  // Store URL for order button
  document.getElementById('justeat-link').dataset.url = jeUrl;

  const card = document.getElementById('result-card');
  card.innerHTML = `
    <div class="rc-top">
      ${logo
        ? `<img class="rc-logo" src="${logo}" alt="${name}" onerror="this.parentNode.replaceChild(makePlaceholder('${icon(cuisines)}'), this)">`
        : `<div class="rc-logo-placeholder">${icon(cuisines)}</div>`
      }
      <div style="flex:1;min-width:0">
        <div class="rc-badges">
          <span class="badge ${isOpen ? 'badge-open' : 'badge-closed'}">
            ${isOpen ? '● Open now' : '○ Closed'}
          </span>
          ${isNew ? '<span class="badge badge-new">✦ New</span>' : ''}
        </div>
        <div class="rc-name">${name}</div>
        ${address ? `<div class="rc-address">${address}</div>` : ''}
      </div>
    </div>

    <div class="rc-divider"></div>

    <div class="rc-stats">
      ${rating ? `
        <div class="rc-stat">
          <div class="rc-stat-label">Rating</div>
          <div class="rc-stat-value">
            <span class="stars">${starsHtml}</span>
            ${rating.toFixed(1)}
          </div>
          ${ratingCount ? `<div style="font-size:11px;color:var(--muted);margin-top:2px">${ratingCount.toLocaleString()} reviews</div>` : ''}
        </div>
      ` : ''}
      ${eta ? `
        <div class="rc-stat">
          <div class="rc-stat-label">Delivery time</div>
          <div class="rc-stat-value">${eta}</div>
        </div>
      ` : ''}
      ${delivery ? `
        <div class="rc-stat">
          <div class="rc-stat-label">Delivery fee</div>
          <div class="rc-stat-value">${delivery}</div>
        </div>
      ` : ''}
      ${minOrder ? `
        <div class="rc-stat">
          <div class="rc-stat-label">Min. order</div>
          <div class="rc-stat-value">${minOrder}</div>
        </div>
      ` : ''}
    </div>

    ${cuisines.length ? `
      <div class="rc-cuisines">
        ${cuisines.map(c => `<span class="cuisine-pill">${c}</span>`).join('')}
      </div>
    ` : ''}

    ${!isOpen && anyOpen ? `
      <div class="rc-warning">
        ⚠ This one is currently closed. Hit "Spin again" to find an open restaurant.
      </div>
    ` : ''}
  `;
}

/* ── Small helpers ── */
function icon(cuisines) {
  if (!cuisines.length) return '🍽️';
  const key = cuisines[0].toLowerCase();
  return CUISINE_ICONS[key] || '🍽️';
}

function makePlaceholder(emoji) {
  const div = document.createElement('div');
  div.className = 'rc-logo-placeholder';
  div.textContent = emoji;
  return div;
}

function handleOrder(e) {
  e.preventDefault();
  const url = document.getElementById('justeat-link').dataset.url;
  if (url) window.open(url, '_blank', 'noopener');
}

/* ── Keyboard support ── */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('postcode-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') submitPostcode();
  });
});

/* ── PWA install prompt ── */
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;

  if (sessionStorage.getItem('installDismissed')) return;

  const banner = document.createElement('div');
  banner.id = 'install-banner';
  banner.innerHTML = `
    <div style="
      position:fixed;bottom:20px;left:50%;transform:translateX(-50%);
      width:calc(100% - 40px);max-width:480px;
      background:#1a1713;border:1px solid #524a3c;border-radius:14px;
      padding:14px 16px;display:flex;align-items:center;gap:12px;
      z-index:9999;box-shadow:0 8px 32px rgba(0,0,0,0.5);
      font-family:'DM Sans',sans-serif;
    ">
      <img src="/icons/icon-192.png" style="width:40px;height:40px;border-radius:10px;flex-shrink:0" />
      <div style="flex:1;min-width:0">
        <div style="font-size:14px;font-weight:600;color:#f0ead8;margin-bottom:2px">Add to Home Screen</div>
        <div style="font-size:12px;color:#8a7f6e">Install for quick access, like a real app</div>
      </div>
      <button id="install-btn" style="padding:8px 16px;background:#f5640a;color:#fff;border:none;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;flex-shrink:0;white-space:nowrap">Install</button>
      <button id="install-dismiss" style="background:none;border:none;color:#8a7f6e;font-size:20px;cursor:pointer;padding:4px;flex-shrink:0;line-height:1">×</button>
    </div>
  `;
  document.body.appendChild(banner);

  document.getElementById('install-btn').addEventListener('click', async () => {
    banner.remove();
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
  });

  document.getElementById('install-dismiss').addEventListener('click', () => {
    banner.remove();
    sessionStorage.setItem('installDismissed', '1');
  });
});

window.addEventListener('appinstalled', () => {
  const b = document.getElementById('install-banner');
  if (b) b.remove();
  deferredInstallPrompt = null;
});
