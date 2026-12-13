/* Hayat Bilgisi Testleri — öğrenci uygulaması ile öğretmen panelinin ortak parçaları */
(function(){"use strict";
const HB = window.HB = {};

HB.TABLO = "hb_testler";           // Supabase tablosu (kurulum.sql)
HB.TEKRAR_GUN = 2;                  // Yanlışlar testi kaç gün sonra açılır

HB.esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
HB.anahtar = ad => String(ad || "").toLocaleLowerCase("tr-TR").replace(/\s+/g, " ").trim();
HB.duzAd = ad => String(ad || "").replace(/\s+/g, " ").trim().split(" ").map(w => w ? w.charAt(0).toLocaleUpperCase("tr-TR") + w.slice(1).toLocaleLowerCase("tr-TR") : w).join(" ");

/* Yanlışlar testinin açılacağı an: bitiş gününden 2 gün sonra, gece yarısı */
HB.tekrarAcilis = bitis => { const d = new Date(bitis); d.setHours(0,0,0,0); d.setDate(d.getDate() + HB.TEKRAR_GUN); return d; };
HB.tarihYaz = d => new Date(d).toLocaleDateString("tr-TR", {weekday:"long", day:"numeric", month:"long"});

HB.ilk = async function(yol){
  const r = await fetch(yol, {cache:"no-cache"});
  if(!r.ok) throw new Error(yol + " yüklenemedi");
  return r.json();
};

/* ---------- Soru görselleri (trafik levhaları vb.) ---------- */
const kisi = (x, y, s, renk) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${renk}"><circle cx="0" cy="-30" r="8"/><path d="M-7 -20 h14 l6 26 h-7 l-3 -12 -3 12 v26 h-7 v-22 l-4 10 -7 -3 7 -18z"/></g>`;
const GORSEL = {
  dur: `<svg viewBox="0 0 120 120"><polygon points="35,4 85,4 116,35 116,85 85,116 35,116 4,85 4,35" fill="#d7262e" stroke="#fff" stroke-width="5"/><text x="60" y="73" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="34" fill="#fff">DUR</text></svg>`,
  yaya: `<svg viewBox="0 0 120 120"><rect x="4" y="4" width="112" height="112" rx="12" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><polygon points="60,14 108,100 12,100" fill="#fff"/><g fill="#222"><rect x="28" y="88" width="12" height="6"/><rect x="46" y="88" width="12" height="6"/><rect x="64" y="88" width="12" height="6"/><rect x="82" y="88" width="12" height="6"/></g>${kisi(60, 78, 1.05, "#222")}</svg>`,
  okul: `<svg viewBox="0 0 120 120"><polygon points="60,6 116,108 4,108" fill="#fff" stroke="#d7262e" stroke-width="9" stroke-linejoin="round"/>${kisi(48, 92, .95, "#222")}${kisi(72, 96, .8, "#222")}</svg>`,
  girilmez: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#d7262e" stroke="#fff" stroke-width="4"/><rect x="18" y="49" width="84" height="22" rx="3" fill="#fff"/></svg>`,
  park: `<svg viewBox="0 0 120 120"><rect x="4" y="4" width="112" height="112" rx="12" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><text x="60" y="90" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="84" fill="#fff">P</text></svg>`,
  hastane: `<svg viewBox="0 0 120 120"><rect x="4" y="4" width="112" height="112" rx="12" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><rect x="22" y="22" width="76" height="76" rx="6" fill="#fff"/><text x="60" y="86" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="64" fill="#1f5fbf">H</text></svg>`,
  bisiklet: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#1f5fbf" stroke="#fff" stroke-width="4"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="34" cy="74" r="16"/><circle cx="86" cy="74" r="16"/><path d="M34 74 L52 48 L74 48 L86 74 M52 48 L62 74 L74 48 M46 40 h12 M74 48 l-4 -10 h10"/></g></svg>`,
  isik: `<svg viewBox="0 0 120 120"><rect x="38" y="4" width="44" height="112" rx="12" fill="#2b2b2b"/><circle cx="60" cy="25" r="13" fill="#e53935"/><circle cx="60" cy="60" r="13" fill="#fbc02d"/><circle cx="60" cy="95" r="13" fill="#43a047"/></svg>`,
  "yaya-kirmizi": `<svg viewBox="0 0 120 120"><rect x="30" y="4" width="60" height="112" rx="12" fill="#2b2b2b"/><circle cx="60" cy="34" r="22" fill="#3a1414"/>${kisi(60, 46, .7, "#ff3b30")}<circle cx="60" cy="86" r="22" fill="#143a1c"/></svg>`,
  "yaya-yesil": `<svg viewBox="0 0 120 120"><rect x="30" y="4" width="60" height="112" rx="12" fill="#2b2b2b"/><circle cx="60" cy="34" r="22" fill="#3a1414"/><circle cx="60" cy="86" r="22" fill="#143a1c"/>${kisi(60, 98, .7, "#3ddc68")}</svg>`
};
HB.gorsel = k => GORSEL[k] ? `<div class="gorsel" aria-hidden="true">${GORSEL[k]}</div>` : "";

/* ---------- Sevimli hayvanlar ---------- */
const goz = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#2b1b3d"/><circle cx="${x+2}" cy="${y-2}" r="2" fill="#fff"/>`;
const yanak = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#ff8fa3" opacity=".6"/>`;
const gulus = `<path d="M88 122 Q100 134 112 122" stroke="#2b1b3d" stroke-width="4" fill="none" stroke-linecap="round"/>`;
HB.HAYVANLAR = [
  {ad:"Tilki Pıtır", svg:`<path d="M52 60 L66 18 L88 54Z M148 60 L134 18 L112 54Z" fill="#f07c2b"/><path d="M60 52 L67 30 L80 50Z M140 52 L133 30 L120 50Z" fill="#fff3e6"/><ellipse cx="100" cy="98" rx="56" ry="50" fill="#f07c2b"/><path d="M58 104 Q100 160 142 104 Q120 128 100 128 Q80 128 58 104Z" fill="#fff3e6"/>${goz(80,92)}${goz(120,92)}<ellipse cx="100" cy="112" rx="7" ry="5" fill="#2b1b3d"/>${gulus}${yanak(68,112)}${yanak(132,112)}`},
  {ad:"Tavşan Pamuk", svg:`<ellipse cx="78" cy="38" rx="13" ry="34" fill="#f4f0ff"/><ellipse cx="122" cy="38" rx="13" ry="34" fill="#f4f0ff"/><ellipse cx="78" cy="40" rx="6" ry="24" fill="#ffc2d1"/><ellipse cx="122" cy="40" rx="6" ry="24" fill="#ffc2d1"/><circle cx="100" cy="104" r="52" fill="#f4f0ff"/>${goz(82,98)}${goz(118,98)}<path d="M94 112 h12 l-6 6z" fill="#ff8fa3"/>${gulus}${yanak(70,116)}${yanak(130,116)}`},
  {ad:"Panda Bambu", svg:`<circle cx="58" cy="58" r="20" fill="#2b2b2b"/><circle cx="142" cy="58" r="20" fill="#2b2b2b"/><circle cx="100" cy="102" r="56" fill="#fff"/><ellipse cx="80" cy="96" rx="14" ry="18" fill="#2b2b2b" transform="rotate(-20 80 96)"/><ellipse cx="120" cy="96" rx="14" ry="18" fill="#2b2b2b" transform="rotate(20 120 96)"/><circle cx="82" cy="94" r="5" fill="#fff"/><circle cx="118" cy="94" r="5" fill="#fff"/><ellipse cx="100" cy="114" rx="8" ry="5" fill="#2b2b2b"/>${gulus}${yanak(66,118)}${yanak(134,118)}`},
  {ad:"Ayıcık Fındık", svg:`<circle cx="56" cy="56" r="20" fill="#9b6a43"/><circle cx="144" cy="56" r="20" fill="#9b6a43"/><circle cx="56" cy="56" r="10" fill="#e3b78b"/><circle cx="144" cy="56" r="10" fill="#e3b78b"/><circle cx="100" cy="102" r="56" fill="#9b6a43"/><ellipse cx="100" cy="122" rx="26" ry="20" fill="#e3b78b"/>${goz(80,94)}${goz(120,94)}<ellipse cx="100" cy="114" rx="8" ry="6" fill="#2b1b3d"/>${gulus}${yanak(68,112)}${yanak(132,112)}`},
  {ad:"Kedi Minnoş", svg:`<path d="M52 66 L58 22 L90 50Z M148 66 L142 22 L110 50Z" fill="#9aa5b8"/><path d="M60 56 L62 36 L80 50Z M140 56 L138 36 L120 50Z" fill="#ffc2d1"/><circle cx="100" cy="102" r="54" fill="#9aa5b8"/>${goz(80,96)}${goz(120,96)}<path d="M95 110 h10 l-5 5z" fill="#ff8fa3"/>${gulus}<g stroke="#2b1b3d" stroke-width="2" stroke-linecap="round"><path d="M60 112 h-22 M60 120 l-20 6 M140 112 h22 M140 120 l20 6"/></g>`},
  {ad:"Baykuş Bilge", svg:`<path d="M60 52 L64 28 L84 46Z M140 52 L136 28 L116 46Z" fill="#7b5ea7"/><ellipse cx="100" cy="104" rx="54" ry="56" fill="#7b5ea7"/><ellipse cx="100" cy="128" rx="32" ry="28" fill="#c8b6e8"/><circle cx="80" cy="90" r="18" fill="#fff"/><circle cx="120" cy="90" r="18" fill="#fff"/>${goz(80,90)}${goz(120,90)}<path d="M94 104 L100 116 L106 104Z" fill="#f2b705"/>`}
];
HB.hayvanSvg = (h, cls) => `<svg class="${cls||""}" viewBox="0 0 200 170" aria-hidden="true">${h.svg}</svg>`;

/* ---------- Supabase ---------- */
HB.sunucu = function(depo){
  const AY = window.NEZAKET_AYAR || {};
  if(!AY.url || !AY.anahtar || !window.supabase) return null;
  return window.supabase.createClient(AY.url, AY.anahtar, {auth:{persistSession:true, autoRefreshToken:true, storageKey:depo}});
};
})();
