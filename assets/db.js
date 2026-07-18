/* ===== Shared storage & helpers — dipakai semua halaman ===== */
const IDB_NAME = "uangdia_idb", STORE = "kv", KEY = "data";
function openIDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(IDB_NAME, 2);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function idbGet() { const d = await openIDB(); return new Promise((res, rej) => { const tx = d.transaction(STORE, "readonly"); const rq = tx.objectStore(STORE).get(KEY); rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); }); }
async function idbSet(val) { const d = await openIDB(); return new Promise((res, rej) => { const tx = d.transaction(STORE, "readwrite"); tx.objectStore(STORE).put(val, KEY); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }

const rupiah = n => "Rp " + Math.round(n || 0).toLocaleString("id-ID");
const todayStr = () => new Date().toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => d.toISOString().slice(0, 10);
const flash = msg => {
  const el = document.createElement("div");
  el.textContent = msg;
  el.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:var(--card2);border:1px solid var(--border);color:var(--txt);padding:10px 18px;border-radius:10px;font-size:13px;z-index:999;box-shadow:var(--shadow)";
  document.body.appendChild(el); setTimeout(() => el.remove(), 2200);
};

const DEFAULT_RATIO = { kebutuhan: .5, hiburan: .3, investasi: .2 };
const CAT_ICON = { kebutuhan: "🛒", hiburan: "🎮", investasi: "📈" };
const CAT_COLOR = { kebutuhan: "var(--blue)", hiburan: "var(--amber)", investasi: "var(--green)" };
const INVEST_TYPES = ["RDPU", "Saham", "Bitcoin"];
const INVEST_ICON = { "RDPU": "💧", "Saham": "📊", "Bitcoin": "🪙" };
const GOAL_ICONS = ["🎁", "✈️", "💍", "🏠", "🎓", "💻", "📱", "🚗", "🛟", "💰", "🎮", "📷"];

function freshDB() {
  const t = todayStr();
  return {
    income: [], expense: [], investments: [], bills: [], debts: [],
    goals: [
      { id: uid(), name: "Wishlist Utama", icon: "🎁", target: 1000000, deadline: null, note: "Hal spesial yang lagi ditabung", pinned: true, isEmergency: false, createdAt: t, contributions: [] },
      { id: uid(), name: "Dana Darurat", icon: "🛟", target: 1500000, deadline: null, note: "Jaga-jaga kalau ada kondisi darurat", isEmergency: true, createdAt: t, contributions: [] },
    ],
    settings: { theme: "theme-dark", ratio: { ...DEFAULT_RATIO }, semester: {}, lastExport: null, pageTransition: "fade" }
  };
}

/** Load db from IndexedDB, migrating any old schema in-place. Always returns a usable db. */
async function loadDB() {
  let db;
  try { db = await idbGet(); } catch { db = null; }
  if (!db) db = freshDB();
  // migrations from older versions
  db.investments ||= [];
  db.settings ||= {};
  db.settings.ratio ||= { ...DEFAULT_RATIO };
  db.settings.theme ||= "theme-dark";
  db.settings.pageTransition ||= "fade";
  (db.goals || []).forEach(g => {
    if (g.isMotivation) { g.pinned = true; delete g.isMotivation; }
    g.icon ||= g.isEmergency ? "🛟" : "🎁";
    g.contributions ||= [];
  });
  db.expense.forEach(e => { delete e.pasar_uang; delete e.obligasi; delete e.saham; });
  const TYPE_MIGRATE = { "Reksadana Pasar Uang": "RDPU", "Reksadana Obligasi": "RDPU", "Deposito": "RDPU", "Reksadana Saham": "Saham", "Kripto": "Bitcoin", "Obligasi/SBN": "RDPU", "Emas": "Bitcoin", "P2P Lending": "RDPU", "Lainnya": "RDPU" };
  (db.investments || []).forEach(i => { if (!INVEST_TYPES.includes(i.type)) i.type = TYPE_MIGRATE[i.type] || "RDPU"; });
  if (!db.goals.find(g => g.isEmergency)) db.goals.push({ id: uid(), name: "Dana Darurat", icon: "🛟", target: 1500000, deadline: null, note: "Jaga-jaga kalau ada kondisi darurat", isEmergency: true, createdAt: todayStr(), contributions: [] });
  return db;
}
async function saveDB(db) { await idbSet(db); }

const MOTIVASI = [
  "Setiap rupiah yang kamu tabung, satu langkah lebih dekat ke goal kamu.",
  "Konsisten kecil-kecilan > niat besar tapi bocor. Progress kamu keren.",
  "Nabung hari ini, biar nanti bisa hidup lebih tenang.",
  "Pelan-pelan asal jalan terus — kamu pasti bisa.",
  "Rencana keuangan yang rapi itu bentuk sayang sama diri sendiri.",
];
const QUICK_ADD = [
  { label: "Makan 15rb", amount: 15000, cat: "kebutuhan" },
  { label: "Jajan 10rb", amount: 10000, cat: "hiburan" },
  { label: "Ngopi 20rb", amount: 20000, cat: "hiburan" },
  { label: "Transport 5rb", amount: 5000, cat: "kebutuhan" },
  { label: "Nabung 50rb", amount: 50000, cat: "investasi" },
];
const THEMES = [
  { id: "theme-dark", name: "Dark", c: ["#0b0c10", "#ff5d8f", "#8a5cf6"] },
  { id: "theme-light", name: "Light", c: ["#f5f6fa", "#ff5d8f", "#7c5cf6"] },
  { id: "theme-ocean", name: "Ocean", c: ["#071a24", "#3ddce0", "#4fb8ff"] },
  { id: "theme-forest", name: "Forest", c: ["#0e1712", "#7bc47f", "#52b788"] },
  { id: "theme-sakura", name: "Sakura", c: ["#1a1016", "#ff8fb3", "#c98fd6"] },
];
const TRANSITIONS = [
  { id: "none", name: "Tanpa animasi" },
  { id: "fade", name: "Fade lembut" },
  { id: "slide", name: "Slide naik" },
  { id: "zoom", name: "Zoom halus" },
];
function monthsBetween(a, b) { const d1 = new Date(a), d2 = new Date(b); return Math.max(1, (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()) + 1); }
function daysSince(dateStr) { if (!dateStr) return Infinity; return Math.floor((Date.now() - new Date(dateStr)) / 86400000); }
function ring(pct, color) {
  const r = 38, c = 2 * Math.PI * r, off = c - (c * Math.min(pct, 100) / 100);
  return `<svg class="ring" viewBox="0 0 88 88">
    <circle cx="44" cy="44" r="${r}" fill="none" stroke="var(--card2)" stroke-width="8"/>
    <circle cx="44" cy="44" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 44 44)"/>
  </svg>`;
}

function billDaysUntil(b, ref = new Date()) {
  const y = ref.getFullYear(), m = ref.getMonth();
  let due = new Date(y, m, b.day);
  if (due < ref) due = new Date(y, m + 1, b.day);
  return Math.ceil((due - ref) / 86400000);
}
