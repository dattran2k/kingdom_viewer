// Column catalogue. `key` is a field of data/scans/<scan>/<id>.json (README "Data"); a column with `get`
// is derived from other fields. type: text | int (always full) | num (compact or full) | pct | date | grade | yesno (1 / 0) | decor.
// Every column is sized to fit its header and its values; `width` is used only for the name column.
// `def` = shown by default, `pin` = stays on the left while scrolling sideways, `fixed` = cannot be hidden.
// `auto` = not in the column picker, the page shows it by itself.
// Groups and columns are in the order the table shows them. `vi` / `en` = the short header, `tip` = the full name
// (header tooltip, column picker, chart).

const GROUPS = [
  { id: "basic", vi: "Cơ bản", en: "Basic" },
  { id: "power", vi: "Lực chiến", en: "Power" },
  { id: "combat", vi: "Chiến đấu", en: "Combat" },
  { id: "trophy", vi: "Thành tựu", en: "Achievements",
    note: { vi: "số có dấu + = đã qua mốc cuối", en: "a + means past the last tier" } },
  { id: "merit", vi: "Công trạng theo binh chủng", en: "Merits by unit",
    note: { vi: "chỉ người có liên minh", en: "alliance members only" } },
  { id: "alliance", vi: "Hoạt động liên minh", en: "Alliance activity",
    note: { vi: "trừ Giúp đỡ: chỉ người có liên minh", en: "except Helps: alliance members only" } },
  { id: "gather", vi: "Thu thập", en: "Gathering" },
];

const sumOf = (...keys) => (p) => { const v = keys.filter((k) => p[k] != null); return v.length ? v.reduce((s, k) => s + p[k], 0) : undefined; };
const gatheredOf = sumOf("gold", "wood", "ore", "mana");
const ratio = (a, b) => (p) => (p[a] != null && p[b] ? (100 * p[a]) / p[b] : undefined);

// What a player's decorations are worth: Legion ATK + DEF + damage dealt of the 5 worn, in percent (the same estimate as
// kingdom_tool/web/public/assets/decor.js). The game tells how many Legendary ones are at level 9 (maxDecor, up to 5) and
// the level of the best one (decorLevel), not the rest. DECOR_BUFF = one balanced Legendary by level, whole levels only
// (the game's decoration_buff). The value is the high end; each has its own text, "~" = an estimate:
//   5 at level 9: known. 1-4 at level 9: the others count as level 8. None: from 1 at the best level + 4 a level lower,
//   to all 5 at the best level; some of the 5 are taken as the weak Legendary ones (DECOR_WEAK, decorWeakN:
//   Dewdrop Chimes, Breath of Rebirth, Louche Lounger), which the achievements do not tell from the others.
const DECOR_WEAK = { 4: 0.8, 5: 1.2, 6: 2.4, 7: 3.6 };
const decorWeakN = (p) => (p.decorLevel === 5 || p.decorLevel === 6 ? 2 : p.decorLevel === 7 && p.decorWeak ? 3 : 0);
const DECOR_BUFF = [0, 0.5, 1.2, 1.9, 2.6, 3.4, 5.8, 8.2, 10.6, 13];
const DECOR_LOW = new Map(); // high end -> low end
const decorSum = (n, lv) => { const one = (v) => Math.round(v * 10) / 10; return one(n * DECOR_BUFF[lv] + (5 - n) * DECOR_BUFF[lv - 1]); };
// n (5 or 1) of the 5 at level lv, the rest a level lower; `weak` of them are weak ones, never the one at the best level
const decorMix = (n, lv, weak) => { const w = n === 5 ? lv : lv - 1; return Math.round(10 * (decorSum(n, lv) - (weak ? weak * (DECOR_BUFF[w] - DECOR_WEAK[w]) : 0))) / 10; };
for (const [lv, weak] of [[1, 0], [2, 0], [3, 0], [4, 0], [5, 2], [6, 2], [7, 0], [7, 3], [8, 0]]) DECOR_LOW.set(decorMix(5, lv, weak), decorMix(1, lv, weak));
// Marks a scan's low spenders at level 7 (decorWeak), as markDecor of the kingdom tool and mark_decor of kingdom_derive:
// no red artifact, and coins spent under 30% of the middle one of the scan's level 7 players (5 or more of them)
function markDecor(players) {
  const seven = players.filter((p) => p.decorLevel === 7 && !(p.maxDecor > 0)), coins = (p) => p.exchangeCoinsSpent || 0;
  if (seven.length < 5) return players;
  const middle = seven.map(coins).sort((a, b) => a - b)[seven.length >> 1];
  for (const p of seven) if (!p.redArtifact && coins(p) < 0.3 * middle) p.decorWeak = 1;
  return players;
}
function decorOf(p) {
  if (p.maxDecor > 0 || p.decorLevel === 9) return decorSum(Math.min(p.maxDecor || 1, 5), 9);
  if (p.decorLevel > 0) return decorMix(5, p.decorLevel, decorWeakN(p));
  return p.maxDecor; // 0: none at level 9, the best level not known
}
// The step a player counts in, by the low end: the highest one reached, so nobody is in two (as decorStep of the kingdom
// tool). Best level 6 (or 7, a low spender) = 15+, 7 = 31+, 8 or some at level 9 = 41+, all 5 at level 9 = 65. null = under 15, or not known
const DECOR_STEPS = [15, 31, 41, 65];
function decorStep(p) {
  const v = decorOf(p), low = DECOR_LOW.get(v) ?? v ?? 0;
  return DECOR_STEPS.findLast((s) => low >= s) ?? null;
}
function decorText(v, n) {
  if (!v) return n.format(0);
  const low = DECOR_LOW.get(v);
  return (v === decorSum(5, 9) ? "" : "~") + (low == null ? "" : n.format(low) + "–") + n.format(v) + "%";
}

// The four unit types, by the merits the player took with each this season (alliance members only): what the
// player mostly fights with. Colours = .b-<key> in the stylesheet, pictures = assets/icons/<key>.png
const UNITS = [
  { key: "meritInfantry", vi: "Bộ binh", en: "Infantry", s: { vi: "Bộ", en: "Inf" } },
  { key: "meritCavalry", vi: "Kỵ binh", en: "Cavalry", s: { vi: "Kỵ", en: "Cav" } },
  { key: "meritArcher", vi: "Cung thủ", en: "Archers", s: { vi: "Cung", en: "Arch" } },
  { key: "meritMagic", vi: "Pháp sư", en: "Magic", s: { vi: "Phép", en: "Magic" } },
];
// each unit's share of the four (other merits left out), and the biggest; none without merits by unit
function unitSplit(p) {
  const parts = UNITS.map((u) => ({ ...u, v: p[u.key] ?? 0 }));
  const sum = parts.reduce((a, x) => a + x.v, 0);
  if (!sum) return null;
  for (const x of parts) x.share = x.v / sum;
  return { parts, top: parts.reduce((a, x) => (x.v > a.v ? x : a)), sum };
}

const COLUMNS = [
  { key: "rank", vi: "#", en: "#", group: "basic", type: "int", width: 52, pin: true, def: true, fixed: true },
  { key: "name", vi: "Tên", en: "Name", group: "basic", type: "text", width: 170, pin: true, def: true, fixed: true },
  { key: "id", vi: "ID", en: "ID", group: "basic", type: "text", width: 96, auto: true, // shown under the name
    tip: { vi: "ID người chơi", en: "Player ID" } },
  { key: "alliance", vi: "Liên minh", en: "Alliance", group: "basic", type: "text", width: 84, def: true },
  { key: "home", vi: "Kingdom", en: "Kingdom", group: "basic", type: "kingdom", width: 80, auto: true, get: (p) => p._k }, // several kingdoms compared
  { key: "migrationScore", vi: "Di cư", en: "Migration", group: "basic", type: "int", width: 92, def: true,
    tip: { vi: "Điểm di cư", en: "Migration score" } },

  { key: "power", vi: "Lực chiến", en: "Power", group: "power", type: "num", width: 96, def: true },
  { key: "powerMax", vi: "Lực chiến cao nhất", en: "Max power", group: "power", type: "num", width: 104, def: true,
    tip: { vi: "Lực chiến cao nhất từng đạt", en: "Highest power ever" } },
  { key: "troopPower", vi: "LC quân", en: "Troops", group: "power", type: "num", width: 96,
    tip: { vi: "Lực chiến đội quân", en: "Troop power" } },
  { key: "buildingPower", vi: "LC công trình", en: "Buildings", group: "power", type: "num", width: 100,
    tip: { vi: "Lực chiến công trình", en: "Building power" } },
  { key: "techPower", vi: "LC công nghệ", en: "Tech", group: "power", type: "num", width: 96,
    tip: { vi: "Lực chiến công nghệ", en: "Technology power" } },
  { key: "heroPower", vi: "LC tướng", en: "Heroes", group: "power", type: "num", width: 88,
    tip: { vi: "Lực chiến tướng", en: "Hero power" } },

  { key: "merits", vi: "Công trạng", en: "Merits", group: "combat", type: "num", width: 96, def: true },
  { key: "meritRatio", vi: "CT / LC", en: "Merit %", group: "combat", type: "pct", width: 88, def: true,
    get: ratio("merits", "powerMax"),
    tip: { vi: "Công trạng / Lực chiến cao nhất", en: "Merits / max power" } },
  { key: "trades", vi: "Trades", en: "Trades", group: "combat", type: "pct", dec: 0, width: 72, def: true, badge: true,
    get: ratio("kills", "heals"),
    tip: { vi: "Tiêu diệt / Chữa trị", en: "Kills / Healed" } },
  { key: "meritsMax", vi: "CT mùa đỉnh", en: "Best season", group: "combat", type: "num", width: 100,
    tip: { vi: "Công trạng cao nhất trong một mùa", en: "Best merits in one season" } },
  { key: "kills", vi: "Tiêu diệt", en: "Kills", group: "combat", type: "num", width: 92, def: true },
  { key: "deaths", vi: "Tử trận", en: "Dead", group: "combat", type: "num", width: 88, def: true },
  { key: "heals", vi: "Chữa trị", en: "Healed", group: "combat", type: "num", width: 92, def: true,
    tip: { vi: "Lính đã chữa", en: "Units healed" } },
  { key: "victories", vi: "Thắng", en: "Wins", group: "combat", type: "num", width: 84,
    tip: { vi: "Trận PvP thắng", en: "PvP battles won" } },
  { key: "defeats", vi: "Thua", en: "Losses", group: "combat", type: "num", width: 84,
    tip: { vi: "Trận PvP thua", en: "PvP battles lost" } },

  { key: "cityTheme", vi: "Nhà Thiên Đỉnh", en: "Legendary city themes", group: "trophy", type: "int", width: 100, def: true,
    tip: { vi: "Giao diện thành Huyền thoại vĩnh viễn", en: "Permanent legendary city themes" } },
  { key: "redArtifact", vi: "Bảo vật đỏ", en: "Red artifact", group: "trophy", type: "yesno", width: 88, def: true,
    tip: { vi: "Hoàn thành Chìa Khóa Vạn Năng (rút 2.000 báu vật)", en: "Universal Key done (2,000 artifact draws)" } },
  { key: "pets8Skills3Star", vi: "Pet max", en: "Max pets", group: "trophy", type: "int", width: 104, def: true,
    tip: { vi: "Pet đủ 8 kỹ năng 3★", en: "Pets with 8 skills at 3★" } },
  { key: "maxDecor", vi: "Decor", en: "Decor", group: "trophy", type: "decor", width: 80, def: true, get: decorOf,
    full: { vi: "Decor max", en: "Max decor" }, // the count of accounts with all 5 at level 9
    tip: { vi: "Buff của 5 trang trí Huyền Thoại: ATK + DEF + sát thương. 65% = đủ 5 cái cấp 9, ~ = ước tính, 0 = chưa có cái cấp 9",
      en: "Buff of 5 Legendary decorations: ATK + DEF + damage. 65% = all 5 at level 9, ~ = an estimate, 0 = none at level 9" } },
  { key: "exchangeCoinsSpent", vi: "Xu SD", en: "Coins spent", group: "trophy", type: "num", width: 104, def: true,
    tip: { vi: "Xu giao dịch đã tiêu", en: "Exchange coins spent" } },
  { key: "gemsSpent", vi: "Gem tiêu", en: "Gems spent", group: "trophy", type: "num", width: 92, def: true,
    tip: { vi: "Gem đã tiêu", en: "Gems spent" } },
  { key: "awakenedHeroes", vi: "Tướng thức tỉnh", en: "Awakened heroes", group: "trophy", type: "int", width: 100, def: true,
    tip: { vi: "Tướng đã thức tỉnh", en: "Awakened heroes" } },
  { key: "artifactSkillsLv5", vi: "Bảo vật 5", en: "Artifact 5", group: "trophy", type: "int", width: 112, def: true,
    tip: { vi: "Kỹ năng bảo vật cấp 5", en: "Artifact skills at level 5" } },

  { key: "meritInfantry", vi: "CT bộ", en: "Infantry", group: "merit", type: "num", width: 92, def: true,
    tip: { vi: "Công trạng bộ binh (cả mùa)", en: "Infantry merits (season)" } },
  { key: "meritCavalry", vi: "CT kỵ", en: "Cavalry", group: "merit", type: "num", width: 92, def: true,
    tip: { vi: "Công trạng kỵ binh (cả mùa)", en: "Cavalry merits (season)" } },
  { key: "meritArcher", vi: "CT cung", en: "Archers", group: "merit", type: "num", width: 92, def: true,
    tip: { vi: "Công trạng cung thủ (cả mùa)", en: "Archer merits (season)" } },
  { key: "meritMagic", vi: "CT phép", en: "Magic", group: "merit", type: "num", width: 92, def: true,
    tip: { vi: "Công trạng pháp sư (cả mùa)", en: "Magic merits (season)" } },
  { key: "meritOther", vi: "CT khác", en: "Other", group: "merit", type: "num", width: 84, def: true,
    tip: { vi: "Công trạng khác (cả mùa)", en: "Other merits (season)" } },

  { key: "allianceRank", vi: "Bậc", en: "Rank", group: "alliance", type: "grade", width: 56, def: true,
    tip: { vi: "Bậc trong liên minh (R1–R5)", en: "Alliance rank (R1–R5)" } },
  { key: "helps", vi: "Giúp đỡ", en: "Helps", group: "alliance", type: "num", width: 84, def: true,
    tip: { vi: "Lượt giúp đỡ liên minh", en: "Alliance helps" } },
  { key: "builds", vi: "Xây dựng", en: "Builds", group: "alliance", type: "num", width: 84,
    tip: { vi: "Lượt xây dựng liên minh", en: "Alliance builds" } },
  { key: "dismantles", vi: "Tháo dỡ", en: "Dismantles", group: "alliance", type: "num", width: 80,
    tip: { vi: "Lượt tháo dỡ liên minh", en: "Alliance dismantles" } },

  { key: "gathered", vi: "Thu thập", en: "Gathered", group: "gather", type: "num", width: 88, def: true, get: gatheredOf,
    tip: { vi: "Tổng vàng + gỗ + đá + mana đã thu", en: "Gold + wood + ore + mana gathered" } },
  { key: "gatheredRss", vi: "Vàng + gỗ + đá", en: "Gold + wood + ore", group: "gather", type: "num", width: 104, get: sumOf("gold", "wood", "ore"),
    tip: { vi: "Tổng vàng + gỗ + đá đã thu", en: "Gold + wood + ore gathered" } },
  { key: "gold", vi: "Vàng thu", en: "Gold gathered", group: "gather", type: "num", width: 88,
    tip: { vi: "Vàng đã thu thập", en: "Gold gathered" } },
  { key: "wood", vi: "Gỗ thu", en: "Wood gathered", group: "gather", type: "num", width: 88,
    tip: { vi: "Gỗ đã thu thập", en: "Wood gathered" } },
  { key: "ore", vi: "Đá thu", en: "Ore gathered", group: "gather", type: "num", width: 88,
    tip: { vi: "Đá đã thu thập", en: "Ore gathered" } },
  { key: "mana", vi: "Mana thu", en: "Mana gathered", group: "gather", type: "num", width: 88,
    tip: { vi: "Mana đã thu thập", en: "Mana gathered" } },
  { key: "gems", vi: "Gem thu", en: "Gems gathered", group: "gather", type: "num", width: 80,
    tip: { vi: "Gem đã thu thập", en: "Gems gathered" } },

  // last in every table (the user, 23/12)
  { key: "unitFocus", vi: "Thiên hướng", en: "Unit focus", group: "merit", type: "split", width: 120, def: true,
    get: (p) => { const s = unitSplit(p); return s ? 100 * s.top.share : undefined; }, // sorted by how one-sided
    tip: { vi: "Phân bổ công trạng theo binh chủng: loại lính người chơi dùng nhiều nhất", en: "Merits split by unit type: what the player fights with most" } },
];
