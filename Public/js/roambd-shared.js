// ================= ROAMBD SHARED CONFIGURATION, SESSION, RBAC & DATASETS =================

if (window.tailwind) {
  window.tailwind.config = {
    theme: {
      extend: {
        fontFamily: {
          sans: ['"Plus Jakarta Sans"', 'sans-serif'],
          serif: ['"Playfair Display"', 'serif'],
          mono: ['"Space Mono"', 'monospace'],
        },
        colors: {
          cream: {
            50: '#FCFBF9',
            100: '#F8F7F3',
            200: '#F3EFE6',
            300: '#E8E3D8',
          },
          forest: {
            50: '#F2F7F4',
            100: '#EBF2EE',
            200: '#D4E4DC',
            600: '#21684C',
            700: '#184D38',
            800: '#133E2D',
            900: '#0E2E22',
          }
        }
      }
    }
  };
}

const NODE_API_BASE = (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  ? `${window.location.origin}/api`
  : 'http://localhost:5000/api';

const ROAMBD_KEYS = {
  SESSION: 'roambd_active_session_v1',
  USERS: 'roambd_registered_users_v2',
  WISHLIST: 'roambd_saved_wishlist_v1',
  PASSPORT: 'roambd_travel_passport_v2',
  ROUTE: 'roambd_optimized_route_v1',
  PERMIT: 'roambd_last_permit_pass',
  DESTINATIONS: 'roambd_destinations_cache_v1',
  GUIDES: 'roambd_verified_guides_v1',
  GUIDE_QUEUE: 'roambd_guide_verification_queue_v1',
  DARK_MODE: 'roambd_dark_mode'
};

const ALL_BD_DIVISIONS = ['Dhaka', 'Chattogram', 'Sylhet', 'Khulna', 'Rajshahi', 'Barishal', 'Rangpur', 'Mymensingh'];

const ROUTE_COORDINATES = {
  "Dhaka": [23.8103, 90.4125],
  "Chattogram": [22.3569, 91.7832],
  "Sylhet": [24.8949, 91.8687],
  "Khulna": [22.8456, 89.5403],
  "Cox's Bazar": [21.4272, 91.9702],
  "Saint Martin's": [20.6237, 92.3234],
  "Sajek Valley": [23.3818, 92.2938],
  "Srimangal": [24.3065, 91.7496],
  "Sundarbans": [22.4633, 89.5960],
  "Paharpur": [25.0311, 88.9768]
};

function haversineKm(coordA, coordB) {
  if (!coordA || !coordB) return 100;
  const toRad = deg => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(coordB[0] - coordA[0]);
  const dLon = toRad(coordB[1] - coordA[1]);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(coordA[0])) * Math.cos(toRad(coordB[0])) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function withTimeout(promise, ms = 3500) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), ms))
  ]);
}

function updateDatabaseBadge(isLive, label) {
  const badge = document.getElementById('db-status-badge');
  if (!badge) return;
  if (isLive) {
    badge.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-900 text-emerald-300 border border-emerald-700 text-[10px] font-mono';
    badge.innerHTML = `<i class="fa-solid fa-database text-emerald-400"></i> <span>${label || 'Node.js + FreeDB MySQL Live'}</span>`;
  } else {
    badge.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-900 text-cream-300 border border-neutral-700 text-[10px] font-mono';
    badge.innerHTML = `<i class="fa-solid fa-database text-amber-300"></i> <span>${label || 'Local Cache Mode'}</span>`;
  }
}

// ================= AUTHENTICATED SESSION & BUILTIN ACCOUNTS =================
const BUILTIN_USERS = [
  {
    name: "Tanvir Ahmed",
    email: "tanvir.ahmed@example.com",
    password: "password123",
    role: "tourist",
    phone: "+880 1711-223344",
    gender: "Male",
    address: "Dhanmondi, Dhaka",
    emergency: "Farhana Ahmed (+880 1811-998877)",
    bio: "Exploring heritage architecture, tea gardens, and coastal routes across Bangladesh."
  },
  {
    name: "Mahmudul Hasan",
    email: "mahmud.guide@example.com",
    password: "password123",
    role: "guide",
    phone: "+880 1712-987654",
    gender: "Male",
    address: "Khulna Sadar, Khulna",
    region: "Sundarbans & Bagerhat Heritage",
    exp: "11 Years",
    languages: "Bangla, English",
    license: "BPC-2018-KHULNA-084",
    nid: "1990479102834",
    bio: "Certified wildlife naturalist specializing in Sundarbans waterways and Sixty Dome Mosque."
  },
  {
    name: "System Administrator",
    email: "admin@roambd.com",
    password: "admin123",
    role: "admin",
    phone: "+880 1320-169999",
    gender: "Not Specified",
    address: "Agargaon Tourism Bhaban, Dhaka",
    bio: "National tourism directory administrator & guide verification officer."
  }
];

function loadRegisteredUsers() {
  try {
    const stored = JSON.parse(localStorage.getItem(ROAMBD_KEYS.USERS) || "[]");
    const merged = [...BUILTIN_USERS];
    stored.forEach(u => {
      if (!merged.some(b => b.email.toLowerCase() === u.email.toLowerCase())) {
        merged.push(u);
      } else {
        const idx = merged.findIndex(b => b.email.toLowerCase() === u.email.toLowerCase());
        merged[idx] = { ...merged[idx], ...u };
      }
    });
    return merged;
  } catch (e) {
    return [...BUILTIN_USERS];
  }
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem(ROAMBD_KEYS.USERS, JSON.stringify(users));
  } catch (e) {}
}

function getActiveSession() {
  try {
    const raw = localStorage.getItem(ROAMBD_KEYS.SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.email && parsed.role ? parsed : null;
  } catch (e) {
    return null;
  }
}

function setActiveSession(user) {
  try {
    if (!user) {
      localStorage.removeItem(ROAMBD_KEYS.SESSION);
    } else {
      localStorage.setItem(ROAMBD_KEYS.SESSION, JSON.stringify(user));
    }
  } catch (e) {}
}

function clearActiveSession() {
  try {
    localStorage.removeItem(ROAMBD_KEYS.SESSION);
  } catch (e) {}
}

function getCurrentRole() {
  const session = getActiveSession();
  return session && session.role ? session.role : 'guest';
}

// ================= ROLE-BASED ACCESS CONTROL FOR THE 6 FEATURE PAGES =================
const ROLE_FEATURES = [
  {
    id: 'permit',
    href: 'permit-pass.html',
    title: 'Automated Permit & Safety Pass',
    badge: 'Tourist Feature 1',
    desc: 'Generate printable Digital Travel Clearance Certificates and check monsoon/checkpoint rules.',
    icon: 'fa-passport',
    accentBg: 'bg-forest-100 text-forest-700 group-hover:bg-forest-700 group-hover:text-white',
    badgeClass: 'bg-forest-50 text-forest-800',
    ctaClass: 'text-forest-700',
    allowedRoles: ['tourist'],
    returnHref: 'index.html?page=planner',
    returnLabel: 'Trip Planner'
  },
  {
    id: 'route',
    href: 'route-analyzer.html',
    title: 'Smart Route & Transit Analyzer',
    badge: 'Tourist Feature 2',
    desc: 'Sequence multi-stop trips, compare Rail, Coach, Flight & Launch fares, and plot on map.',
    icon: 'fa-route',
    accentBg: 'bg-forest-100 text-forest-700 group-hover:bg-forest-700 group-hover:text-white',
    badgeClass: 'bg-forest-50 text-forest-800',
    ctaClass: 'text-forest-700',
    allowedRoles: ['tourist'],
    returnHref: 'index.html?page=planner',
    returnLabel: 'Trip Planner'
  },
  {
    id: 'passport',
    href: 'travel-passport.html',
    title: '8-Division Travel Passport',
    badge: 'Tourist Feature 3',
    desc: 'Log visited divisions, earn Eco-Steward points, track CO₂ footprint, and unlock badges.',
    icon: 'fa-earth-asia',
    accentBg: 'bg-forest-100 text-forest-700 group-hover:bg-forest-700 group-hover:text-white',
    badgeClass: 'bg-forest-50 text-forest-800',
    ctaClass: 'text-forest-700',
    allowedRoles: ['tourist'],
    returnHref: 'index.html?page=home',
    returnLabel: 'Explorer Home'
  },
  {
    id: 'briefing',
    href: 'expedition-briefing.html',
    title: 'Expedition Safety Briefing',
    badge: 'Guide Feature 4',
    desc: 'Calculate 1:8 guide ratios, flag life-jacket shortages, and copy pre-trip group briefings.',
    icon: 'fa-clipboard-check',
    accentBg: 'bg-amber-100 text-amber-800 group-hover:bg-amber-600 group-hover:text-white',
    badgeClass: 'bg-amber-50 text-amber-900',
    ctaClass: 'text-amber-800',
    allowedRoles: ['guide'],
    returnHref: 'index.html?page=guide',
    returnLabel: 'Guide Portal'
  },
  {
    id: 'verification',
    href: 'guide-verification.html',
    title: 'Guide Credential Pipeline',
    badge: 'Admin Feature 5',
    desc: 'Audit Smart NID uniqueness, BPC/CHT license validity, trust scores, and live verification.',
    icon: 'fa-id-card-clip',
    accentBg: 'bg-purple-100 text-purple-800 group-hover:bg-purple-700 group-hover:text-white',
    badgeClass: 'bg-purple-50 text-purple-900',
    ctaClass: 'text-purple-800',
    allowedRoles: ['admin'],
    returnHref: 'index.html?page=admin',
    returnLabel: 'Admin Desk'
  },
  {
    id: 'coverage',
    href: 'coverage-analyzer.html',
    title: '8-Division Coverage Analyzer',
    badge: 'Admin Feature 6',
    desc: 'Monitor national spot density, verified guide distribution, ratings, and regional gap alerts.',
    icon: 'fa-chart-pie',
    accentBg: 'bg-purple-100 text-purple-800 group-hover:bg-purple-700 group-hover:text-white',
    badgeClass: 'bg-purple-50 text-purple-900',
    ctaClass: 'text-purple-800',
    allowedRoles: ['admin'],
    returnHref: 'index.html?page=admin',
    returnLabel: 'Admin Desk'
  }
];

function getAllowedFeaturesForRole(role) {
  return ROLE_FEATURES.filter(f => f.allowedRoles.includes(role));
}

function canAccessFeature(featureId, role = getCurrentRole()) {
  const feat = ROLE_FEATURES.find(f => f.id === featureId);
  return Boolean(feat && feat.allowedRoles.includes(role));
}

function getDefaultPortalForRole(role = getCurrentRole()) {
  if (role === 'guide') return 'index.html?page=guide';
  if (role === 'admin') return 'index.html?page=admin';
  if (role === 'tourist') return 'index.html?page=home';
  return 'index.html?page=home';
}

function getRoleDisplayName(role) {
  if (role === 'tourist') return 'Tourist / Explorer';
  if (role === 'guide') return 'Verified Tour Guide';
  if (role === 'admin') return 'System Admin';
  return 'Guest Visitor';
}

// ================= SHARED FEATURE PAGE SHELL & ROUTE GUARD =================
function initFeaturePageShell(config) {
  initSavedAppearance();

  const role = getCurrentRole();
  const session = getActiveSession();
  const feature = ROLE_FEATURES.find(f => f.id === config.featureId);
  const allowedRoles = config.allowedRoles || (feature ? feature.allowedRoles : []);
  const isAuthorized = allowedRoles.includes(role);

  const shellHeader = document.getElementById('feature-shell-header');
  if (shellHeader) {
    const allowedNavLinks = getAllowedFeaturesForRole(role)
      .map(f => {
        const isCurrent = f.id === config.featureId;
        return `<a href="${f.href}" class="${isCurrent ? 'text-forest-800 font-bold border-b-2 border-forest-700 pb-1' : 'text-slate-600 hover:text-forest-800 pb-1 border-b-2 border-transparent'} text-xs transition whitespace-nowrap">${f.title}</a>`;
      })
      .join('');

    const initials = session && session.name
      ? session.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
      : 'GU';

    const portalHref = getDefaultPortalForRole(role);
    const portalLabel = role === 'guide' ? 'Guide Portal' : role === 'admin' ? 'Admin Desk' : 'Main Portal';

    shellHeader.innerHTML = `
      <div class="bg-black text-cream-200 px-3 sm:px-6 py-1.5 text-[11px] flex items-center justify-between border-b border-neutral-800 sticky top-0 z-50">
        <div class="flex items-center gap-2.5">
          <a href="${portalHref}" class="inline-flex items-center gap-1.5 text-emerald-300 font-semibold tracking-wide">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>RoamBD</span>
          </a>
          <span id="db-status-badge" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-900 text-cream-300 border border-neutral-700 text-[10px] font-mono">
            <i class="fa-solid fa-shield-halved text-emerald-400"></i>
            <span>${getRoleDisplayName(role)}</span>
          </span>
        </div>
        <div class="flex items-center gap-2">
          <div class="flex items-center bg-neutral-900 p-0.5 rounded-full border border-neutral-700">
            <button id="btn-highfi" onclick="setFidelity('high')" class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-forest-600 text-white transition">High-Fi</button>
            <button id="btn-lowfi" onclick="setFidelity('low')" class="px-2.5 py-0.5 rounded-full text-[11px] font-medium text-cream-300 hover:text-white transition">Wireframe</button>
          </div>
          <button id="btn-darkmode" onclick="toggleDarkMode()" class="bg-neutral-900 hover:bg-neutral-800 text-white border border-neutral-700 px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition">
            <i id="darkmode-icon" class="fa-solid fa-moon text-amber-300"></i>
            <span id="darkmode-text" class="hidden sm:inline">Black Dark</span>
          </button>
          <a href="tel:999" class="bg-red-600 hover:bg-red-700 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 transition">
            <i class="fa-solid fa-phone-volume"></i>
            <span>SOS 999</span>
          </a>
        </div>
      </div>

      <nav id="feature-subnav" class="bg-cream-100/95 backdrop-blur-md border-b border-cream-300/80 px-4 sm:px-8 py-3.5 sticky top-[31px] z-40">
        <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <a href="${portalHref}" class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-xl bg-forest-700 flex items-center justify-center text-white text-sm shadow-xs">
                <i class="fa-solid fa-location-dot"></i>
              </div>
              <span class="text-xl font-extrabold tracking-tight text-forest-900">RoamBD</span>
            </a>
            <a href="${portalHref}" class="ml-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-cream-300 hover:border-forest-600 text-xs font-bold text-slate-700 transition">
              <i class="fa-solid fa-arrow-left text-[10px]"></i>
              <span>${portalLabel}</span>
            </a>
          </div>

          <div class="hidden lg:flex items-center gap-6 overflow-x-auto no-scrollbar">
            ${allowedNavLinks}
          </div>

          <div class="flex items-center gap-2.5">
            ${session ? `
              <div class="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white border border-cream-300 text-xs">
                <span class="w-6 h-6 rounded-full bg-forest-700 text-white text-[10px] font-bold flex items-center justify-center">${initials}</span>
                <span class="font-bold text-slate-900 hidden sm:inline">${session.name}</span>
                <span class="text-[10px] font-semibold text-forest-700 bg-forest-50 px-2 py-0.5 rounded-full">${getRoleDisplayName(role)}</span>
              </div>
              <button onclick="signOutFromFeaturePage()" class="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-1.5 rounded-full text-xs font-bold transition">
                Sign Out
              </button>
            ` : `
              <a href="index.html?page=auth" class="bg-forest-700 hover:bg-forest-800 text-white px-4 py-1.5 rounded-full text-xs font-bold transition">
                Sign In
              </a>
            `}
          </div>
        </div>
      </nav>
    `;
    syncDarkModeButtonUI();
  }

  const mainEl = document.getElementById('feature-main-content');
  const blockedEl = document.getElementById('feature-access-denied');

  if (!isAuthorized) {
    if (mainEl) mainEl.remove();
    if (blockedEl) {
      const requiredLabel = allowedRoles.map(getRoleDisplayName).join(' or ');
      blockedEl.classList.remove('hidden');
      blockedEl.innerHTML = `
        <div class="max-w-xl mx-auto my-12 bg-white border border-red-200 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-2xl border border-red-200">
            <i class="fa-solid fa-lock"></i>
          </div>
          <span class="inline-block px-3 py-1 rounded-full bg-red-50 text-red-700 text-[10px] font-extrabold uppercase tracking-widest">Role-Based Access Control</span>
          <h1 class="font-serif text-2xl sm:text-3xl font-bold text-slate-900">Access Restricted</h1>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            <strong>${feature ? feature.title : 'This workspace'}</strong> is restricted to <strong>${requiredLabel}</strong> accounts.
            You are currently signed in as <strong>${getRoleDisplayName(role)}</strong>${session ? ` (${session.email})` : ''}.
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a href="${getDefaultPortalForRole(role)}" class="bg-forest-700 hover:bg-forest-800 text-white font-bold px-5 py-2.5 rounded-full text-xs transition">
              Return to My Portal
            </a>
            <a href="index.html?page=auth" class="bg-white hover:bg-cream-50 text-slate-800 border border-cream-300 font-bold px-5 py-2.5 rounded-full text-xs transition">
              Switch Account / Sign In
            </a>
          </div>
        </div>
      `;
    }
    return false;
  }

  if (mainEl) mainEl.classList.remove('hidden');
  if (blockedEl) blockedEl.classList.add('hidden');
  return true;
}

function signOutFromFeaturePage() {
  clearActiveSession();
  window.location.href = 'index.html?page=auth';
}

// ================= SHARED CURATED DATASETS & LOCAL STORAGE SYNC =================
const AUTHENTIC_PLACE_IMAGES = [
  { match: "cox", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Cox%27s_Bazar_Beach.JPG?width=900" },
  { match: "sundarban", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Boat,_trees_and_water_in_Sundarbans.jpg?width=900" },
  { match: "sajek", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Sajek_Valley_2.jpg?width=900" },
  { match: "srimangal", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Srimangal_Tea_garden.jpg?width=900" },
  { match: "sixty dome", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Shat_Gambuj_Mosque.jpg?width=900" },
  { match: "shat gambuj", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Shat_Gambuj_Mosque.jpg?width=900" },
  { match: "kaptai", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Kaptai_Lake_(19833365911).jpg?width=900" },
  { match: "saint martin", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Saint_Martin%27s_Island.JPG?width=900" },
  { match: "paharpur", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Aerial_view_of_Somapura_Mahavihara.jpg?width=900" },
  { match: "somapura", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Aerial_view_of_Somapura_Mahavihara.jpg?width=900" },
  { match: "kuakata", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Beautiful_Kuakata_Beach.jpg?width=900" },
  { match: "tanguar", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Tanguar_Haor.jpg?width=900" },
  { match: "lalbagh", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Lalbagh_Fort,_Dhaka,_Bangladesh.jpg?width=900" },
  { match: "birishiri", url: "https://commons.wikimedia.org/wiki/Special:FilePath/Birishiri,_Netrokona.jpg?width=900" }
];

function resolveDestinationImage(title, rawUrl) {
  const normalizedTitle = (title || "").toLowerCase();
  const matched = AUTHENTIC_PLACE_IMAGES.find(entry => normalizedTitle.includes(entry.match));
  if (matched && (!rawUrl || rawUrl.includes("images.unsplash.com"))) {
    return matched.url;
  }
  return rawUrl || (matched ? matched.url : "https://commons.wikimedia.org/wiki/Special:FilePath/Srimangal_Tea_garden.jpg?width=900");
}

const DEFAULT_DESTINATIONS = [
  {
    id: 1, title: "Cox's Bazar Sea Beach", district: "Chattogram", category: "beach", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Cox%27s_Bazar_Beach.JPG?width=900", rating: "4.9", badge: "BEACH",
    subtitle: "Long coastlines & golden sunsets",
    description: "The world's longest natural sandy sea beach stretching 120 km along the Bay of Bengal, framed by Marine Drive, Inani coral stones, and Himchari waterfalls.",
    transit: "Direct Dhaka–Cox's Bazar Express Rail or Domestic Flight (CXB).", bestSeason: "November to March",
    etiquette: "Swim inside green-flagged zones monitored by lifeguards and Tourist Police."
  },
  {
    id: 2, title: "Sundarbans", district: "Khulna", category: "forest", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Boat,_trees_and_water_in_Sundarbans.jpg?width=900", rating: "4.8", badge: "WILDLIFE",
    subtitle: "Mangrove waterways & wild encounters",
    description: "UNESCO World Heritage mangrove forest home to the Royal Bengal Tiger, spotted deer, estuarine crocodiles, and tranquil tidal creeks.",
    transit: "Khulna or Mongla river port launch expeditions.", bestSeason: "November to February",
    etiquette: "Forest Department permit and armed eco-guard escort mandatory."
  },
  {
    id: 3, title: "Sajek Valley", district: "Rangamati, Chattogram", category: "hill", season: "monsoon",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sajek_Valley_2.jpg?width=900", rating: "4.7", badge: "HILLS",
    subtitle: "Cloud-kissed hills & mountain stays",
    description: "High-altitude ridge valley 1,800 feet above sea level surrounded by Lusai peaks, drifting morning clouds, and Konglak Hill.",
    transit: "Khagrachhari town via Dighinala Chander Gari convoy.", bestSeason: "August to February",
    etiquette: "Carry National ID or Passport for Baghaihat checkpoint clearance."
  },
  {
    id: 4, title: "Srimangal", district: "Sylhet", category: "tea", season: "year-round",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Srimangal_Tea_garden.jpg?width=900", rating: "4.9", badge: "NATURE ESCAPE",
    subtitle: "Tea trails & quiet forest walks",
    description: "Rolling emerald tea estates, Lawachara tropical rainforest, Madhabpur Lake, and famous seven-layer spiced tea.",
    transit: "Parabat or Upaban Express train from Dhaka to Srimangal.", bestSeason: "Year-round",
    etiquette: "Request permission before entering private tea garden blocks."
  },
  {
    id: 5, title: "Sixty Dome Mosque", district: "Bagerhat, Khulna", category: "historical", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Shat_Gambuj_Mosque.jpg?width=900", rating: "4.8", badge: "HERITAGE",
    subtitle: "15th-century terracotta mosque city",
    description: "Built by Khan Jahan Ali in the 1450s, this UNESCO World Heritage monument features 60 stone pillars and 77 domes.",
    transit: "Padma Bridge highway via Khulna–Bagerhat corridor.", bestSeason: "October to March",
    etiquette: "Dress modestly and remove footwear before entering prayer halls."
  },
  {
    id: 6, title: "Kaptai Lake & Shuvolong", district: "Rangamati, Chattogram", category: "hill", season: "monsoon",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Kaptai_Lake_(19833365911).jpg?width=900", rating: "4.8", badge: "LAKE & HILLS",
    subtitle: "Lakeside mornings & boat rides",
    description: "Serene turquoise lake channels surrounded by green hill islands, hanging bridges, and cascading Shuvolong waterfalls.",
    transit: "Direct highway from Chattogram to Rangamati Reserve Bazar.", bestSeason: "July to January",
    etiquette: "Wear life jackets during long-distance wooden boat crossings."
  },
  {
    id: 7, title: "Saint Martin's Island", district: "Cox's Bazar, Chattogram", category: "beach", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Saint_Martin%27s_Island.JPG?width=900", rating: "4.9", badge: "CORAL ISLAND",
    subtitle: "Turquoise reefs & coconut groves",
    description: "Bangladesh's only coral island in the northeastern Bay of Bengal, famous for Chhera Dwip tidal pools, stargazing, and slow island rhythms.",
    transit: "Seasonal tourist ships from Teknaf or Cox's Bazar jetty.", bestSeason: "November to February",
    etiquette: "Never collect or step on live coral; carry back all plastic waste."
  },
  {
    id: 8, title: "Paharpur Buddhist Vihara", district: "Naogaon, Rajshahi", category: "historical", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Aerial_view_of_Somapura_Mahavihara.jpg?width=900", rating: "4.8", badge: "UNESCO HERITAGE",
    subtitle: "8th-century Pala dynasty monastery",
    description: "Somapura Mahavihara is one of the largest ancient Buddhist monasteries south of the Himalayas, adorned with intricate terracotta plaques.",
    transit: "Intercity train to Jamalganj station followed by local transit.", bestSeason: "October to March",
    etiquette: "Do not climb fragile excavated terracotta walls."
  },
  {
    id: 9, title: "Kuakata Sea Beach", district: "Patuakhali, Barishal", category: "beach", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Beautiful_Kuakata_Beach.jpg?width=900", rating: "4.7", badge: "SUNRISE & SUNSET",
    subtitle: "Panoramic sunrise & sunset over the sea",
    description: "Known as Sagar Kanya (Daughter of the Sea), Kuakata offers unobstructed views of both sunrise and sunset from the same sandy shore.",
    transit: "Padma Bridge expressway via Barishal to Kuakata.", bestSeason: "November to March",
    etiquette: "Respect Rakhine heritage villages and local Buddhist temples nearby."
  },
  {
    id: 10, title: "Tanguar Haor & Niladri Lake", district: "Sunamganj, Sylhet", category: "tea", season: "monsoon",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Tanguar_Haor.jpg?width=900", rating: "4.9", badge: "RAMSAR WETLAND",
    subtitle: "Freshwater wetlands & Meghalaya foothills",
    description: "A Ramsar wetland sanctuary featuring Hijol-Koroch swamp forests, migratory birds, and the turquoise limestone lagoon of Niladri Lake.",
    transit: "Overnight coach to Sunamganj town followed by Tahirpur houseboat pier.", bestSeason: "July to November",
    etiquette: "Wear life jackets on haor houseboats and avoid loud speakers near bird sanctuaries."
  },
  {
    id: 11, title: "Lalbagh Fort & Old Dhaka", district: "Dhaka", category: "historical", season: "year-round",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Lalbagh_Fort,_Dhaka,_Bangladesh.jpg?width=900", rating: "4.8", badge: "MUGHAL HERITAGE",
    subtitle: "17th-century Mughal citadel & gardens",
    description: "Historic Mughal fort complex along the Buriganga River featuring Pari Bibi's Tomb, Diwan-i-Aam, and timeless Old Dhaka heritage.",
    transit: "Dhaka Metro Rail to TSC/Secretariat followed by short rickshaw ride.", bestSeason: "Year-round (Closed Sundays)",
    etiquette: "Respect conservation barriers and dress modestly inside heritage monuments."
  },
  {
    id: 12, title: "Birishiri Ceramic Hills", district: "Netrokona, Mymensingh", category: "hill", season: "winter",
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Birishiri,_Netrokona.jpg?width=900", rating: "4.7", badge: "CLAY HILLS & LAKES",
    subtitle: "White kaolin clay hills & emerald lakes",
    description: "Striking white-and-pink ceramic clay hillocks, turquoise quarry lagoons, and Garo cultural villages along the Someshwari River.",
    transit: "Mohanganj Express / Haor Express train to Jaria Jhanjail station.", bestSeason: "November to March",
    etiquette: "Support local Garo weavers and avoid swimming in deep quarry pits."
  }
];

const DEFAULT_VERIFIED_GUIDES = [
  {
    name: "Mahmudul Hasan", region: "Sundarbans & Bagerhat, Khulna", trips: "142 trips", rating: "4.9", specialty: "wildlife",
    bio: "Certified wildlife naturalist specializing in Sundarbans waterways and Sixty Dome Mosque.",
    languages: "Bangla, English", phone: "+880 1712-987654", email: "mahmud.guide@example.com", license: "BPC-2018-KHULNA-084",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    reviews: [{ author: "Tanvir Ahmed", rating: 5, date: "Nov 2026", text: "Mahmud knew every quiet mangrove creek and arranged our Forest Department permit seamlessly." }]
  },
  {
    name: "Chingma Marma", region: "Bandarban & Rangamati, Chattogram", trips: "98 trips", rating: "5.0", specialty: "hills",
    bio: "Indigenous mountain guide leading responsible treks across Boga Lake and Sajek ridges.",
    languages: "Marma, Bangla, English", phone: "+880 1819-443322", email: "chingma.hills@example.com", license: "CHT-2020-BANDARBAN-019",
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    reviews: [{ author: "Nusrat Jahan", rating: 5, date: "Oct 2026", text: "Deep cultural insight into Marma villages and super attentive to trail safety." }]
  },
  {
    name: "Farhana Yasmin", region: "Old Dhaka & Sonargaon, Dhaka", trips: "215 trips", rating: "4.9", specialty: "heritage",
    bio: "Architectural historian offering curated Mughal heritage walks and Old Dhaka food trails.",
    languages: "Bangla, English, French", phone: "+880 1911-556677", email: "farhana.heritage@example.com", license: "BPC-2017-DHAKA-112",
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
    reviews: [{ author: "Arifur Rahman", rating: 5, date: "Nov 2026", text: "Unmatched knowledge of Lalbagh Fort and Panam City history. Best Bakarkhani stop!" }]
  },
  {
    name: "Rashedul Karim", region: "Srimangal & Lawachara, Sylhet", trips: "164 trips", rating: "4.8", specialty: "wildlife",
    bio: "Rainforest birding specialist and tea-estate storyteller based in Moulvibazar.",
    languages: "Bangla, English", phone: "+880 1715-882211", email: "rashed.sylhet@example.com", license: "BPC-2019-SYLHET-045",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    reviews: [{ author: "Sadia Islam", rating: 5, date: "Sep 2026", text: "Spotted Hoolock Gibbons at dawn in Lawachara thanks to Rashed's patience." }]
  },
  {
    name: "Nabanita Chakma", region: "Kaptai Lake & Sajek Valley, Chattogram", trips: "118 trips", rating: "4.9", specialty: "hills",
    bio: "Community-based eco-guide connecting travelers with lakeside homestays and artisan weavers.",
    languages: "Chakma, Bangla, English", phone: "+880 1552-774411", email: "nabanita.kaptai@example.com", license: "CHT-2021-RANGAMATI-031",
    img: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80",
    reviews: []
  },
  {
    name: "Kamrul Ahsan", region: "Cox's Bazar & Saint Martin's, Chattogram", trips: "189 trips", rating: "4.8", specialty: "wildlife",
    bio: "Marine conservation volunteer and coastal trail guide covering Inani, Teknaf, and Chhera Dwip.",
    languages: "Bangla, English", phone: "+880 1814-669900", email: "kamrul.coast@example.com", license: "BPC-2018-COXS-062",
    img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80",
    reviews: []
  }
];

const DEFAULT_GUIDE_QUEUE = [
  {
    id: 1, name: "Tariqul Islam", nid: "1994269103847", phone: "+880 1716-229944", email: "tariqul.sajek@example.com",
    region: "Sajek & Khagrachhari, Chattogram", license: "BPC-2024-KHAGRACHHARI-092", expiry: "2028-06-30",
    certStatus: "BPC Eco-Trekking Cert Attached", trustScore: 96, status: "Pending"
  },
  {
    id: 2, name: "Sadia Afrin", nid: "1996551209481", phone: "+880 1817-550011", email: "sadia.paharpur@example.com",
    region: "Paharpur & Mahasthangarh, Rajshahi", license: "BPC-2023-RAJSHAHI-074", expiry: "2026-12-15",
    certStatus: "Archaeology Heritage Cert Attached", trustScore: 94, status: "Pending"
  }
];

function loadStoredDestinations() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROAMBD_KEYS.DESTINATIONS) || 'null');
    return Array.isArray(raw) && raw.length > 0 ? raw : [...DEFAULT_DESTINATIONS];
  } catch (e) {
    return [...DEFAULT_DESTINATIONS];
  }
}

function saveStoredDestinations(list) {
  try { localStorage.setItem(ROAMBD_KEYS.DESTINATIONS, JSON.stringify(list)); } catch (e) {}
}

function loadStoredGuides() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROAMBD_KEYS.GUIDES) || 'null');
    return Array.isArray(raw) && raw.length > 0 ? raw : [...DEFAULT_VERIFIED_GUIDES];
  } catch (e) {
    return [...DEFAULT_VERIFIED_GUIDES];
  }
}

function saveStoredGuides(list) {
  try { localStorage.setItem(ROAMBD_KEYS.GUIDES, JSON.stringify(list)); } catch (e) {}
}

function loadGuideVerificationQueue() {
  try {
    const raw = JSON.parse(localStorage.getItem(ROAMBD_KEYS.GUIDE_QUEUE) || 'null');
    return Array.isArray(raw) && raw.length > 0 ? raw : [...DEFAULT_GUIDE_QUEUE];
  } catch (e) {
    return [...DEFAULT_GUIDE_QUEUE];
  }
}

function saveGuideVerificationQueue(list) {
  try { localStorage.setItem(ROAMBD_KEYS.GUIDE_QUEUE, JSON.stringify(list)); } catch (e) {}
}

// ================= APPEARANCE, DARK MODE & TOAST =================
function setFidelity(mode) {
  const btnHigh = document.getElementById('btn-highfi');
  const btnLow = document.getElementById('btn-lowfi');
  if (mode === 'low') {
    document.body.classList.add('low-fi');
    if (btnLow) btnLow.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-forest-600 text-white transition';
    if (btnHigh) btnHigh.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-medium text-cream-300 hover:text-white transition';
  } else {
    document.body.classList.remove('low-fi');
    if (btnHigh) btnHigh.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-forest-600 text-white transition';
    if (btnLow) btnLow.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-medium text-cream-300 hover:text-white transition';
  }
}

function syncDarkModeButtonUI() {
  const isDark = document.body.classList.contains('dark-mode');
  const icon = document.getElementById('darkmode-icon');
  const text = document.getElementById('darkmode-text');
  if (icon) icon.className = isDark ? 'fa-solid fa-sun text-amber-300' : 'fa-solid fa-moon text-amber-300';
  if (text) text.innerText = isDark ? 'Light Mode' : 'Black Dark';
}

function toggleDarkMode() {
  const isDark = document.body.classList.toggle('dark-mode');
  syncDarkModeButtonUI();
  try { localStorage.setItem(ROAMBD_KEYS.DARK_MODE, isDark ? '1' : '0'); } catch (e) {}
}

function initSavedAppearance() {
  try {
    if (localStorage.getItem(ROAMBD_KEYS.DARK_MODE) === '1') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    syncDarkModeButtonUI();
  } catch (e) {}
}

function showToast(msg) {
  let toast = document.getElementById('roambd-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'roambd-toast';
    toast.className = 'fixed bottom-20 md:bottom-6 right-5 z-50 bg-neutral-950 text-white text-xs font-bold px-4 py-3 rounded-full shadow-lg border border-neutral-800 transition-opacity duration-200';
    document.body.appendChild(toast);
  }
  toast.innerText = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2800);
}
