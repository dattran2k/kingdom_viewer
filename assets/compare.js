// The compare page: pairs of sides, each side of several kingdoms, side by side; once a pair has both sides an empty one
// opens under it. A classic script loaded after views.js; what it needs from the page comes through window.KS. Each
// kingdom counts with its newest scan. Link: #p=compare&a=1,2&b=3&a2=4&b2=5 (a2/b2 the second pair, and on)
(() => {
"use strict";
const KS = window.KS, { state, tr, $, numFmt } = KS;

Object.assign(KS.T.vi, {
  navKingdom: "Kingdom", navCompare: "Ghép cặp", openSource: "Mã nguồn mở trên GitHub",
  xSide: "Phe", xAdd: "+ Kingdom", xRemove: "Bỏ", xEmpty: "Thêm kingdom vào cả hai phe để xem so sánh.",
  xPlayers: "người", xReset: "Đặt lại", xFull: "Đầy đủ", xShort: "Rút gọn", xViewTip: "Đầy đủ: mọi chỉ số. Rút gọn: người chơi, Decor max, Pet max, điểm di cư, lực chiến cao nhất, công trạng",
  xdDuels: "Decor max và các mức decor, Pet max, các mức điểm di cư và mức lực chiến cao nhất đếm số người chơi. Các số còn lại là {agg}.",
  xdShort: "Decor max và Pet max đếm số người chơi. Các số còn lại là {agg}.",
  xAggSum: "tổng của cả phe", xBand: "Lực chiến cao nhất",
  xInfantry: "CT bộ binh", xCavalry: "CT kỵ binh", xArcher: "CT cung thủ", xMagic: "CT pháp sư",
  xdEach: "Số tổng của từng kingdom ở ngày mới nhất, chỉ tính người qua mức lực chiến đã chọn.",
  xMigrationSum: "Điểm di cư", xMigrationBand: "Điểm di cư", xEach: "Từng kingdom", xScan: "Ngày", xKingdom: "Kingdom",
  xCount: "Người chơi", xLoadErr: "Không tải được:",
  pkTitle: "Thêm kingdom vào", pkPairing: "Đang ghép cặp", pkAll: "Tất cả", pkGroup: "Nhóm", pkSeed: "Seed", pkDone: "Xong",
  pkNote: "Bảng Phân Loại của game, cập nhật {d} UTC, ghép cho {s}. SP-: kingdom khu vực khác, không có dữ liệu người chơi.",
  xShare: "Chia sẻ", xShareTip: "Chép link trang Ghép cặp với các cặp đang chọn", xShared: "Đã chép link",
  pkNoData: "Không có dữ liệu", pkOther: "Ở phe kia", pkPower: "Lực chiến tổng (game)",
  xkTitle: "Bản đồ KvK", xkNone: "Chọn KvK, hoặc thêm một kingdom đang có KvK: bản đồ và hai phe hiện ở đây.", xkPick: "Chọn KvK", xkFill: "Điền hai phe",
  xkFind: "Số kingdom hoặc tên KvK", xkNo: "Không tìm thấy KvK nào.", xkOpens: "mở", xkOpened: "đã mở", xkShow: "Hiện bản đồ", xkHide: "Ẩn bản đồ",
  xkKds: "kingdom", xkLast: "Của mùa trước: mùa này chưa mở", xkPower: "Lực chiến", xkMerits: "CT", xkPart: "{n}/{m} KD có số", xkMapAlt: "Bản đồ {n}: nơi xuất phát của từng phe",
  xSplit: "Chia đôi", xSplitTip: "Hai cặp cạnh nhau (Phe 1 vs 2 | Phe 3 vs 4), chỉ ở màn rộng",
});
Object.assign(KS.T.en, {
  navKingdom: "Kingdom", navCompare: "Matchup", openSource: "Open source on GitHub",
  xSide: "Side", xAdd: "+ Kingdom", xRemove: "Remove", xEmpty: "Add kingdoms to both sides to compare them.",
  xPlayers: "players", xReset: "Reset", xFull: "Full", xShort: "Short", xViewTip: "Full: every figure. Short: players, max decor, max pets, migration score, max power, merits",
  xdDuels: "Max decor and the decor steps, Max pets, migration bands and max power bands count players. The other figures are the {agg}.",
  xdShort: "Max decor and Max pets count players. The other figures are the {agg}.",
  xAggSum: "total of the side", xBand: "Max power",
  xInfantry: "Infantry merits", xCavalry: "Cavalry merits", xArcher: "Archer merits", xMagic: "Magic merits",
  xdEach: "Totals of each kingdom on its newest day, only players over the chosen power step.",
  xMigrationSum: "Migration score", xMigrationBand: "Migration score", xEach: "Each kingdom", xScan: "Day", xKingdom: "Kingdom",
  xCount: "Players", xLoadErr: "Could not load:",
  pkTitle: "Add a kingdom to", pkPairing: "Being paired", pkAll: "All", pkGroup: "Group", pkSeed: "Seed", pkDone: "Done",
  pkNote: "The game's seed table, updated {d} UTC, pairing for {s}. SP-: kingdoms of another region, no player data.",
  xShare: "Share", xShareTip: "Copy a link to this matchup, its pairs filled in", xShared: "Link copied",
  pkNoData: "No data", pkOther: "On the other side", pkPower: "Total power (the game's)",
  xkTitle: "KvK map", xkNone: "Pick a KvK, or add a kingdom that has one: its map and both sides show here.", xkPick: "Pick a KvK", xkFill: "Fill both sides",
  xkFind: "Kingdom number or KvK name", xkNo: "No KvK found.", xkOpens: "opens", xkOpened: "opened", xkShow: "Show the map", xkHide: "Hide the map",
  xkKds: "kingdoms", xkLast: "Of the last season: this one has not opened yet", xkPower: "Power", xkMerits: "Merits", xkPart: "{n}/{m} KD known", xkMapAlt: "Map of {n}: where each camp starts",
  xSplit: "Split", xSplitTip: "Two pairs side by side (Side 1 vs 2 | Side 3 vs 4), on a wide screen only",
});

const MAX_PER_SIDE = 12, MAX_PAIRS = 5;
const POWER_BANDS = [[100e6, 200e6, "100–200M"], [200e6, 300e6, "200–300M"], [300e6, Infinity, "300M+"]];
const { MIGRATION_BANDS, DECOR_MAX } = KS;

// a first visit opens on #357 vs #375; "Đặt lại" still empties it
const cfg = Object.assign({ pairs: [{ a: [357], b: [375] }], minStep: KS.DEFAULT_POWER, short: false }, KS.store.get("cmp", {}));
delete cfg.top; delete cfg.avg; // the Top N and average switches of before 07/11
const MAX_FILES = 4 * MAX_PER_SIDE + 20; // a couple of full pairs, and some to go back to: a long visit must not keep every kingdom opened
const cache = new Map();   // "<scan>/<kingdom>" -> file (a promise while it loads)
if (cfg.a || cfg.b) { cfg.pairs = [{ a: cfg.a || [], b: cfg.b || [] }]; delete cfg.a; delete cfg.b; } // saved before the pairs
tidy();
let kdRows = null; // rollup.json by kingdom: the kingdoms' own merits by unit type, for the unit focus
let token = 0;             // a newer draw makes an older, still loading one give up

function iconOf(key, cls) { const i = el("img", cls); i.src = `assets/icons/${key}.png?v=3`; i.alt = ""; return i; }
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const num = (v) => (state.compact ? KS.compact(v) : numFmt().format(Math.round(v)));
const itemOf = (id) => state.list.find((k) => k.kingdom === id);

function load(id) {
  const scan = itemOf(id).scan, key = scan + "/" + id;
  // file.value: undefined while it loads (the page is drawn at once without it), null when it failed
  let file = cache.get(key);
  if (!file) {
    file = KS.getJSON(`data/scans/${scan}/${id}.json`).catch((e) => { cache.delete(key); console.error(e); return null; });
    file.then((f) => { file.value = f; });
  }
  cache.delete(key); // to the end of the Map: the first one is the longest unused
  cache.set(key, file);
  while (cache.size > MAX_FILES) cache.delete(cache.keys().next().value);
  return file;
}

// the players of a side: every kingdom's over the power step
function sidePlayers(files) {
  const ps = [];
  for (const f of files) if (f) for (const p of f.players) if (KS.filterPower(p) > KS.minOf(f.kingdom, cfg.minStep)) ps.push(p);
  return ps;
}

// one column over a side: the total; a % never adds up, it is the average
function measure(c, ps) {
  let s = 0, n = 0;
  for (const p of ps) { const v = KS.value(c, p); if (typeof v === "number" && !Number.isNaN(v)) { s += v; n++; } }
  if (!n) return undefined;
  return c.type === "pct" ? s / n : s;
}
const show = (c, v) => (v == null ? "–" : c.type === "pct" ? numFmt(2).format(v) + "%" : c.type === "int" ? numFmt().format(v) : num(v));

// a titled block
function group(icon, title, desc, ...kids) {
  const g = el("section", "x-grp"), top = el("div", "x-grp-top"), text = el("div", "x-gt");
  text.append(el("h3", "", title), el("p", "x-gd", desc.replace("{agg}", tr("xAggSum"))));
  top.append(iconOf(icon, "x-gi"), text);
  g.appendChild(top);
  g.append(...kids);
  return g;
}

// ---- the pairs of sides ----
// a pair left with no kingdom on either side goes, but the first stays
function tidy() {
  cfg.pairs = cfg.pairs.filter((p, i) => i === 0 || p.a.length || p.b.length);
  if (!cfg.pairs.length) cfg.pairs = [{ a: [], b: [] }];
}
const ready = (p) => p.a.length && p.b.length;
function save() {
  tidy();
  KS.store.set("cmp", cfg);
  if (state.page === "compare") history.replaceState(null, "", linkHash());
}
// the page's link with the pairs: opened, it fills them in (fromHash). Copied; said on the button for a moment
function shareLink(btn) {
  const url = location.origin + location.pathname + linkHash();
  const label = btn.querySelector("span");
  const done = () => { label.textContent = tr("xShared"); btn.classList.add("done"); setTimeout(() => { label.textContent = tr("xShare"); btn.classList.remove("done"); }, 1800); };
  const old = () => { // no clipboard API (http on another host): a selected textarea
    const t = el("textarea"); t.value = url; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); done(); } finally { t.remove(); }
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(done, old); else old();
}
const linkHash = () => "#p=compare" + cfg.pairs.map((p, i) => `&a${i ? i + 1 : ""}=${p.a.join(",")}&b${i ? i + 1 : ""}=${p.b.join(",")}`).join("");

// ---- the kingdom picker: a dialog, all the kingdoms or the ones being paired (by group and seed, data/kvk/seeds.json);
// a click puts a kingdom in the side or takes it out, and the dialog stays open to pick more ----
let seeds = null;          // seeds.json once loaded: {cols, groups: [{season, updated, rows}]}
const seedOf = new Map();  // kingdom -> [seed 1-4, its group]
const pk = { n: 0, side: "a", tab: "all", group: 0, on: new Set([1, 2, 3, 4]) }; // tab, group and seeds stay between opens
const LETTER = ["", "A", "B", "C", "D"];
const OTHER = 100000000;   // another region's kingdom: 1000000xx, shown as the game does, SP-xx
const kName = (k) => (k >= OTHER ? "SP-" + (k - OTHER) : "#" + k);
// a side's name: numbered on through the pairs (the second pair is Side 3 vs Side 4, as a map's camps)
const sideName = (n, side) => `${tr("xSide")} ${2 * n + (side === "a" ? 1 : 2)}`;
const seasonName = (s) => (s > 1000 ? "SoS" + (s - 1000) : "S" + s);
const two = (v) => String(v).padStart(2, "0");
function loadSeeds() {
  return KS.ui.load("kvk/seeds.json").then((d) => {
    if (d && !seeds) {
      seeds = d;
      const c = d.cols.indexOf("seed");
      d.groups.forEach((g, i) => g.rows.forEach((r) => seedOf.set(r[0], [r[c], i])));
    }
    return seeds;
  });
}
// the groups being paired, as indexes into seeds.groups: seeds.json keeps a group through its KvK (seed_export.update),
// but past its match day (times.match, UTC) it is matched and not picked from; none left, no Pairing tab
const live = () => (seeds?.groups || []).flatMap((g, i) => (g.times?.match && Date.now() >= g.times.match * 1000 ? [] : [i]));
const paired = () => live().length > 0;
const seedBadge = (k) => { const s = seedOf.get(k)?.[0]; return s ? `<i class="seed s${s}">${LETTER[s]}</i>` : ""; };

let dlg = null;
function pickDialog() {
  if (dlg) return dlg;
  dlg = el("dialog", "dlg xp");
  dlg.innerHTML = `<form method="dialog" class="dlg-in">
    <div class="dlg-top"><h2><span class="xp-t"></span> <b class="pill xp-n"></b></h2><button class="btn icon" value="close" aria-label="Close">✕</button></div>
    <div class="xp-tabs rk-seg" role="group"></div>
    <div class="xp-f"></div>
    <input class="xp-q" type="search" autocomplete="off" inputmode="numeric">
    <p class="xp-note"></p>
    <ul class="klist xp-list" role="listbox" aria-multiselectable="true"></ul>
    <div class="xp-foot"><button class="btn primary xp-done" value="close"></button></div>
  </form>`;
  document.body.appendChild(dlg);
  const q = dlg.querySelector(".xp-q"), ul = dlg.querySelector(".xp-list");
  q.addEventListener("input", () => fillPick());
  q.addEventListener("keydown", (e) => { if (KS.listKeys(e, ul, togglePick)) e.preventDefault(); });
  ul.onclick = (e) => { const li = e.target.closest("li[data-k]"); if (li) togglePick(Number(li.dataset.k)); };
  return dlg;
}
const pairOf = () => cfg.pairs[pk.n] ?? { a: [], b: [] };
function togglePick(k) {
  const pair = pairOf(), mine = pair[pk.side], other = pair[pk.side === "a" ? "b" : "a"];
  if (!itemOf(k) || other.includes(k)) return;
  if (mine.includes(k)) pair[pk.side] = mine.filter((x) => x !== k);
  else if (mine.length < MAX_PER_SIDE) pair[pk.side] = [...mine, k];
  else return;
  cfg.pairs[pk.n] = pair; // the empty pair under the others is kept from its first kingdom on
  save(); draw();
  fillPick(true);
}
function openPick(n, side) {
  Object.assign(pk, { n, side });
  const d = pickDialog();
  d.querySelector(".xp-q").value = "";
  loadSeeds().then(() => {
    if (!paired()) pk.tab = "all";
    else {
      // the group of a kingdom already in this pair, else the one looked at last
      const pair = pairOf(), ls = live(), had = [...pair.a, ...pair.b].map((k) => seedOf.get(k)?.[1]).find((g) => ls.includes(g));
      pk.group = had ?? (ls.includes(pk.group) ? pk.group : ls[0]);
    }
    fillPick();
    if (!d.open) d.showModal();
    d.querySelector(".xp-list").scrollTop = 0;
    if (!matchMedia("(pointer: coarse)").matches) d.querySelector(".xp-q").focus(); // no keyboard over the list on a phone
  });
}
// the dialog's head, filters and list, drawn again on each change (keepY: a pick keeps the list where it was)
function fillPick(keepY) {
  const d = dlg, pair = pairOf(), mine = pair[pk.side], other = pair[pk.side === "a" ? "b" : "a"], nf = numFmt();
  const title = d.querySelector(".xp-t");
  title.textContent = `${tr("pkTitle")} ${sideName(pk.n, pk.side)}`;
  title.className = "xp-t " + pk.side;
  d.querySelector(".xp-n").textContent = `${mine.length}/${MAX_PER_SIDE}`;
  d.querySelector(".xp-done").textContent = tr("pkDone");
  d.querySelector(".xp-q").placeholder = tr("kSearchPh");
  const seg = (box, opts, cur, on) => {
    box.innerHTML = "";
    for (const [v, label] of opts) {
      const b = el("button", "", label);
      b.type = "button"; b.setAttribute("aria-pressed", String(v === cur));
      b.onclick = () => { on(v); fillPick(); };
      box.appendChild(b);
    }
  };
  const tabs = d.querySelector(".xp-tabs"), f = d.querySelector(".xp-f"), note = d.querySelector(".xp-note");
  tabs.hidden = !paired();
  if (paired()) seg(tabs, [["all", tr("pkAll")], ["pair", tr("pkPairing")]], pk.tab, (v) => (pk.tab = v));
  const pairing = paired() && pk.tab === "pair", g = pairing ? seeds.groups[pk.group] : null;
  f.hidden = note.hidden = !pairing;
  if (pairing) {
    f.innerHTML = "";
    const ls = live();
    if (ls.length > 1) {
      const gs = el("div", "rk-seg xp-g");
      gs.setAttribute("role", "group");
      seg(gs, ls.map((i) => [i, `${tr("pkGroup")} ${i + 1} · ${seeds.groups[i].rows.length}`]), pk.group, (v) => (pk.group = v));
      f.appendChild(gs);
    }
    // the seeds as toggles: all on at first; the last one on, clicked, turns them all back on
    const chips = el("div", "xp-seeds");
    chips.setAttribute("role", "group");
    chips.appendChild(el("span", "xp-sl", tr("pkSeed")));
    for (const s of [1, 2, 3, 4]) {
      const n = g.rows.filter((r) => r[1] === s).length, b = el("button", "xp-s");
      b.type = "button"; b.setAttribute("aria-pressed", String(pk.on.has(s)));
      b.innerHTML = `<i class="seed s${s}">${LETTER[s]}</i><span>${n}</span>`;
      b.onclick = () => {
        if (pk.on.size === 4) pk.on = new Set([s]); // from all: just this one
        else if (!pk.on.has(s)) pk.on.add(s);
        else if (pk.on.size === 1) pk.on = new Set([1, 2, 3, 4]);
        else pk.on.delete(s);
        fillPick();
      };
      chips.appendChild(b);
    }
    f.appendChild(chips);
    const at = new Date(g.updated || seeds.updated);
    note.textContent = tr("pkNote").replace("{d}", `${two(at.getUTCDate())}/${two(at.getUTCMonth() + 1)} ${two(at.getUTCHours())}:${two(at.getUTCMinutes())}`).replace("{s}", seasonName(g.season));
  }
  const q = d.querySelector(".xp-q").value.replace(/[#\s]/g, "").replace(/^sp-?/i, "");
  const ul = d.querySelector(".xp-list"), y = ul.scrollTop;
  // [kingdom, total power or null]: the group's in the game's order (seed, then power), or every kingdom of the index
  let items;
  if (pairing) {
    const pc = seeds.cols.indexOf("power"), num = (k) => String(k % OTHER);
    items = g.rows.filter((r) => pk.on.has(r[1])).map((r) => [r[0], r[pc]]);
    if (q) items = items.filter(([k]) => num(k).includes(q)).sort(([x], [z]) => num(z).startsWith(q) - num(x).startsWith(q));
  } else items = (q ? KS.kingdomMatches(q) : state.list).map((k) => [k.kingdom, null]);
  if (!items.length) { ul.innerHTML = `<li class="none">${tr("kNone")}</li>`; return; }
  const full = mine.length >= MAX_PER_SIDE, players = tr("players");
  // a few hundred lines, built again on every pick: one string
  ul.innerHTML = items.map(([k, power]) => {
    const it = itemOf(k), on = mine.includes(k), there = other.includes(k);
    const cls = on ? "cur" : !it || there || full ? "off" : "";
    const sub = !it ? tr("pkNoData") : there ? tr("pkOther") : `${nf.format(it.players)} ${players}`;
    const pw = power != null ? `<em title="${tr("pkPower")}">${KS.compact(power)}</em>` : "<em></em>"; // empty: the grid's power column, the box stays at the end
    return `<li role="option" aria-selected="${on}" data-k="${k}"${cls ? ` class="${cls}"` : ""}><b>${kName(k)}${seedBadge(k)}</b>${pw}<span>${sub}</span><s aria-hidden="true"></s></li>`;
  }).join("");
  (ul.querySelector("li[data-k]:not(.off)") || ul.querySelector("li[data-k]")).classList.add("act");
  if (keepY) ul.scrollTop = y;
}

// ---- the KvK of a pair: the season's map with each camp's kingdoms where they start, and its two sides' totals. All of it,
// the figures too, comes worked out in data/kvk/match.json (only KvKs of two sides, matched or going on) ----
let match = null;             // match.json once loaded
const matchOf = new Map();    // kingdom -> its KvK there
function loadMatch() {
  return KS.ui.load("kvk/match.json").then((d) => {
    if (d && !match) {
      match = d;
      for (const b of d.battles) for (const k of b.kingdoms) if (!k.other && !matchOf.has(k.k)) matchOf.set(k.k, b);
    }
    return match;
  });
}
const mapOf = (b) => match.maps[b.season];
const isOver = (b) => b.end && b.end * 1000 <= Date.now(); // ended since the data was written
// the KvK the pair's kingdoms are in: one for all that have any, else none
function pairKvk(p) {
  const found = new Set([...p.a, ...p.b].map((k) => matchOf.get(k)).filter((b) => b && !isOver(b)));
  return found.size === 1 ? [...found][0] : null;
}
// the KvK's two sides as a pair, the blue one first as the map paints them: the kingdoms with players' data
const sidesOf = (b) => mapOf(b).teams.map((t) => b.kingdoms.filter((k) => t.includes(k.camp) && !k.other && itemOf(k.k)).map((k) => k.k).slice(0, MAX_PER_SIDE));
const same = (x, y) => x.length === y.length && x.every((k) => y.includes(k));
const cName = (k) => kName(k.k + (k.other ? OTHER : 0));
const ownSeed = (k) => (k.seed ? `<i class="seed s${k.seed}">${LETTER[k.seed]}</i>` : "");
const utcDay = (s) => { const d = new Date(s * 1000); return `${two(d.getUTCDate())}/${two(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`; };
const kvkLine = (b) => [KS.season.status(b.status), `${tr(b.open * 1000 > Date.now() ? "xkOpens" : "xkOpened")} ${utcDay(b.open)}`].filter(Boolean).join(" · ");
function setKvk(n, b) {
  const [a, z] = sidesOf(b);
  cfg.pairs[n] = { a, b: z };
  save(); draw();
}

// the block's figures: [key, name, whole numbers, tip]. The camps' cards show three of them, the third is the players of max
// decor, or all players when no kingdom has it; the one clicked (cfg.kvkBy) orders the kingdoms and has the colour
const FIGS = () => ({ power: [tr("xkPower")], powerMax: [KS.label(KS.BY_KEY.powerMax)], merits: [KS.label(KS.BY_KEY.merits)],
  decorMax: [KS.label(KS.BY_KEY.maxDecor.full), true, tr("xCount")], players: [tr("xCount"), true, `> ${match.minPower / 1e6}M`] });
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const figText = (f, v) => (v == null ? "–" : f[1] ? numFmt().format(v) : KS.compact(v));

const teamName = (b, i) => { const n = mapOf(b).names[i]; return n[state.lang] || n.en; };
// a camp's card: its side and number, its three totals with their place among the camps, then a line per kingdom
function campCard(b, camp, side, picked, again) {
  const figs = FIGS(), keys = ["power", "merits", b.sides.some((s) => s.decorMax != null) ? "decorMax" : "players"], by = keys.includes(cfg.kvkBy) ? cfg.kvkBy : "power";
  const c = el("article", "x-cc " + side), sum = b.camps[camp], camps = Object.values(b.camps), list = b.kingdoms.filter((k) => k.camp === camp);
  c.dataset.camp = camp;
  const head = c.appendChild(el("header"));
  head.append(el("b", "", `${teamName(b, side === "a" ? 0 : 1)} ${ROMAN[camp]}`), el("small", "", `${list.length} KD`));
  const tiles = c.appendChild(el("div", "x-cc-t"));
  for (const key of keys) {
    const t = tiles.appendChild(el("div", key === by ? "on" : "")), v = sum[key], place = 1 + camps.filter((x) => (x[key] ?? -1) > v).length;
    t.append(el("small", "", key === "merits" ? tr("xkMerits") : figs[key][0]), el("b", "", figText(figs[key], v)));
    t.appendChild(el("small", v != null && place === 1 ? "top" : "", v == null ? "–" : `#${place}/${camps.length}`));
    t.title = [figs[key][0], figs[key][2], v != null && numFmt().format(v)].filter(Boolean).join(" · ");
  }
  const table = c.appendChild(el("table")), hr = table.appendChild(el("thead")).appendChild(el("tr")), body = table.appendChild(el("tbody"));
  hr.appendChild(el("th", "", "KD"));
  for (const key of keys) {
    const x = hr.appendChild(el("th", key === by ? "on" : "")).appendChild(el("button", "", key === "merits" ? tr("xkMerits") : key === "decorMax" ? KS.label(KS.BY_KEY.maxDecor) : figs[key][0])); // "Decor": its tile above says max
    x.type = "button"; x.setAttribute("aria-pressed", String(key === by));
    x.onclick = () => { cfg.kvkBy = key; save(); again(); };
  }
  for (const k of [...list].sort((x, y) => (y[by] ?? -1) - (x[by] ?? -1))) {
    const r = body.appendChild(el("tr", picked.has(k.k) && !k.other ? "me" : "")), name = r.appendChild(el("td")).appendChild(el(k.other ? "span" : "a"));
    if (!k.other) name.href = "#k=" + k.k;
    name.innerHTML = cName(k) + ownSeed(k);
    if (k.tag) name.title = k.tag;
    for (const key of keys) r.appendChild(el("td", key === by ? "on" : "", figText(figs[key], k[key])));
  }
  return c;
}

// the map in the middle, the first side's cards on its left, the second's on its right (a narrow box: under it, style.css).
// On the map each camp's number, and its kingdoms' too when it has only one or two; a camp and its card light up together.
// A line joins the two when the camp is on its card's half of the map; the others would run across it (the user, 28/12)
const ON_MAP = 2, SVG = "http://www.w3.org/2000/svg";
function mapView(b, picked, again) {
  const m = mapOf(b), view = el("div", "x-mv"), mid = el("div", "x-mv-m"), img = mid.appendChild(el("img"));
  img.src = m.img + "?v=1"; img.width = m.w; img.height = m.h; img.alt = tr("xkMapAlt").replace("{n}", b.name);
  const [l, r] = m.edges.map((v) => Math.max(0, v - 0.01)); // the picture without its empty edges is as wide as its column
  view.style.setProperty("--k", 1 - l - r); view.style.setProperty("--l", l / (l + r - 1)); view.style.setProperty("--r", r / (l + r - 1));
  // the longer column's height in em of its cards (style.css .x-cc): 9.4 a card with its gap, 1.75 a kingdom
  view.style.setProperty("--u", Math.max(...m.teams.map((t) => 9.4 * t.length + 1.75 * b.kingdoms.filter((k) => t.includes(k.camp)).length)));
  const lines = mid.appendChild(document.createElementNS(SVG, "svg")), joined = [];
  lines.setAttribute("class", "x-mv-l"); lines.setAttribute("aria-hidden", "true");
  const cols = m.teams.map((camps, i) => {
    const col = el("div", "x-mv-c"), side = "ab"[i];
    for (const camp of [...camps].sort((x, y) => m.camps[x][1] - m.camps[y][1])) { // from the top down, as on the map: the lines do not cross
      const list = b.kingdoms.filter((k) => k.camp === camp), spot = mid.appendChild(el("div", "x-mv-n " + side));
      [spot.style.left, spot.style.top] = m.camps[camp].map((v) => 100 * v + "%");
      const dot = spot.appendChild(el("b", "", ROMAN[camp]));
      if (!list.length) continue;
      if (list.length <= ON_MAP) {
        const names = spot.appendChild(el("div", "x-mv-k"));
        for (const k of list) {
          const x = names.appendChild(el(k.other ? "span" : "a", picked.has(k.k) && !k.other ? "me" : ""));
          if (!k.other) x.href = "#k=" + k.k;
          x.innerHTML = cName(k) + ownSeed(k);
          if (k.tag) x.title = k.tag;
        }
      }
      const card = col.appendChild(campCard(b, camp, side, picked, again));
      const line = (m.camps[camp][0] < 0.5) === (i === 0) && lines.appendChild(document.createElementNS(SVG, "path"));
      if (line) { line.setAttribute("class", side); joined.push({ line, dot, card, i }); }
      for (const e of [spot, card]) for (const on of [true, false]) e.addEventListener(on ? "pointerenter" : "pointerleave", () => { for (const x of [spot, card, line]) if (x) x.classList.toggle("hot", on); });
    }
    return col;
  });
  view.append(cols[0], mid, cols[1]);
  new ResizeObserver(() => {
    const o = mid.getBoundingClientRect();
    if (o.width) for (const { line, dot, card, i } of joined) {
      const c = card.getBoundingClientRect(), d = dot.getBoundingClientRect(), [x1, x2] = i ? [c.left, d.right] : [c.right, d.left];
      const y1 = c.top + c.height / 2 - o.top, y2 = d.top + d.height / 2 - o.top, bend = (x2 - x1) / 2;
      line.setAttribute("d", `M${x1 - o.left} ${y1}c${bend} 0 ${bend} ${y2 - y1} ${x2 - x1} ${y2 - y1}`);
    }
  }).observe(view);
  return view;
}
// the two sides against each other, one line over the map: a cell per figure, each side's bar from the middle out
function sidesBar(b) {
  const box = el("div", "x-ms");
  box.append(el("b", "x-ms-n a", teamName(b, 0)));
  const cells = box.appendChild(el("div", "x-ms-c"));
  for (const [key, f] of Object.entries(FIGS())) {
    const v = b.sides.map((s) => s[key]);
    if (v[0] == null && v[1] == null) continue;
    const c = cells.appendChild(el("div")), most = Math.max(v[0] || 0, v[1] || 0), row = c.appendChild(el("div", "x-ms-v")), bar = c.appendChild(el("div", "x-ms-b"));
    // how far ahead, only when both sides have the figure of every kingdom of theirs
    const whole = b.sides.every((s) => s.have[key] === s.kingdoms), low = Math.min(...v), i = v[0] >= v[1] ? 0 : 1;
    c.prepend(el("small", "mut", f[0]));
    ["a", "b"].forEach((s, j) => {
      row.appendChild(el("b", s + (whole && j === i && low !== most ? " lead" : ""), figText(f, v[j])));
      bar.appendChild(el("span", s)).appendChild(el("i")).style.width = (most ? (100 * (v[j] || 0)) / most : 0).toFixed(2) + "%";
    });
    c.appendChild(whole && low > 0 && low !== most ? el("small", "ab"[i], `+${numFmt(1).format((100 * (most - low)) / low)}%`)
      : el("small", "mut", whole ? "=" : tr("xkPart").replace("{n}", b.sides.reduce((x, s) => x + (s.have[key] || 0), 0)).replace("{m}", b.kingdoms.length)));
    c.title = [f[0], key === "merits" && b.open * 1000 > Date.now() ? tr("xkLast") : f[2], v.map((x) => (x == null ? "–" : numFmt().format(x))).join(" / ")].filter(Boolean).join(" · ");
  }
  box.append(el("b", "x-ms-n b", teamName(b, 1)));
  return box;
}
// the block under a pair's two sides: the KvK's name and buttons, and (unless folded) its map
function kvkBlock(n, p) {
  const b = match && pairKvk(p), sec = el("section", "x-kvk"), top = sec.appendChild(el("div", "x-kvk-h")), text = top.appendChild(el("div", "x-gt"));
  text.append(el("h3", "", b ? b.name : tr("xkTitle")), el("p", "x-gd", b ? `${kvkLine(b)} · ${b.kingdoms.length} ${tr("xkKds")}` : tr("xkNone")));
  const btn = (cls, label, on) => { const x = top.appendChild(el("button", "btn " + cls, label)); x.type = "button"; x.onclick = on; return x; };
  const full = b && sidesOf(b);
  if (b && !(same(full[0], p.a) && same(full[1], p.b))) btn("primary x-kvk-f", tr("xkFill"), () => setKvk(n, b));
  btn("x-kvk-p", tr("xkPick"), () => openKvk(n));
  if (b) {
    const fold = btn("icon x-kvk-o", "", () => { cfg.noMap = !cfg.noMap; save(); draw(); });
    fold.innerHTML = `<svg class="chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor"/></svg>`;
    fold.title = tr(cfg.noMap ? "xkShow" : "xkHide"); fold.setAttribute("aria-label", fold.title); fold.setAttribute("aria-expanded", String(!cfg.noMap));
    if (!cfg.noMap) {
      const picked = new Set([...p.a, ...p.b]);
      sec.appendChild(el("div", "x-kvk-b")).append(sidesBar(b), mapView(b, picked, draw));
    }
  }
  return sec;
}

// the KvK picker: the maps matched and going on, found by a kingdom's number or the map's name; a click fills both sides
let kdlg = null, mdlg = null;
function openKvk(n) {
  if (!kdlg) {
    kdlg = el("dialog", "dlg xp xk");
    kdlg.innerHTML = `<form method="dialog" class="dlg-in">
      <div class="dlg-top"><h2></h2><button class="btn icon" value="close" aria-label="Close">✕</button></div>
      <input class="xp-q" type="search" autocomplete="off">
      <ul class="klist xk-list" role="listbox"></ul>
    </form>`;
    document.body.appendChild(kdlg);
    const q = kdlg.querySelector(".xp-q"), ul = kdlg.querySelector("ul");
    q.addEventListener("input", fillKvk);
    q.addEventListener("keydown", (e) => { if (KS.listKeys(e, ul, pickKvk)) e.preventDefault(); });
    ul.onclick = (e) => { const li = e.target.closest("li[data-k]"); if (li) pickKvk(Number(li.dataset.k)); };
  }
  kdlg.dataset.n = n;
  kdlg.querySelector(".xp-q").value = "";
  loadMatch().then(() => {
    fillKvk();
    if (!kdlg.open) kdlg.showModal();
    kdlg.querySelector("ul").scrollTop = 0;
    if (!matchMedia("(pointer: coarse)").matches) kdlg.querySelector(".xp-q").focus();
  });
}
function pickKvk(id) {
  const b = match?.battles.find((x) => x.id === id);
  if (!b) return;
  kdlg.close();
  setKvk(Number(kdlg.dataset.n), b);
}
function fillKvk() {
  const q = kdlg.querySelector(".xp-q"), ul = kdlg.querySelector("ul"), find = q.value.trim().toLowerCase().replace(/^#/, "");
  kdlg.querySelector("h2").textContent = tr("xkPick");
  q.placeholder = tr("xkFind");
  const hit = (k) => !!find && String(k.k).startsWith(find);
  const list = (match?.battles || []).filter((b) => !isOver(b) && (!find || b.name.toLowerCase().includes(find) || b.kingdoms.some(hit)));
  // the KvK of a kingdom typed in full before the ones it only starts
  if (find) list.sort((x, y) => y.kingdoms.some((k) => String(k.k) === find) - x.kingdoms.some((k) => String(k.k) === find));
  if (!list.length) { ul.innerHTML = `<li class="none">${tr("xkNo")}</li>`; return; }
  ul.innerHTML = list.map((b) => {
    const side = (t, s) => `<span class="xk-s ${s}">${b.kingdoms.filter((k) => t.includes(k.camp)).map((k) => `<i${hit(k) ? ' class="hit"' : ""}>${cName(k)}</i>`).join("")}</span>`;
    const [a, z] = mapOf(b).teams;
    return `<li role="option" data-k="${b.id}"><b>${b.name}</b><small>${kvkLine(b)}</small>${side(a, "a")}${side(z, "b")}</li>`;
  }).join("");
  ul.querySelector("li").classList.add("act");
}

function picker(n, side) {
  const wrap = el("div", "x-add"), pair = cfg.pairs[n] ?? { a: [], b: [] };
  const add = el("button", "x-add-btn", tr("xAdd"));
  add.type = "button";
  add.disabled = pair[side].length >= MAX_PER_SIDE;
  add.onclick = () => openPick(n, side);
  wrap.appendChild(add);
  return wrap;
}

// ---- a kingdom dragged from one side to another (the other side of its pair, or a side of another pair): pointer
// events, so a finger drags it too; a press that does not move is still the click that takes it out ----
let dragged = false;
function dragStart(e, tag, n, side, id) {
  if (e.button !== 0) return;
  e.preventDefault(); // no text selected on the way
  const x0 = e.clientX, y0 = e.clientY;
  let ghost = null, over = null;
  dragged = false;
  const target = (x, y) => {
    const box = document.elementFromPoint(x, y)?.closest(".x-side[data-n]");
    if (!box) return null;
    const tn = Number(box.dataset.n), ts = box.dataset.side, p = cfg.pairs[tn] ?? { a: [], b: [] };
    const ok = !(tn === n && ts === side) && !p[ts].includes(id) && p[ts].length < MAX_PER_SIDE;
    return ok ? box : null;
  };
  const move = (ev) => {
    if (!ghost) {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      dragged = true;
      const r = tag.getBoundingClientRect();
      document.body.classList.add("x-drag-on"); // first: it takes off the hover's red, read just below
      const cs = getComputedStyle(tag); // out of its side the clone keeps the side's colours this way
      ghost = tag.cloneNode(true);
      ghost.classList.add("x-ghost");
      for (const k of ["color", "backgroundColor", "borderColor", "fontSize", "padding", "borderRadius"]) ghost.style[k] = cs[k];
      Object.assign(ghost.style, { width: r.width + "px", height: r.height + "px", left: r.left + "px", top: r.top + "px" });
      ghost._dx = x0 - r.left; ghost._dy = y0 - r.top;
      document.body.appendChild(ghost);
      tag.classList.add("x-dragging");
      document.body.classList.add("x-drag-on");
    }
    ghost.style.left = ev.clientX - ghost._dx + "px";
    ghost.style.top = ev.clientY - ghost._dy + "px";
    const t = target(ev.clientX, ev.clientY);
    if (t !== over) { over?.classList.remove("x-drop"); t?.classList.add("x-drop"); over = t; }
  };
  const end = (ev) => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", end);
    removeEventListener("pointercancel", end);
    if (!ghost) return;
    ghost.remove(); tag.classList.remove("x-dragging"); document.body.classList.remove("x-drag-on");
    over?.classList.remove("x-drop");
    setTimeout(() => (dragged = false)); // the click that follows the release is not a remove
    const t = ev.type === "pointerup" ? target(ev.clientX, ev.clientY) : null;
    if (!t) return;
    const tn = Number(t.dataset.n), ts = t.dataset.side;
    cfg.pairs[n][side] = cfg.pairs[n][side].filter((k) => k !== id);
    const p = (cfg.pairs[tn] ??= { a: [], b: [] });
    p[ts] = [...p[ts], id];
    save(); draw();
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
}

function sidePanel(n, side, ps) {
  const box = el("div", "x-side " + side), pair = cfg.pairs[n] ?? { a: [], b: [] }, ids = pair[side];
  box.dataset.n = n; box.dataset.side = side; // a kingdom dragged here lands in this side
  const head = el("div", "x-side-head");
  head.appendChild(el("h3", "", sideName(n, side)));
  if (ids.length) head.appendChild(el("span", "x-side-n", `${numFmt().format(ps.length)} ${tr("xPlayers")}`));
  const tags = el("div", "x-tags");
  for (const id of ids) {
    const tag = el("button", "x-tag");
    tag.innerHTML = "#" + id + seedBadge(id);
    tag.type = "button";
    tag.title = `${tr("xRemove")} #${id}`;
    tag.onclick = () => { if (dragged) return; pair[side] = pair[side].filter((k) => k !== id); save(); draw(); };
    tag.addEventListener("pointerdown", (e) => dragStart(e, tag, n, side, id));
    tags.appendChild(tag);
  }
  tags.appendChild(picker(n, side));
  box.append(head, tags);
  return box;
}

// ---- controls: the same one-button switches as the kingdom page ----
function controls() {
  const bar = el("div", "x-ctl");
  const sel = (opts, val, on) => {
    const s = el("select");
    for (const [v, t] of opts) { const o = el("option", "", t); o.value = v; s.appendChild(o); }
    s.value = String(val);
    s.onchange = () => { on(Number(s.value)); save(); draw(); };
    return s;
  };
  const fmt = KS.ui.fmtBtn(() => { if (state.data) KS.refresh(); draw(); });
  // every figure or the short list: a two-way choice, the chosen one pressed
  const view = el("div", "rk-seg");
  view.setAttribute("role", "group"); view.title = tr("xViewTip");
  for (const [v, label] of [[false, tr("xFull")], [true, tr("xShort")]]) {
    const x = el("button", "", label);
    x.type = "button"; x.setAttribute("aria-pressed", String(!!cfg.short === v));
    x.onclick = () => { if (!!cfg.short === v) return; cfg.short = v; save(); draw(); };
    view.appendChild(x);
  }
  // two pairs side by side (Side 1 vs 2 | Side 3 vs 4 of a map): a switch, kept; only on a wide screen (style.css)
  const split = el("button", "btn x-split-btn");
  split.type = "button"; split.title = tr("xSplitTip");
  split.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2h5v12H2zM9 2h5v12H9z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>${tr("xSplit")}</span>`;
  split.setAttribute("aria-pressed", String(!!cfg.split));
  split.onclick = () => { cfg.split = !cfg.split; save(); draw(); };
  const share = el("button", "btn x-share");
  share.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12 1a3 3 0 1 1-2.2 5l-3.9 2a3 3 0 0 1 0 1l3.9 2a3 3 0 1 1-.7 1.3l-3.9-2a3 3 0 1 1 0-4.6l3.9-2A3 3 0 0 1 12 1z"/></svg><span>${tr("xShare")}</span>`;
  share.type = "button"; share.title = tr("xShareTip");
  share.disabled = !cfg.pairs.some((p) => p.a.length || p.b.length);
  share.onclick = () => shareLink(share);
  const reset = el("button", "btn x-reset", tr("xReset"));
  reset.type = "button";
  reset.onclick = () => { cfg.pairs = []; save(); draw(); };
  bar.append(
    sel(KS.POWER_STEPS.map((v) => [v, KS.powerLabel(v)]), cfg.minStep, (v) => (cfg.minStep = v)),
    fmt, view, split, share, reset,
  );
  return bar;
}

// ---- results ----
// the kingdoms one by one: a table per side, side 1's on the left as everywhere on the page
function eachKingdom(fa, fb, pn) {
  const box = el("div", "x-each");
  for (const [side, files] of [["a", fa], ["b", fb]]) {
    const wrap = box.appendChild(el("div", "tbl-wrap " + side)), t = wrap.appendChild(el("table", "tbl x-tbl")), hr = t.appendChild(el("thead")).appendChild(el("tr"));
    hr.appendChild(el("th", "x-sd " + side, sideName(pn, side)));
    for (const k of ["xCount", "power", "powerMax", "merits", "kills"]) hr.appendChild(el("th", "", KS.BY_KEY[k] ? KS.label(KS.BY_KEY[k]) : tr(k)));
    const tb = t.appendChild(el("tbody"));
    const rows = files.filter(Boolean).map((f) => ({ f, ps: f.players.filter((p) => KS.filterPower(p) > KS.minOf(f.kingdom, cfg.minStep)) }));
    rows.sort((x, y) => (measure(KS.BY_KEY.power, y.ps) ?? 0) - (measure(KS.BY_KEY.power, x.ps) ?? 0));
    for (const { f, ps } of rows) {
      const r = tb.appendChild(el("tr"));
      r.title = f.scan; // the day of its figures
      r.appendChild(el("td", "x-k " + side, "#" + f.kingdom));
      r.appendChild(el("td", "", numFmt().format(ps.length)));
      for (const k of ["power", "powerMax", "merits", "kills"]) r.appendChild(el("td", "", show(KS.BY_KEY[k], measure(KS.BY_KEY[k], ps))));
      r.onclick = () => { location.hash = "k=" + f.kingdom; };
    }
  }
  return box;
}

// a side's unit focus, from its kingdoms' own figures (rollup.json), not from their players added up here: a side of
// several kingdoms is those kingdoms' figures together. Drawn as the Kingdom table's column, in the Players card
function focusOf(ks) {
  const r = {};
  let any = false;
  for (const k of ks) {
    const x = kdRows?.get(k);
    if (!x) continue;
    any = true;
    for (const u of ["meritInfantry", "meritCavalry", "meritArcher", "meritMagic"]) r[u] = (r[u] || 0) + (x[u] || 0);
  }
  const c = el("div", "x-focus");
  c.appendChild(any ? KS.ui.focusCell(r) : el("span", "mut", "–"));
  return c;
}

// the two sides as cards, two abreast. Every figure in every card is the same line: side 1's value and bar, the figure's
// name in the middle, side 2's bar and value; the bars grow from the middle, on the larger side's scale
function duels(pa, pb, pair, pn) {
  const box = el("div", "x-duels" + (state.compact ? "" : " x-full")), int = (v) => numFmt().format(v);
  const short = (c) => (v) => (c.type === "num" && state.compact ? KS.compact(v) : show(c, v)); // follows the 1.2M switch
  const col = (k, name, icon) => { const c = KS.BY_KEY[k]; return [name || KS.label(c), (ps) => measure(c, ps), short(c), icon]; };
  const main = (k, name) => col(k, name).slice(0, 3); // a card's own figure: name, value, text
  const counted = (key, lo, hi, name, tip) => [name, (ps) => ps.filter((p) => (p[key] ?? 0) >= lo && (p[key] ?? 0) < hi).length, int, null, null, tip];
  const owners = (k) => counted(k, 1, Infinity, KS.label(KS.BY_KEY[k]));
  const peak = [[cfg.minStep, POWER_BANDS[0][0], `${cfg.minStep / 1e6}–100M`], ...POWER_BANDS];
  // a breakdown of the card's own figure (its players by band): one line of small figures under it, named by the band
  const bands = (key, list, name) => list.map(([lo, hi, t]) => counted(key, lo, hi, t, `${name} ${t}`));
  // under the players: how many have the max pets, small (user 11/11: no card of its own); the max decor too in the
  // short view, which has no decor card
  const decorPets = [[KS.label(KS.BY_KEY.maxDecor.full), (ps) => ps.filter((p) => (p.maxDecor ?? 0) >= DECOR_MAX).length, int], owners("pets8Skills3Star")];
  // the players by estimated decoration buff, each once at the highest step, as the Kingdom page's card (the user, 23/12)
  const decorSteps = KS.DECOR_STEPS.map((s) => { const t = s === 65 ? "65%" : `${s}%+`; return [t, (ps) => ps.filter((p) => KS.decorStep(p) === s).length, int, null, null, `Decor ${t}`]; });
  // [key, card name = its own figure's, value, text, the other figures, the breakdown: smaller lines under them]. In pairs:
  // two cards abreast have about as many lines
  const items = [
    ["players", tr("xCount"), (ps) => ps.length, int, [], decorPets.slice(1)],
    ["kills", ...main("kills"), [col("deaths", null, "deaths"), col("heals", null, "heals")]],
    ["power", ...main("powerMax"), [col("power")], bands("powerMax", peak, tr("xBand"))],
    ["merits", ...main("merits"), [col("meritsMax")],
      [col("meritInfantry", tr("xInfantry")), col("meritCavalry", tr("xCavalry")), col("meritArcher", tr("xArcher")), col("meritMagic", tr("xMagic"))]],
    ["migrationScore", ...main("migrationScore", tr("xMigrationSum")), [], bands("migrationScore", MIGRATION_BANDS, tr("xMigrationBand"))],
    ["maxDecor", ...decorPets[0], [], decorSteps],
  ];
  if (cfg.short) items.splice(0, items.length,
    ["players", tr("xCount"), (ps) => ps.length, int, [], decorPets],
    ["migrationScore", ...main("migrationScore", tr("xMigrationSum")), []],
    ["power", ...main("powerMax"), []],
    ["merits", ...main("merits"), []]);
  const half = (row, side, v, other, text) => {
    const high = Math.max(v || 0, other || 0), lead = v != null && other != null && v > other, b = el("b", "x-v " + side + (lead ? " lead" : ""));
    b.appendChild(el("span", "", v == null ? "–" : text(v)));
    if (lead) b.appendChild(el("small", "", "+" + (v - other >= 1e6 ? KS.compact(v - other) : text(v - other)))); // how far ahead, small, beside the value; short for a large one
    const bar = el("span", "x-d-bar " + side);
    bar.appendChild(el("i")).style.width = (high > 0 ? (100 * Math.max(0, v || 0)) / high : 0).toFixed(2) + "%";
    row.append(b, bar);
  };
  for (const [key, label, get, text, subs, parts] of items) {
    const d = box.appendChild(el("div", "x-duel")), top = d.appendChild(el("div", "x-d-top")), title = el("span", "x-d-l");
    d.dataset.k = key;
    title.append(iconOf(key, "x-d-i"), key === "maxDecor" ? KS.label(KS.BY_KEY.maxDecor) : label); // the decor card: "Decor", its own figure "Max decor"
    top.append(el("span", "x-sd a", sideName(pn, "a")), title, el("span", "x-sd b", sideName(pn, "b")));
    const line = (small, name, icon, tip) => {
      const r = d.appendChild(el("div", "x-r" + (small ? " x-sm" : ""))), h = r.appendChild(el("span", "x-h"));
      if (icon) h.appendChild(iconOf(icon, "x-d-si"));
      h.appendChild(el("span", "", name)).title = tip || name;
      return r;
    };
    const lines = (list, small) => {
      for (const [name, of, fmt, icon, , tip] of list) {
        const r = line(small, name, icon, tip), va = of(pa), vb = of(pb);
        half(r, "a", va, vb, fmt); half(r, "b", vb, va, fmt);
      }
    };
    lines([[label, get, text], ...subs]);
    if (key === "merits" && !cfg.short) { // after the best season
      const r = line(false, KS.label(KS.BY_KEY.unitFocus));
      for (const side of ["a", "b"]) r.appendChild(focusOf(pair[side])).classList.add(side);
    }
    if (parts) lines(parts, true);
  }
  return box;
}

async function draw() {
  const me = ++token;
  // kingdoms that left the index (a link from another time)
  for (const p of cfg.pairs) { p.a = p.a.filter(itemOf); p.b = p.b.filter(itemOf); }
  tidy();
  // a kingdom just picked shows at once; its figures follow when its file comes (Pages can take most of a second)
  if (!match) { await loadMatch(); if (me !== token) return; } // small, and first: the map block has its height from the first paint
  const loads = cfg.pairs.map((p) => [p.a.map(load), p.b.map(load)]);
  const waiting = loads.flat(2).some((f) => f.value === undefined);
  if (waiting) paint(loads.map((sides) => sides.map((fs) => fs.map((f) => f.value))));
  const [files, roll] = await Promise.all([Promise.all(loads.map((sides) => Promise.all(sides.map((fs) => Promise.all(fs))))), KS.ui.load("derived/rollup.json"), loadSeeds()]);
  kdRows ||= new Map(roll ? KS.ui.objects(roll.cols, roll.rows).map((x) => [x.kingdom, x]) : []);
  if (me !== token) return;
  paint(files);
}

// files: [pair][side][kingdom], undefined = still loading, null = failed
function paint(files) {
  const box = $("cmp"), keepY = box.scrollTop;
  const before = [...box.querySelectorAll(":scope > .x-pair")]; // a pair still waiting keeps these figures: no blink, no jump
  box.innerHTML = "";
  box.classList.toggle("x-split", !!cfg.split);
  box.appendChild(controls());
  const pairHead = (n, pa, pb) => {
    const head = el("div", "x-head");
    head.append(sidePanel(n, "a", pa), el("div", "x-vs", "VS"), sidePanel(n, "b", pb));
    return head;
  };
  const note = () => el("p", "x-gd x-note", tr(cfg.short ? "xdShort" : "xdDuels").replace("{agg}", tr("xAggSum")));
  // split: one note over both columns, under the controls, from the first pair with two sides on (loading or not), so
  // the two pairs' cards start on the same line
  let noted = !!cfg.split && cfg.pairs.some(ready);
  if (noted) box.appendChild(note());
  cfg.pairs.forEach((p, n) => {
    const [fa, fb] = files[n], pa = sidePlayers(fa), pb = sidePlayers(fb), sec = box.appendChild(el("section", "x-pair"));
    sec.append(pairHead(n, pa, pb), kvkBlock(n, p));
    const bad = [...p.a.filter((_, i) => fa[i] === null), ...p.b.filter((_, i) => fb[i] === null)];
    if (bad.length) sec.appendChild(el("p", "hint x-err", `${tr("xLoadErr")} ${bad.map((k) => "#" + k).join(", ")}`));
    // one box for the two hints, as high as the longer one, so going from one to the other moves nothing
    const hint = (key) => {
      const h = sec.appendChild(el("p", "hint mut x-hint"));
      for (const k of ["xEmpty", "loading"]) h.appendChild(el("span", k === key ? "" : "off", tr(k)));
    };
    if (!ready(p)) { hint("xEmpty"); return; }
    if ([...fa, ...fb].includes(undefined)) {
      const kept = before[n] ? [...before[n].querySelectorAll(":scope > .x-note, :scope > .x-duels, :scope > .x-grp")] : [];
      if (kept.length) { sec.append(...kept); noted ||= kept[0].classList.contains("x-note"); }
      else hint("loading");
      return;
    }
    if (!noted) sec.appendChild(note());
    noted = true;
    sec.append(duels(pa, pb, p, n), group("players", tr("xEach"), tr("xdEach"), eachKingdom(fa, fb, n)));
  });
  // the last pair has both sides: an empty one under it for the next, kept once a kingdom is picked in it
  const n = cfg.pairs.length;
  if (n < MAX_PAIRS && ready(cfg.pairs[n - 1])) box.appendChild(el("section", "x-pair")).append(pairHead(n, [], []), kvkBlock(n, { a: [], b: [] }));
  box.scrollTop = keepY;
}

function fromHash() {
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get("p") !== "compare" || (!hp.has("a") && !hp.has("b"))) return;
  const ids = (s) => [...new Set((s || "").split(",").map(Number).filter(Boolean))].slice(0, MAX_PER_SIDE);
  cfg.pairs = [];
  for (let n = 1; n <= MAX_PAIRS; n++) {
    const tail = n === 1 ? "" : String(n), a = ids(hp.get("a" + tail));
    if (n > 1 && !hp.has("a" + tail) && !hp.has("b" + tail)) break;
    cfg.pairs.push({ a, b: ids(hp.get("b" + tail)).filter((k) => !a.includes(k)) });
  }
  tidy();
  KS.store.set("cmp", cfg);
}

KS.seeds = { load: loadSeeds, badge: seedBadge, of: (k) => loadSeeds().then(() => seedOf.get(k)?.[0] || 0),
  // the kingdom's pairing group: {seed, n (its number), season, times, rows}, or null (the Kingdom page's pairing block, kinfo.js)
  loaded: () => !!seeds, has: (k) => seedOf.has(k),
  at: (k) => seedOf.get(k), // [seed 1-4, its group's index] once loaded (the ranking's Seed filter)
  // the season screen's dates (UTC s) of the kingdom's group, else of the first group (one wave: the same dates)
  times: (k) => (seedOf.has(k) ? seeds.groups[seedOf.get(k)[1]] : seeds?.groups[0])?.times,
  group: (k) => loadSeeds().then(() => { const s = seedOf.get(k); return s ? { seed: s[0], n: s[1] + 1, ...seeds.groups[s[1]] } : null; }) }; // the ranking's kingdom column (pages.js)
KS.compare = {
  draw,
  // a KvK's map and its sides' totals in a dialog (the KvK list's Details, the KvK page's Map details). loadMaps first:
  // hasMap is false for a KvK of no two sides, or over
  loadMaps: loadMatch,
  hasMap: (id) => !!match?.battles.some((b) => b.id === id),
  openMap(id) {
    const b = match.battles.find((x) => x.id === id);
    if (!mdlg) {
      mdlg = document.body.appendChild(el("dialog", "dlg xm"));
      mdlg.addEventListener("click", (e) => { if (e.target === mdlg) mdlg.close(); }); // the backdrop
      addEventListener("hashchange", () => mdlg.close()); // a kingdom of it opened
    }
    const box = el("div", "dlg-in"), top = box.appendChild(el("div", "dlg-top")), text = top.appendChild(el("div")), x = top.appendChild(el("button", "btn icon", "✕"));
    text.append(el("h2", "", b.name), el("p", "x-gd", `${kvkLine(b)} · ${b.kingdoms.length} ${tr("xkKds")}`));
    x.type = "button"; x.setAttribute("aria-label", "Close"); x.onclick = () => mdlg.close();
    const body = box.appendChild(el("div", "x-kvk")).appendChild(el("div", "x-kvk-b"));
    const fill = () => body.replaceChildren(sidesBar(b), mapView(b, new Set(), fill));
    fill();
    mdlg.setAttribute("aria-label", tr("xkMapAlt").replace("{n}", b.name));
    mdlg.replaceChildren(box);
    mdlg.showModal();
    mdlg.querySelector(".x-kvk").scrollTop = 0;
  },
  show() { fromHash(); history.replaceState(null, "", linkHash()); draw(); },
};
})();
