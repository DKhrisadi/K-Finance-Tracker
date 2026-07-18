/* ===== Shared sidebar, dipakai di semua halaman ===== */
const NAV_ITEMS = [
  { v: "dashboard", href: "index.html", ic: "◈", label: "Dashboard" },
  { v: "input", href: "input.html", ic: "＋", label: "Input" },
  { v: "invest", href: "invest.html", ic: "◔", label: "Investasi" },
  { v: "wishlist", href: "wishlist.html", ic: "♥", label: "Wishlist" },
  { v: "bills", href: "bills.html", ic: "🧾", label: "Tagihan", badge: "billBadge" },
  { v: "debts", href: "debts.html", ic: "🤝", label: "Utang Piutang" },
  { v: "calendar", href: "calendar.html", ic: "▦", label: "Kalender" },
  { v: "history", href: "history.html", ic: "≡", label: "Riwayat" },
  { v: "settings", href: "settings.html", ic: "⚙", label: "Pengaturan" },
];

/* transition preference: kept in localStorage for instant sync read on every page load */
function getTransitionPref() { return localStorage.getItem("kf_transition") || "fade"; }
function setTransitionPref(v) { localStorage.setItem("kf_transition", v); }

/* fade/slide/zoom out then navigate — "none" skips the wait entirely */
function go(href) {
  if (getTransitionPref() === "none") { location.href = href; return; }
  document.body.classList.add("leaving");
  setTimeout(() => location.href = href, 160);
}

function renderNav(active) {
  const nav = document.getElementById("navRoot");
  if (!nav) return;
  document.body.classList.add("anim-" + getTransitionPref());
  nav.innerHTML = `
    <aside class="sidebar" id="sidebarEl">
      <div class="brand"><img class="brand-logo" src="assets/logo.png" alt="K Finance"><span>K Finance</span></div>
      ${NAV_ITEMS.map(i => `<button class="navbtn ${i.v === active ? "active" : ""}" onclick="go('${i.href}')">
        <span class="ic">${i.ic}</span>${i.label}${i.badge ? `<span class="badge" id="${i.badge}" style="display:none"></span>` : ""}
      </button>`).join("")}
      <div class="sidebar-foot">Data auto-save ke IndexedDB (database lokal browser). Offline sepenuhnya.</div>
    </aside>
    <div class="topbar">
      <button onclick="document.getElementById('sidebarEl').classList.toggle('mobile-open')">☰</button>
      <b>${NAV_ITEMS.find(i => i.v === active)?.label || ""}</b>
    </div>`;
  renderSplash();
  renderBot();
}

/* one-time splash animation, only on the very first page opened this session */
function renderSplash() {
  if (sessionStorage.getItem("kf_splash_shown")) return;
  sessionStorage.setItem("kf_splash_shown", "1");
  const el = document.createElement("div");
  el.id = "kfSplash";
  el.innerHTML = `<img class="logo" src="assets/logo.png" alt=""><div class="tag">K Finance</div>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1700);
}

/* buddy in the corner, cycling motivational lines from MOTIVASI.
   Its bubble persists across page navigations (via sessionStorage) instead of
   resetting every time you switch sections — it only starts a fresh 10s timer
   on first-ever appearance this session, or when clicked. */
function renderBot() {
  if (document.getElementById("kfBot")) return;
  const el = document.createElement("div");
  el.id = "kfBot";
  el.innerHTML = `<button class="bot-face" id="kfBotFace" title="Semangat!"><img src="assets/bot.jpg" alt="buddy"></button><div class="bubble hidden" id="kfBotBubble"></div>`;
  document.documentElement.appendChild(el);
  const bubble = document.getElementById("kfBotBubble");

  const show = (msg, msLeft) => {
    bubble.textContent = msg;
    bubble.style.animation = "none"; bubble.offsetHeight; bubble.style.animation = "";
    bubble.classList.remove("hidden");
    clearTimeout(show._t);
    show._t = setTimeout(() => bubble.classList.add("hidden"), msLeft);
  };
  const say = () => {
    const msg = MOTIVASI[Math.floor(Math.random() * MOTIVASI.length)];
    sessionStorage.setItem("kf_bubble_msg", msg);
    sessionStorage.setItem("kf_bubble_expiry", String(Date.now() + 10000));
    show(msg, 10000);
  };

  const expiry = Number(sessionStorage.getItem("kf_bubble_expiry") || 0);
  const savedMsg = sessionStorage.getItem("kf_bubble_msg");
  if (savedMsg && expiry > Date.now()) show(savedMsg, expiry - Date.now());
  else if (!savedMsg) say(); // first time this session — greet once

  document.getElementById("kfBotFace").addEventListener("click", say);
}

async function applyThemeAndBadges(db) {
  THEMES.forEach(t => document.body.classList.remove(t.id));
  document.body.classList.add(db.settings.theme || "theme-dark");
  if (db.settings.pageTransition) setTransitionPref(db.settings.pageTransition);
  const el = document.getElementById("billBadge");
  if (!el) return;
  const soon = (db.bills || []).filter(b => billDaysUntil(b) <= 3 && !(b.paidMonths || []).includes(todayStr().slice(0, 7)));
  if (soon.length) { el.style.display = "inline-block"; el.textContent = soon.length; } else el.style.display = "none";
}
