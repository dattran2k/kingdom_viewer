// The KvK page: the running KvKs by season, and one's camps, kingdoms and players since it opened.
// A classic script loaded after pages.js. Reads data/kvk/index.json.
// Links: #p=kvk&g=<group>; a KvK itself: #k=<kingdom>&a=<open day>&also=<kingdoms>&kvk=<id>
(() => {
"use strict";
const KS = window.KS, { state, tr, $, numFmt } = KS;
const { el, num, load, objects, table, sortRows, nextSort, searchBox, fmtBtn, pager, frame, setLink } = KS.ui;
Object.assign(KS.T.vi, {
  navKvk: "KvK", descKvk: "Các KvK đang diễn ra theo mùa. Bấm Chi tiết KvK để xem phe, kingdom và người chơi từ lúc mở.",
  kNotOpen: "KvK này chưa mở nên chưa có số liệu. Dưới đây là các phe và lực chiến hiện tại của người chơi.", cName: "Tên", cAlliance: "Liên minh", rServers: "Xếp hạng server", rMembers: "Xếp hạng người chơi", rKvks: "Xếp hạng KvK", kSeeAll: "Xếp hạng KvK", kRankOf: "/ {n} KvK", kRankTip: "Xếp theo tổng lực chiến max của người chơi có lực chiến hiện tại trên 15M trong KvK", rStatus: "Trạng thái", rSearchP: "Tên, ID, liên minh, #kingdom...", rMembersHint: "{n} người chơi (top {top} mỗi chỉ số, trong {all} người) ", kAll: "Tất cả", kS2: "Mùa Giải 2", kS3: "Mùa Giải 3", kSos: "Mùa Giải Xung Đột", kSearch: "Kingdom hoặc mã KvK...", kTime: "Thời gian", kHit: "khớp tìm kiếm", kFightsTip: "{n} trận đang diễn ra", kOpenWar: "Mở Lịch sử chiến sự", kvkNone: "Không có KvK nào khớp.", kNoData: "Chưa có dữ liệu KvK.",
  kLive: "Đang diễn ra", kSoon: "Sắp mở", kEnded: "Đã kết thúc", kNow: "Hiện tại", kHist: "Lịch sử", kHistNone: "Chưa có KvK nào kết thúc.", kDayLeft: "còn {n} ngày", kOpenIn: "mở sau {n} ngày", kCamp: "Phe", kOpen: "Chi tiết KvK", kRunning: "Đang diễn ra", kKds: "KD", kBack: "← Danh sách KvK",
  kCamps: "Xếp hạng KvK", kRankPlayers: "Xếp hạng người chơi", kByCamp: "Theo phe", kByKingdom: "Theo kingdom", kGroupBy: "Gộp theo", kNotFound: "Không tìm thấy KvK này. Có thể link đã cũ.", kShowCols: "Chỉ số", kView: "Hiển thị", kExport: "Xuất CSV", kShow: "Hiện", kPerPage: "mỗi trang", kGo: "Trang", kShowing: "Hiện {a}–{b} / {n}", kOtherNote: "{n}/{m} kingdom ở khu vực khác: chỉ có lực chiến và công trạng của người chơi lọt top {top} toàn map.", kOther: "khu vực khác", kOtherTip: "Kingdom ở khu vực khác: chỉ có số của người chơi lọt top toàn map.",
  kPending: "Chưa có số liệu.", kSeeSame: "Kingdom cùng trạng thái →",  kAllCamps: "Mọi phe", kAllKingdoms: "Mọi kingdom",
  kProgress: "Tiến độ KvK", kInfo: "Thông tin KvK", kTopPlayers: "Top người chơi", kTopHint: "{n} người chơi của #{k} có công trạng cao nhất từ lúc KvK mở", kMore: "Chi tiết KvK",
  kTabOverview: "Tổng quan", kTabWar: "Lịch sử chiến sự", kWarSearch: "Liên minh, người chơi, kingdom, #trận...", kWarFight: "Trận", kWarStart: "Bắt đầu (UTC)", kWarDur: "Từ đầu tới giao tranh cuối",
  kWarPeople: "Người tham gia", kWarTop: "Hạng 1", kWarLive: "Đang diễn ra", kWarMeta: "{n} trận · lấy lúc {t} UTC", kWarArea: "Khu {a} · số {t}",
  kWarTop10: "Xếp hạng công trạng (top 10)", kWarAlliances: "Liên minh tham gia", kWarNone: "Không có trận nào khớp.",
  kWarNote: "Game chỉ trả top 10 người mỗi trận. \"Người tham gia\" là số game hiện. Đang diễn ra: trận trong danh sách đang diễn ra của game lúc lấy dữ liệu, chưa có giờ kết thúc (trận đã xong mới vào lịch sử). Một vị trí bị đánh lại nhiều lần vẫn là một trận, nên trận có thể kéo dài nhiều ngày; \"Giao tranh cuối\" là lần cập nhật cuối của server. Merits trade: mọi liên minh và người chơi biết được kingdom đều cùng một phe (cùng đội, ở mùa có chia đội); người trong top 10 dưới 20k công trạng (đi ngang vào trận) không tính. Người chơi không có trong dữ liệu quét (dưới 5M, thường là tài khoản farm) lấy kingdom theo liên minh của họ trong trận.",
  kMin: "{n} phút", kHour: "{h} giờ {m} phút", kHourOnly: "{h} giờ", kDay: "{d} ngày {h} giờ",
  kPhLeft: "còn {t}", kPhFrom: "từ {d}", kMkPast: "Đã qua", kMkNow: "Đang mở · còn {t}", kMkNext: "Mở sau {t}", kMkEst: "ước tính", kMkReached: "Hoàn thành {t} {z} · mốc sau bắt đầu ngay", kMkOpens: "Mở trên bản đồ {t} {z}", kMkTz: "Múi giờ", kMkTzLocal: "Giờ máy ({z})", kMkView: "Mốc hiển thị", kMkMode: "Kiểu", kMkModeBar: "Thường", kMkModeCal: "Lịch", kMkShowBoss: "Behemoth", kMkShowBossTip: "Giờ mở hang behemoth", kMkShowPass: "Ải", kMkShowPassTip: "Giờ mở ải", kMkShowStatue: "Tượng Tổ Tiên", kMkShowStatueTip: "Cổ Ngữ và Tối Cao, mỗi lần mở", kMkStatue: "Mở {h} giờ, đóng {c} giờ (mở lại sau mỗi {e} giờ) · {n} tượng · lần {k}", kMkChapter: "Chương: {t}", kMkOpensDay: "Mở trên bản đồ {t} (12 giờ sau khi chương trước kết thúc)", kMkOpened: "Đã mở", kMkQuest: "Nhiệm vụ {a} – {b} UTC", kMkQuestDay: "Nhiệm vụ {a} – {b}", kMkOn: "Đang diễn ra", kMkSoon: "Sắp tới", kMkDark: "Hoàn thành 40k Darkling (UTC)", kMkDarkTip: "Giờ hoàn thành mốc 40000 Đội Tuần Tra Hắc Ám (UTC, 24 giờ); các mốc sau dời theo. 24:00 = không hoàn thành, mốc đóng 00:00 UTC hôm sau.", kMkDarkGame: "theo game", kMkDarkNone: "không hoàn thành", kMkDarkH: "Giờ", kMkDarkM: "Phút", kMkDarkAt: "Mốc 40000 Đội Tuần Tra Hắc Ám xong {t} {z} (chỉnh ở View), các mốc sau tính từ đó.", kMkDarkMiss: "Mốc 40000 Đội Tuần Tra Hắc Ám không hoàn thành, đóng 00:00 UTC hôm sau (chỉnh ở View).", kMkDarkHand: "Giờ xong mốc 40000 Đội Tuần Tra Hắc Ám đã chỉnh ở View: các mốc sau là ước tính.", kMkFrom: "Ước tính: lịch mốc của mùa này (thời lượng của game), dời theo ngày mở của KvK này.", kMkFromOther: "Tạm lấy mốc của {k} (mùa khác): mùa này chưa đọc được mốc, nhiệm vụ và behemoth có thể khác.", kMkRead: "Đọc từ game lúc {t} {z}. Mốc chưa mở tính theo thời lượng của game.",
  kWarReal: "Trận thật", kTabTrade: "Phát hiện Merits trade", kTradeMerits: "Công trạng trade", kTradeFights: "Trận trade", kRealMerits: "Công trạng trận thật", kRealFights: "Trận thật", kTradeShare: "% trade", kTradeShareTip: "Phần công trạng từ merits trade trong tổng công trạng của người chơi ở các top 10", kTradeBest: "Trận trade lớn nhất", kTradeMeta: "{n} người chơi · lấy lúc {t} UTC", kTradeNote: "Người chơi có mặt trong top 10 của ít nhất một trận merits trade (người tham gia đều cùng một phe), xếp theo công trạng lấy được ở các trận đó. Game chỉ trả top 10 mỗi trận nên đây là phần thấy được, không phải toàn bộ. Bấm một người để xem các trận trade của họ ngay dưới dòng.", kWarNoLive: "Lần lấy này không có danh sách đang diễn ra của game.", kWarTrade: "Merits trade", kWarTradeTip: "Người tham gia đều cùng một phe: đánh nhau trong cùng phe để lấy công trạng", kTradeOpenWar: "Xem trong Lịch sử chiến sự", kTradeFightsOf: "Các trận trade có {n} trong top 10", kWarKd: "Kingdom", kWarEnd: "Giao tranh cuối (UTC)",
  kWarShare: "Top 10 chiếm {p}% công trạng trận", kWarOfFight: "{p}% trận", kWarLegion: "Quân đoàn {n}", kWarNoLegion: "Không quân đoàn",
  kWarNowAs: "Tag liên minh của người chơi là liên minh hiện tại (lúc lấy dữ liệu), có thể khác lúc đánh.", kWarUnknownK: "Không rõ kingdom (ngoài bảng xếp hạng đã quét)",
});
Object.assign(KS.T.en, {
  navKvk: "KvK", descKvk: "The running KvKs by season. Open KvK details for its camps, kingdoms and players since it opened.",
  kNotOpen: "This KvK has not opened yet, so it has no numbers. These are its camps, and the players as they are now.", cName: "Name", cAlliance: "Alliance", rServers: "Server ranking", rMembers: "Players ranking", rKvks: "KvK ranking", kSeeAll: "See all KvKs", kRankOf: "/ {n} KvKs", kRankTip: "By the total max power of the KvK's players above 15M power now", rStatus: "Status", rSearchP: "Name, ID, alliance, #kingdom...", rMembersHint: "{n} players (top {top} of each metric, out of {all}) ", kAll: "All", kS2: "Season 2", kS3: "Season 3", kSos: "Season of Strife", kSearch: "Kingdom or KvK code...", kTime: "Time", kHit: "matches the search", kFightsTip: "{n} fights going on", kOpenWar: "Open the War history", kvkNone: "No KvK matches.", kNoData: "No KvK data yet.",
  kLive: "Running", kSoon: "Upcoming", kEnded: "Over", kNow: "Current", kHist: "History", kHistNone: "No KvK has ended yet.", kDayLeft: "{n} days left", kOpenIn: "opens in {n} days", kCamp: "Camp", kOpen: "KvK details", kRunning: "Running", kKds: "KD", kBack: "← All KvKs",
  kCamps: "KvK ranking", kRankPlayers: "Players ranking", kByCamp: "By camp", kByKingdom: "By kingdom", kGroupBy: "Group by", kNotFound: "This KvK was not found. The link may be old.", kShowCols: "Metrics", kView: "View", kExport: "Export CSV", kShow: "Show", kPerPage: "per page", kGo: "Page", kShowing: "Showing {a}–{b} of {n}", kOtherNote: "{n} of {m} kingdoms are in another region: only the power and merits of players in the map's top {top}.", kOther: "other region", kOtherTip: "A kingdom of another region: numbers of the players in the map's top only.",
  kPending: "No numbers yet.", kSeeSame: "Same status →",  kAllCamps: "All camps", kAllKingdoms: "All kingdoms",
  kProgress: "KvK progress", kInfo: "KvK info", kTopPlayers: "Top players", kTopHint: "The {n} players of #{k} with the most merits since the KvK opened", kMore: "See the KvK details",
  kTabOverview: "Overview", kTabWar: "War history", kWarSearch: "Alliance, player, kingdom, #fight...", kWarFight: "Fight", kWarStart: "Start (UTC)", kWarDur: "First to last clash",
  kWarPeople: "Participants", kWarTop: "Top 1", kWarLive: "In progress", kWarMeta: "{n} fights · crawled {t} UTC", kWarArea: "Area {a} · no. {t}",
  kWarTop10: "Merit ranking (top 10)", kWarAlliances: "Alliances in it", kWarNone: "No fight matches.",
  kWarNote: "The game gives the top 10 players of a fight only. \"Participants\" is the game's number. In progress: a fight on the game's in-progress list at the crawl, no end yet (a fight joins the history when it is over). A place fought over again and again stays one fight, so a fight can last days; \"Last clash\" is the server's last update of it. Merits trade: every alliance and player whose kingdom is known is on one side (one team, in a season with teams); a top 10 player under 20k merits (passing by) does not count. A player missing from the scans (under 5M, often a farm account) takes the kingdom of their alliance in the fight.",
  kMin: "{n} min", kHour: "{h} h {m} min", kHourOnly: "{h} h", kDay: "{d} d {h} h",
  kPhLeft: "{t} left", kPhFrom: "from {d}", kMkPast: "Over", kMkNow: "Open · {t} left", kMkNext: "Opens in {t}", kMkEst: "estimated", kMkReached: "Reached {t} {z} · the next starts then", kMkOpens: "Opens on the map {t} {z}", kMkTz: "Time zone", kMkTzLocal: "This device ({z})", kMkView: "Milestones shown", kMkMode: "Layout", kMkModeBar: "Timeline", kMkModeCal: "Calendar", kMkShowBoss: "Behemoths", kMkShowBossTip: "When behemoth lairs open", kMkShowPass: "Passes", kMkShowPassTip: "When passes open", kMkShowStatue: "Ancestor Statues", kMkShowStatueTip: "Runic and Supreme, every opening", kMkStatue: "Open {h} h, closed {c} h (opens again every {e} h) · {n} statues · opening {k}", kMkChapter: "Chapter: {t}", kMkOpensDay: "Opens on the map {t} (12 h after the chapter before ends)", kMkOpened: "Open", kMkQuest: "Quest {a} – {b} UTC", kMkQuestDay: "Quest {a} – {b}", kMkOn: "Running", kMkSoon: "Upcoming", kMkDark: "40k Darkling finished (UTC)", kMkDarkTip: "When the 40000 Darkling Patrols milestone was finished (UTC, 24 h); the milestones after it move with it. 24:00 = not finished, it closes at 00:00 UTC the next day.", kMkDarkGame: "the game's", kMkDarkNone: "not finished", kMkDarkH: "Hour", kMkDarkM: "Minute", kMkDarkAt: "40000 Darkling Patrols finished {t} {z} (set in View), the milestones after it counted from then.", kMkDarkMiss: "40000 Darkling Patrols not finished, closed 00:00 UTC the next day (set in View).", kMkDarkHand: "The 40000 Darkling Patrols finish was changed in View: the milestones after it are estimates.", kMkFrom: "Estimated: this season's milestones (the game's durations), moved to this KvK's open day.", kMkFromOther: "For now the milestones of {k} (another season): none read for this season yet, its quests and behemoths may differ.", kMkRead: "Read from the game {t} {z}. Milestones not open yet are timed by the game's durations.",
  kWarReal: "Real fights", kTabTrade: "Merits trade detection", kTradeMerits: "Trade merits", kTradeFights: "Trade fights", kRealMerits: "Real fight merits", kRealFights: "Real fights", kTradeShare: "% trade", kTradeShareTip: "The share of the player's merits in the top 10s that came from merits trades", kTradeBest: "Biggest trade", kTradeMeta: "{n} players · crawled {t} UTC", kTradeNote: "Players in the top 10 of at least one merits trade (everyone in it on one side), by the merits they took in those fights. The game gives the top 10 of a fight only: this is what can be seen, not all. Click a player for their trade fights, under the row.", kWarNoLive: "This crawl has no in-progress list from the game.", kWarTrade: "Merits trade", kWarTradeTip: "Everyone on one side: a fight inside one side for merits", kTradeOpenWar: "Open in War history", kTradeFightsOf: "The trade fights with {n} in the top 10", kWarKd: "Kingdom", kWarEnd: "Last clash (UTC)",
  kWarShare: "The top 10 have {p}% of the fight's merits", kWarOfFight: "{p}% of fight", kWarLegion: "Legion {n}", kWarNoLegion: "No legion",
  kWarNowAs: "A player's alliance tag is their alliance now (at the crawl), maybe not the one they fought in.", kWarUnknownK: "Kingdom unknown (not in the crawled rankings)",
});

const GROUPS = [["S2", "kS2"], ["S3", "kS3"], ["SoS", "kSos"]]; // Season 1 is no KvK: each kingdom is its own map
const groupLabel = (g) => tr(GROUPS.find((x) => x[0] === g)?.[1] ?? g);
// the KvK page's tabs: KvK1 (Season 1: each kingdom its own map), KvK2, KvK3, SoS1, then every Season
// of Strife (SoS1 too: season 1001, the first SoS)
const KVK_TABS = [["S1", "KvK1", (b) => b.group === "S1"], ["S2", "KvK2", (b) => b.group === "S2"], ["S3", "KvK3", (b) => b.group === "S3"],
  ["SoS1", "SoS1", (b) => b.seasonName === "SoS1"], ["SoS", null, (b) => b.group === "SoS"]];
const inTab = (g, b) => !g || !!KVK_TABS.find((x) => x[0] === g)?.[2](b);
const DAY = 86400;
const when = (s) => new Date(s * 1000).toISOString().slice(5, 10).split("-").reverse().join("/");
const nowSec = () => Date.now() / 1000;
const page = { hist: false, group: "", q: "", battle: 0, camp: 0, kingdom: 0, pq: "", p: 1, sort: { key: "merits", dir: -1 }, kSort: { key: "merits", dir: -1 }, lSort: { key: "open", dir: -1 }, lp: 1, opened: new Set(), grouped: true, open: new Set(),
  topSort: { key: "merits", dir: -1 }, tab: "ov", wq: "", wp: 1, wf: "all", wk: null, wSort: { key: "start", dir: -1 }, wOpen: new Set(), tq: "", tp: 1, tk: null, tSort: { key: "trade", dir: -1 }, tOpen: new Set() };
const tradesCell = (r) => el("span", "tr-b", r.trades == null ? "–" : numFmt(0).format(r.trades) + "%");

const SWORDS = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l3.2.4 5.3 5.3-1.8 1.8-5.3-5.3zM14 2l-3.2.4-2.3 2.3 1.8 1.8 2.3-2.3zM3.6 10.6l1.8 1.8-1.5 1.5-1.8-1.8zM12.4 10.6l1.5 1.5-1.8 1.8-1.5-1.5zM5 9.2l1.8 1.8-1 1-1.8-1.8zM11 9.2l.9.9-1.8 1.8-.9-.9z"/></svg>`;
// A season's picture and name, from the game: the banner of its intro screen, the name in the game's language files
const ART = { 190: "s2", 301: "tree", 1001: "sos1", 1002: "sos2", 1003: "sos3", 1004: "shadow", 1007: "sos7", 1008: "shadow" };
const SEASON_TITLE = {
  100: { vi: "Sao Rực Lửa và Tiếng Gọi Của Rồng", en: "Burning Stars and Dragon Calls" }, 190: { vi: "Lời Thề Đóng Băng", en: "The Icebound Oath" },
  301: { vi: "Rồng Trỗi Dậy", en: "Rise of the Dragon" }, 1001: { vi: "Kêu Gọi Dũng Khí", en: "Calling of Courage" }, 1002: { vi: "Đường Đến Bình Minh", en: "The Road to Dawn" },
  1003: { vi: "Nhiều Lưỡi Kiếm, Một Trái Tim", en: "Many Blades, One Heart" }, 1004: { vi: "Rồng Trỗi Dậy", en: "Rise of the Dragon" },
  1007: { vi: "Vây Hãm Rồng", en: "Dragonsiege" }, 1008: { vi: "Bản Giao Hưởng Của Thần", en: "Symphony of the Gods" } };
const label = (o) => o[state.lang] ?? o.vi;
const seasonTitle = (id) => (SEASON_TITLE[id] ? label(SEASON_TITLE[id]) : "");
// what a kingdom is doing: SeasonData.SeasonStatusType of the game
// 113 -> 111 -> 115 -> 120: the steps of the game's Season screen (Register, Seeding, Pairing, Brink of War), our own words;
// 111 (Seeding) is shown as Pairing (one step, seed or not)
const STATUS = { 1: { vi: "Mùa 1", en: "Season 1" }, 103: { vi: "Sắp tổng kết", en: "Settling soon" }, 110: { vi: "Chuẩn bị chiến tranh", en: "War prep" },
  113: { vi: "Đăng ký mùa mới", en: "Registering" }, 115: { vi: "Ghép cặp", en: "Pairing" }, 120: { vi: "Đã ghép trận", en: "Matched" },
  125: { vi: "Đang trong mùa giải", en: "In season" }, 130: { vi: "Đang trong mùa giải", en: "In season" },
  131: { vi: "KvK đã kết thúc", en: "KvK over" } }; // 131: no game status, 130 past its KvK's end day (statusOf)
const statusName = (st) => (STATUS[st] ? label(STATUS[st]) : "");
// a kingdom's status as shown: the game's (index servers), but at 115 one of an SoS wave with no seed (not in the
// Seeding, as #352) is Registering: the whole wave goes to 115 on the pairing day, seeded or not. A Season 2 / 3 kingdom
// has no Seeding: its 115 is its pairing (#985). Needs KS.seeds loaded (rankings, kingdom)
// The data can be days old (a crawl not run yet): a seeded kingdom (or one at 111) goes on with the season screen's
// dates, UTC (seeds.json times): Matched from the match day; never back to a step before its own. 111 is Pairing
const statusOf = (idx, k) => {
  const [season, st] = idx?.servers?.[k] ?? [];
  // its KvK's map in its Summary (130, KvkSettled) is still In season (no status of its own); past the KvK's
  // end day: over (131)
  const kb = (st === 125 || st === 130) && idx.kvkOf?.[k] != null ? idx.battles?.find((b) => b.id === idx.kvkOf[k]) : null;
  if (kb?.settled || st === 130) return kb?.end && nowSec() >= kb.end ? 131 : 125;
  if (season > 1000 && KS.seeds.loaded() && [111, 113, 115].includes(st)) {
    if (!KS.seeds.has(k) && st !== 111) return 113;
    const t = KS.seeds.times(k);
    if (t?.match && Date.now() / 1000 >= t.match) return 120;
  }
  return st === 111 ? 115 : st;
};
// the ranking's status filter of a status: In KvK is Season 2 on (Season 1 is no KvK); Season 1, settling
// soon and matched have no filter of their own
const filterOf = (st) => ([125, 131, 120, 115, 113, 110].includes(st) ? st : null); // 115: from 07/11, every kingdom of the next wave
function setArt(node, season) {
  const url = (path) => `url("${new URL(path, document.baseURI).href}")`; // absolute: a var() in the stylesheet would resolve against assets/
  node.classList.add("has-art");
  // every picture is wide enough now (the season banners upscaled to 1792 px): all fill the frame, centred
  node.classList.add("art-wide");
  node.style.setProperty("--ar", ART[season] ? "2.435" : "1.778"); // the picture's shape (896:368, 16:9): the Kingdom page's fade is as tall as it
  node.style.setProperty("--art", url(ART[season] ? `assets/kvk/${ART[season]}.jpg?v=7` : "assets/kvk/cod_background.jpg"));
  node.style.setProperty("--art-blur", url(`assets/kvk/blur/${ART[season] || "cod_background"}.jpg?v=7`));
  node.style.setProperty("--art-mid", url(`assets/kvk/mid/${ART[season] || "cod_background"}.jpg?v=4`));
}

// ---- the top of a KvK: its name, how far along it is, what opened when ----
function hero(b) {
  const box = el("div", "kv-panel kv-hero");
  setArt(box, b.season);
  const name = el("div", "kv-name");
  name.append(el("h2", "", b.name), el("span", "mut", [seasonTitle(b.season), groupLabel(b.group)].filter(Boolean).join(" · ")));
  const tag = battleTag(b);
  if (tag) { const top = el("div", "kv-hero-t"); top.append(name, tag); box.appendChild(top); } else box.appendChild(name);
  // under its name, the KvK's schedule (2 rows, big: a calendar to keep)
  const sched = progress(b, true);
  if (sched.length) box.appendChild(el("div", "kv-sched")).append(...sched);
  return box;
}
// how far along a KvK is: its lines, none if its end is not known; here and on the Kingdom page. A KvK whose progress
// was read from the game (kvk_progress_export.py: b.progress) also gets the game's phases on the bar, a dot per
// milestone (behemoth lair, pass, quest) that shows it on hover, focus or tap, and a line naming the phases. That line's
// room is kept from the start, so the file coming in moves nothing. A KvK with none of its own read takes those of one
// of its season that has (b.progressFrom: the same quests and durations), moved to its own open day: an estimate, so
// days only, and no time a lair or pass opens on the map
// big (the KvK page): the time split in 2 rows at the middle day, each with its own first and last day
// milestones false: the phases only (the Kingdom page: its KvK's schedule is on the KvK page)
function progress(b, big = false, rows = big ? 2 : 1, milestones = true) {
  if (!b.end) return [];
  const now = nowSec(), pct = Math.max(0, Math.min(100, (100 * (now - b.open)) / (b.end - b.open)));
  const top = el("div", "kv-prog-h"), t = el("span", "");
  t.append(el("b", "", tr("kProgress")), el("span", "mut", ` ${numFmt(0).format(pct)}%`));
  const left = Math.ceil((b.end - now) / DAY);
  top.append(t, el("span", "mut", left <= 0 ? tr("kEnded") : tr("kDayLeft").replace("{n}", left)));
  const mid = b.open + Math.round((b.end - b.open) / 2 / DAY) * DAY;
  const lines2 = (rows === 2 ? [[b.open, mid], [mid, b.end]] : [[b.open, b.end]]).map(([from, to]) => {
    const track = el("div", "kv-track"), bar = track.appendChild(el("div", "kv-prog"));
    bar.appendChild(el("i")).style.width = Math.max(0, Math.min(100, (100 * (now - from)) / (to - from))) + "%";
    const ends = el("div", "kv-prog-h mut");
    ends.append(el("span", "", when(from)), el("span", "", when(to)));
    return { track, ends, from, to };
  });
  const lines = lines2.flatMap((r) => [r.track, r.ends]);
  const [src, read, srcName, same] = b.progress ? [b.id, b.progress] : b.progressFrom ?? [];
  if (!src) return [top, ...lines];
  // the milestones' numerals and days share the open and end days' line, the phases' names go before the progress (left,
  // where the milestones gone by are small): the box is as high as a KvK's without them
  lines2.forEach((r) => r.ends.classList.add("kv-ends"));
  // a phone (KvK page): the milestones as tiles in time order instead of the bar (CSS swaps them, user 14/11)
  if (milestones) lines2.tiles = el("div", "kv-tiles");
  // with the phases' names there, no "KvK progress" label: its percentage goes before the days left
  const legend = el("span", "kv-phases");
  const pctText = t.lastChild.textContent.trim();
  t.replaceChildren(legend);
  // the Kingdom page (no milestones): the phases' colours only, no days nor percentage
  if (milestones) top.lastChild.textContent = `${pctText} · ${top.lastChild.textContent}`;
  else top.lastChild.remove();
  t.style.visibility = "hidden"; // shown once with its phase: the progress text does not move when the file comes
  // the Kingdom page (as the pairing block's steps): what is left over the now mark on the top line, each
  // phase with its day on a line under the bar
  const below = milestones ? null : el("div", "kv-prog-h kv-at kv-below");
  if (below) { top.classList.add("kv-at-top"); below.appendChild(legend); below.style.visibility = "hidden"; }
  load(`kvk/progress/${src}.json?v=${read}.6`).then((d) => {
    if (!d) return;
    // the 40000 Darkling milestone's finish (View menu, per KvK) moves everything after it: worked out on each draw
    const base = b.progress ? d : moved(d, b, srcName, same), draw = () => marks(b, darkAt(base, b), lines2, legend, milestones);
    draw();
    // the KvK page: which milestones it shows (behemoths, passes, statues), after the progress text
    if (milestones) { const right = el("span", "kv-prog-r"); right.append(top.lastChild, mkView(base, draw, b)); top.appendChild(right); }
  })
    .finally(() => { t.style.visibility = ""; if (below) below.style.visibility = ""; });
  return milestones ? [top, ...lines, lines2.tiles] : [top, ...lines2.map((r) => r.track), below];
}

// the game's Season screen (LC_SEASON_MAINPAGE_PROGRESS1..4) and what its milestones open
const PHASES = [{ vi: "Bắt Đầu", en: "Start" }, { vi: "Chiến Đấu", en: "Battle" }, { vi: "Tổng Kết", en: "Summary" }, { vi: "Kết Thúc", en: "End" }];
const KINDS = { boss: { vi: "Behemoth", en: "Behemoth" }, pass: { vi: "Ải", en: "Pass" }, statue: { vi: "Tượng", en: "Statue" }, quest: { vi: "Nhiệm vụ", en: "Quest" } };
const MK_ICON = { // a lair, a pass, a quest: told apart by shape as well as colour
  boss: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 .6 9.4 5 5 9.4.6 5z"/></svg>',
  pass: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 9.4V3.2L5 .6l4 2.6v6.2H6.4V6.2H3.6v3.2z"/></svg>',
  quest: '<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.4"/></svg>',
  statue: '<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="3.2" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>' };
// which milestones the schedule shows (its View menu, kept): behemoths, passes, Ancestor Statues
const MK_KINDS = ["boss", "pass", "statue"];
const mkShown = () => new Set(KS.store.get("kvkMarks", MK_KINDS));
// the schedule's time zone (View menu, kept): "utc" (the game's own time), "local" (this device's), or a fixed offset in
// minutes. Every day and hour on the schedule and its cards follows it; the game and the files stay in UTC
const TZ_FIXED = [-720, -600, -480, -420, -360, -300, -240, -180, 0, 60, 120, 180, 240, 330, 420, 480, 540, 570, 600, 720];
const mkTz = () => KS.store.get("kvkTz", "utc");
const tzMin = (t, z = mkTz()) => (z === "local" ? -new Date(t * 1000).getTimezoneOffset() : z === "utc" ? 0 : +z || 0);
const tzLabel = (m) => (m ? `UTC${m > 0 ? "+" : "−"}${Math.floor(Math.abs(m) / 60)}${Math.abs(m) % 60 ? ":" + String(Math.abs(m) % 60).padStart(2, "0") : ""}` : "UTC");
const tzName = (t = nowSec()) => tzLabel(tzMin(t));
const tzIso = (t) => new Date((t + tzMin(t) * 60) * 1000).toISOString();
const tzDay = (t) => tzIso(t).slice(5, 10).split("-").reverse().join("/");   // dd/mm in the zone picked
const tzHM = (t) => tzIso(t).slice(11, 16);                                  // HH:MM
const tzTime = (t) => `${tzDay(t)} ${tzHM(t)}`;
// the schedule's layout (View menu, kept): "bar" the timeline, "cal" one tile per milestone; unset, a phone gets the tiles
const mkMode = () => KS.store.get("kvkMode", matchMedia("(max-width: 600px)").matches ? "cal" : "bar");
// an Ancestor Statue's picture: the game's HUD icon of it (kvk_behemoth_export.py --statues; 1 Runic, 2 Supreme)
const statueImg = (level) => `<img src="assets/icons/statue${level === 2 ? 2 : 1}.png?v=1" alt="">`;
// the Ancestor Statues' openings (kvk_progress_export.statues, doc 12.4): the first, then again CloseTime after each one
// closes (period OpenTime + CloseTime: user 19/11, 25102 Runic opened 18/11 00:54, next 19/11 16:54-17:54 = +40 h, not +39 h)
function statueSteps(d) {
  const out = [];
  for (const s of d.statues || []) {
    const stop = s.until || d.phases?.[3] || s.first;
    for (let t = s.first, k = 1; t < stop && k <= 80; t += s.open + s.every, k++)
      out.push({ kind: "statue", level: s.level, start: t, opens: t, end: t + s.open, est: s.est || !!d.estFrom, k, count: s.count, hours: s.open / 3600, every: (s.open + s.every) / 3600, shut: s.every / 3600, vi: { name: s.vi?.name || "" }, en: { name: s.en?.name || s.vi?.name || "" } });
  }
  return out;
}
// the schedule's View button: one switch per kind of milestone, as the tables' View menu
function mkView(d, redraw, b) {
  const wrap = el("div", "vpick kv-view"), btn = el("button", "btn"), pop = el("div", "pop view-pop kv-view-pop");
  btn.type = "button";
  btn.innerHTML = $("viewBtn").innerHTML; // icon, "View", the arrow
  btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
  pop.hidden = true;
  // the layout first: Timeline / Calendar, as the KvK ranking's By camp / By kingdom
  pop.append(el("h3", "", tr("kMkMode")));
  const seg = pop.appendChild(el("div", "rk-seg kv-mode-seg"));
  seg.setAttribute("role", "group"); seg.setAttribute("aria-label", tr("kMkMode"));
  for (const [m, key] of [["bar", "kMkModeBar"], ["cal", "kMkModeCal"]]) {
    const b = seg.appendChild(el("button", "", tr(key)));
    b.type = "button"; b.dataset.m = m;
    b.onclick = () => { KS.store.set("kvkMode", m); press(); redraw(); };
  }
  const press = () => seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === mkMode())));
  press();
  pop.append(el("h3", "", tr("kMkTz")));
  const tz = pop.appendChild(el("select", "kv-tz"));
  tz.setAttribute("aria-label", tr("kMkTz"));
  for (const [v, text] of [["utc", "UTC"], ["local", tr("kMkTzLocal").replace("{z}", tzLabel(tzMin(nowSec(), "local")))], ...TZ_FIXED.filter(Boolean).map((m) => [String(m), tzLabel(m)])]) {
    const o = tz.appendChild(el("option", "", text)); o.value = v;
  }
  tz.value = String(mkTz());
  tz.onchange = () => { KS.store.set("kvkTz", tz.value); redraw(); };
  if (darkStep(d)) pop.append(...darkPick(d, b, redraw));
  pop.append(el("h3", "", tr("kMkView")));
  const key = { boss: "Boss", pass: "Pass", statue: "Statue" };
  for (const k of MK_KINDS) {
    if (k === "statue" && !d.statues?.length) continue;
    const row = el("button", "vopt");
    row.type = "button"; row.setAttribute("role", "switch");
    const t = el("span", "vopt-t");
    t.append(el("b", "", tr("kMkShow" + key[k])), el("small", "", tr("kMkShow" + key[k] + "Tip")));
    row.append(t, el("i", "vopt-sw"));
    row.querySelector("i").setAttribute("aria-hidden", "true");
    row.setAttribute("aria-pressed", String(mkShown().has(k)));
    row.onclick = () => {
      const on = mkShown();
      on.has(k) ? on.delete(k) : on.add(k);
      KS.store.set("kvkMarks", [...on]);
      row.setAttribute("aria-pressed", String(on.has(k)));
      redraw();
    };
    pop.appendChild(row);
  }
  // fixed to the window under the button (the hero clips what overflows it), its right edge on the button's, inside the window
  btn.onclick = () => {
    pop.hidden = !pop.hidden;
    btn.setAttribute("aria-expanded", String(!pop.hidden));
    if (pop.hidden) return;
    document.querySelectorAll(".kv-view-pop").forEach((x) => x !== pop && x.remove()); // one page's at a time
    document.body.appendChild(pop); // on the page itself: no box above it clips it nor holds its fixed place
    const r = btn.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.right - pop.offsetWidth)) + "px";
    pop.style.top = r.bottom + 6 + "px";
  };
  addEventListener("scroll", (e) => { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); } }, { capture: true, passive: true });
  wrap.append(btn);
  return wrap;
}
// the View menu's 40000 Darkling finish (darkAt), kept per KvK: two boxes, HH : MM (UTC, 24 h); a click on one shows its
// list under them (hours 00-24, minutes 00-59), a pick sets it and closes the list. 24:00 is not finished (the quest
// closes at 00:00 UTC the next day, as 25100): its minutes stay 00. Unset: the game's own time when read, else 02:00;
// picking the default forgets the choice (no reset button)
function darkPick(d, b, redraw) {
  const two = (n) => String(n).padStart(2, "0"), def = darkDefault(d, b), game = darkGame(d, b);
  const box = el("div", "kv-dk"), hBtn = el("button", "kv-dk-b"), mBtn = el("button", "kv-dk-b"), note = el("span", "kv-dk-n");
  const list = el("div", "kv-dk-list");
  list.hidden = true;
  box.append(hBtn, el("span", "kv-dk-c", ":"), mBtn, note);
  for (const [x, k] of [[hBtn, "h"], [mBtn, "m"]]) { x.type = "button"; x.dataset.k = k; x.setAttribute("aria-haspopup", "listbox"); }
  hBtn.setAttribute("aria-label", tr("kMkDarkH")); mBtn.setAttribute("aria-label", tr("kMkDarkM"));
  let open = null;
  const show = () => {
    const v = darkOf(d, b), h = Math.floor(v / 3600), m = Math.floor(v / 60) % 60;
    hBtn.textContent = two(h); mBtn.textContent = two(m);
    mBtn.disabled = v >= DARK_FULL;
    note.textContent = v >= DARK_FULL ? tr("kMkDarkNone") : v === game ? tr("kMkDarkGame") : "";
    for (const x of [hBtn, mBtn]) x.setAttribute("aria-expanded", String(open === x.dataset.k));
    if (!open) { list.hidden = true; return; }
    // the open box's list: its values, the one set marked
    const n = open === "h" ? 25 : 60, cur = open === "h" ? h : m;
    list.className = `kv-dk-list kv-dk-${open}`;
    list.setAttribute("role", "listbox");
    list.replaceChildren(...Array.from({ length: n }, (_, i) => {
      const o = el("button", "kv-dk-o" + (i === cur ? " on" : ""), two(i));
      o.type = "button"; o.setAttribute("role", "option"); o.setAttribute("aria-selected", String(i === cur));
      if (open === "h" && i === 24) o.title = tr("kMkDarkNone");
      o.onclick = () => put(open === "h" ? (i >= 24 ? DARK_FULL : i * 3600 + (v >= DARK_FULL ? 0 : m * 60)) : h * 3600 + i * 60);
      return o;
    }));
    list.hidden = false;
    // the value set in sight (the minutes' list scrolls); scrollTop, not scrollIntoView: that would scroll the page too
    const on = list.querySelector(".on");
    if (on) list.scrollTop = on.offsetTop - list.offsetTop - (list.clientHeight - on.offsetHeight) / 2;
  };
  const put = (v) => {
    const all = KS.store.get("kvkDark", {});
    if (v === def) delete all[b.id]; else all[b.id] = v;
    KS.store.set("kvkDark", all); open = null; show(); redraw();
  };
  hBtn.onclick = mBtn.onclick = (e) => { const k = e.currentTarget.dataset.k; open = open === k ? null : k; show(); };
  show();
  return [el("h3", "", tr("kMkDark")), box, list, el("small", "kv-dark-tip", tr("kMkDarkTip"))];
}
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest?.(".kv-view, .kv-view-pop")) return;
  document.querySelectorAll(".kv-view-pop").forEach((x) => { x.hidden = true; });
  document.querySelectorAll(".kv-view .btn").forEach((b) => b.setAttribute("aria-expanded", "false"));
});
// another KvK's milestones on this one's open day; what only that one's own read can tell is left out. Of another
// season (none of its own read yet): its own open and end days (Summary 48 h before the end, as in every season read),
// Battle as far in as the other's, the milestones past its end dropped
function moved(d, b, name, same = true) {
  const by = b.open - (d.phases?.[0] ?? d.steps[0].start);
  // the 40000 Darkling milestone's finish is the other's here: darkAt sets it to this KvK's (View menu, 02:00 UTC unset)
  const sh = (t) => t + by;
  let phases = d.phases?.map((x) => x + by);
  if (!same && b.end && phases) phases = [b.open, Math.min(phases[1], b.end - 2 * DAY - DAY), b.end - 2 * DAY, b.end];
  // a lair or a pass still opens 12 h after its quest starts (the chapter before it ends): its opens moves with it
  const steps = d.steps.map(({ opens, reached, ...s }) => ({ ...s, start: sh(s.start), end: sh(s.end), est: true, ...(opens ? { opens: sh(opens) } : {}) }))
    .filter((s) => same || !b.end || s.start < b.end);
  // the statues: only of the same season (each season has its own, hot_springs_hotsprings), moved as its chapters
  const statues = same ? d.statues?.map((s) => ({ ...s, first: sh(s.first), until: s.until ? s.until + by : b.end || null })) : null;
  return { ...d, estFrom: name, other: !same, phases, steps, ...(statues ? { statues } : {}) };
}
// the 40000 Darkling Patrols milestone (s.early, a day's quest from the 2nd day 00:00 UTC) closes when finished and the
// next starts then, so its finish moves everything after it: the milestones, Battle's start, the statues' first opening.
// The finish, seconds into the quest (DARK_FULL: not finished, closed 00:00 UTC the next day): the View menu's
// (ks.kvkDark {id: s}), else the game's when this KvK's own read saw it close, else 02:00 UTC (user 16/11)
const DARK_FULL = DAY, DARK_DEFAULT = 2 * 3600;
const darkStep = (d) => d.steps.find((s) => s.early);
// the game's: finished (reached), or not when read after it closed; unknown when read before, or estimated
function darkGame(d, b) {
  const e = darkStep(d);
  if (!e || !b.progress || d.estFrom) return null;
  return e.reached ? e.reached - e.start : d.read >= e.end ? DARK_FULL : null;
}
const darkDefault = (d, b) => darkGame(d, b) ?? DARK_DEFAULT;
const darkOf = (d, b) => KS.store.get("kvkDark", {})[b.id] ?? darkDefault(d, b);
function darkAt(d, b) {
  const e = darkStep(d);
  if (!e) return d;
  const fin = e.start + Math.max(0, Math.min(DARK_FULL, darkOf(d, b))), by = fin - e.end;
  const done = fin < e.start + DARK_FULL ? { reached: fin } : {};
  if (!by) return { ...d, dark: { ...e, ...done } };
  // after the quest's start, moved; a read of the game's own moved by hand: what comes after it is an estimate
  const est = d.estFrom ? {} : { est: true }, sh = (t) => (t > e.start ? t + by : t);
  const dark = { ...e, end: fin, ...done, ...est };
  const steps = d.steps.map((s) => (s === e ? dark : s.start > e.start ? { ...s, start: sh(s.start), end: sh(s.end), ...(s.opens ? { opens: sh(s.opens) } : {}), ...est } : s));
  const statues = d.statues?.map((s) => ({ ...s, first: sh(s.first), ...est }));
  return { ...d, phases: d.phases?.map((x, i) => (i === 1 ? sh(x) : x)), steps, ...(statues ? { statues } : {}), dark, byHand: !d.estFrom };
}
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function marks(b, d, rows, legend, milestones = true) {
  // a time when read or estimated from the same season (its times follow from the Darkling finish), a day when from another
  const exact = !d.estFrom, hrs = exact || !d.other, at2 = (s) => (hrs ? tzTime(s) + " " + tzName(s) : tzDay(s));
  const when = tzDay; // the days here: in the zone the View menu picks
  // under a lair or a pass: the day it opens on the map, and its hour (UTC) when read from the game
  // (the hour in its own span: a narrow bar drops it, the card keeps it)
  const mkWhen = (t) => (hrs ? `${when(t)}<em class="kv-hm"> ${tzHM(t)}</em>` : when(t));
  const ph = d.phases || [b.open, 0, 0, b.end], now = nowSec();
  rows.at(-1).to = ph[3] || b.end;
  if (ph[1]) {
    const at = ph.findIndex((s, i) => i < 3 && now >= s && now < ph[i + 1]);
    legend.replaceChildren(...[0, 1, 2].map((i) => {
      const item = el("span", `kv-phase p${i}` + (i === at ? " on" : ""));
      item.append(el("i"), el("b", "", label(PHASES[i])));
      const left = exact ? lasted(ph[i + 1] - now) : tr("kDayLeft").replace("{n}", Math.ceil((ph[i + 1] - now) / DAY)).replace(/^còn /, "~");
      const note = i === at ? (exact ? tr("kPhLeft").replace("{t}", left) : left) : now < ph[i] ? tr("kPhFrom").replace("{d}", when(ph[i])) : "";
      if (note && milestones) item.append(el("span", "", "· " + note));
      // the Kingdom page: each phase at its start on the bar, its day, the one going on with what is left of it (the
      // pairing block's steps), on the line the names had (the block keeps its height)
      if (!milestones) {
        item.append(el("small", "kv-ph-d", when(ph[i])));
        if (i === at) { item.dataset.left = tr("kPhLeft").replace("{t}", left); item.append(el("span", "kv-ph-in", "· " + item.dataset.left)); }
        item.dataset.at = (ph[i] - rows[0].from) / (rows[0].to - rows[0].from);
      }
      item.title = `${label(PHASES[i])}: ${at2(ph[i])} – ${at2(ph[i + 1])}` + (exact ? "" : ` · ${tr("kMkEst")}`);
      return item;
    }));
  }
  if (!milestones && ph[1]) placePhases(legend, (now - rows[0].from) / (rows[0].to - rows[0].from), now >= (ph[3] || b.end) ? tr("kEnded") : "");
  rows.forEach((r, i) => row(r, i === rows.length - 1));
  // the layout the View menu picks: the bar rows or the tiles (CSS shows one by the box's "cal")
  if (rows.tiles) { rows.tiles.parentNode?.classList.toggle("cal", mkMode() === "cal"); tiles(rows.tiles); }
  // the Calendar layout: one tile per milestone (behemoth, pass, statue opening, as the View menu picks) and per phase start, in
  // time order; under the picture its day and (read from the game) hour UTC. Gone by: dimmed; open now: green edge;
  // the next to come: blue edge. A tap shows the same card as the bar's dot
  function tiles(box) {
    const shown = mkShown(), at = (s) => s.opens ?? s.start;
    const items = [...d.steps, ...statueSteps(d)].filter((x) => x.kind !== "quest" && shown.has(x.kind));
    if (ph[1]) [1, 2, 3].forEach((i) => items.push({ kind: "phase", i, start: ph[i], end: ph[i] }));
    items.sort((x, y) => at(x) - at(y) || (x.kind === "phase") - (y.kind === "phase"));
    let next = items.find((s) => s.kind !== "phase" && at(s) > now);
    box.replaceChildren(...items.map((s) => {
      const t = at(s), st = s.kind === "phase" ? (now >= t ? "past" : "next") : now >= s.end ? "past" : now >= t ? "now" : "next";
      const tile = el(s.kind === "phase" ? "div" : "button", `kv-tile ${s.kind} ${st}` + (s === next ? " soon" : "") + (s.kind === "statue" ? ` l${s.level}` : "") + (s.kind === "phase" && s.i < 3 ? ` p${s.i}` : ""));
      const hm = hrs ? `<i>${tzHM(t)}</i>` : "";
      let pic, name;
      if (s.kind === "phase") { name = label(PHASES[s.i]); pic = `<span class="kv-tph p${Math.min(s.i, 2)}${s.i === 3 ? " end" : ""}">${name}</span>`; }
      else if (s.kind === "pass") { const lv = s.level ?? +(s.en?.name.match(/\d+/)?.[0] ?? 0); pic = `<img src="assets/icons/pass.png?v=1" alt=""><b class="kv-tlv">${ROMAN[lv] ?? lv}</b>`; name = label(KINDS.pass) + " " + (ROMAN[lv] ?? lv); }
      else if (s.kind === "statue") { pic = statueImg(s.level); name = (s[state.lang] ?? s.vi).name; }
      else { pic = s.boss ? `<img src="assets/behemoths/${s.boss}.png?v=1" alt="">` : MK_ICON[s.kind]; name = (s[state.lang] ?? s.vi).name; }
      // its name too where there is room (wider than a phone)
      // a statue by its kind alone ("Cổ Ngữ", "Runic"): the full name runs past the tile, it is on the card
      const short = s.kind === "statue" ? name.replace(/^Tượng Tổ Tiên /, "").replace(/ Ancestor Statue$/, "") : name;
      tile.innerHTML = `<span class="kv-tpic">${pic}</span>${s.kind === "phase" ? "" : `<span class="kv-tname">${short}</span>`}<span class="kv-tday">${when(t)}</span>${hm}`;
      tile.title = name;
      if (s.kind === "phase") return tile;
      tile.type = "button";
      tile.setAttribute("aria-label", `${label(KINDS[s.kind])} ${name}, ${at2(t)}`);
      tile.onclick = (e) => { e.preventDefault(); e.stopPropagation(); mkPop(tile, [s], d); };
      return tile;
    }));
  }
  // one row of the bar, from..to: its stretch of each phase, the milestones in it (the last row keeps the end's own)
  function row({ track, from, to }, last) {
  const pos = (s) => Math.max(0, Math.min(100, (100 * (s - from)) / (to - from)));
  // the bar: one stretch per phase, the part gone by in full colour
  const bar = track.querySelector(".kv-prog");
  bar.replaceChildren();
  if (ph[1]) {
    for (let i = 0; i < 3; i++) {
      if (ph[i + 1] <= from || ph[i] >= to) continue;
      const seg = bar.appendChild(el("span", `kv-ph p${i}`));
      seg.style.left = pos(ph[i]) + "%";
      seg.style.width = pos(ph[i + 1]) - pos(ph[i]) + "%";
      const a = Math.max(ph[i], from), z = Math.min(ph[i + 1], to);
      seg.appendChild(el("i")).style.width = Math.max(0, Math.min(100, (100 * (now - a)) / (z - a))) + "%";
      seg.title = `${label(PHASES[i])}: ${at2(ph[i])} – ${at2(ph[i + 1])}` + (exact ? "" : ` · ${tr("kMkEst")}`);
    }
  } else bar.appendChild(el("i")).style.width = pos(now) + "%";
  track.querySelector(".kv-now")?.remove();
  if (now >= from && now <= to) 
  track.appendChild(el("u", "kv-now")).style.left = pos(now) + "%";
  // the milestones: one dot per place; ones too close to tell apart (2 opening an hour apart) share a dot
  track.querySelectorAll(".kv-mk").forEach((x) => x.remove());
  if (!milestones) return;
  // a lair or a pass sits where it opens on the map (its quest + 12 h: s.opens), a quest where it starts
  // closer than a gate's width (24 px, so more of them on a phone) also share one
  const groups = [], at = (s) => s.opens ?? s.start, near = Math.max(1.2, (100 * 24) / (track.offsetWidth || 600));
  // only what opens on the map (a behemoth lair, a pass), at its opening time: the quests between them are the game's
  // own steps, not times a player plans by (user 14/11)
  // and the Ancestor Statues' openings (statueSteps), as the View menu picks; a statue shares a dot with statues only
  const shown = mkShown(), sgroups = [];
  for (const s of [...d.steps, ...statueSteps(d)].filter((x) => x.kind !== "quest" && shown.has(x.kind) && at(x) >= from && (at(x) < to || last)).sort((x, y) => at(x) - at(y))) {
    const gs = s.kind === "statue" ? sgroups : groups, last = gs.at(-1);
    if (last && pos(at(s)) - pos(at(last[0])) < near) last.push(s); else gs.push([s]);
  }
  for (const g of [...sgroups, ...groups]) {
    // statues sharing a dot: the highest level's picture, colour, place and time, all of one statue (user 19/11: Supreme's
    // picture and colour over Runic's time); the card lists each
    const top = g[0].kind === "statue" ? g.reduce((a, s) => (s.level > a.level ? s : a)) : null;
    const main = top ?? g.find((s) => s.kind === "pass") ?? g.find((s) => s.kind !== "quest") ?? g[0];
    const st = now >= main.end ? "past" : now >= at(main) ? "now" : "next";
    const mk = el("button", `kv-mk ${main.kind} ${st}` + (top ? ` l${top.level}` : ""));
    mk.type = "button";
    const x0 = at(top ?? g[0]);
    mk.style.left = pos(x0) + "%";
    // the open and end days sit at the bar's ends, on the milestones' line: a milestone that close keeps its day for the card
    const px = (pos(x0) / 100) * (track.offsetWidth || 600);
    if (px < 52 || px > (track.offsetWidth || 600) - 52) mk.classList.add("edge");
    // a pass: the game's gate, under it its level in Roman numerals (from its name when the file has no level) and the
    // day it opens on the map, on one line
    if (main.kind === "pass") {
      const lv = g.filter((s) => s.kind === "pass").map((s) => s.level ?? +(s.en?.name.match(/\d+/)?.[0] ?? 0));
      mk.innerHTML = `<img src="assets/icons/pass.png?v=1" alt=""><span class="kv-mkd"><b>${lv.map((n) => ROMAN[n] ?? n).join("·")}</b><i>${mkWhen(at(main))}</i></span>`;
    } else if (main.kind === "boss" && main.boss) {
      // a behemoth: the game's avatar of it (kvk_behemoth_export.py), the day its lair opens under it (the hour is on the card)
      mk.innerHTML = `<img src="assets/behemoths/${main.boss}.png?v=1" alt=""><span class="kv-mkd"><i>${mkWhen(at(main))}</i></span>`;
    } else if (main.kind === "statue") {
      // a statue: its picture, the day and hour it opens over it (statues keep the lane above the bar, user 14/11)
      mk.innerHTML = statueImg(top.level) + `<span class="kv-mkd"><i>${mkWhen(at(main))}</i></span>`;
    }
    else mk.innerHTML = MK_ICON[main.kind];
    mk.setAttribute("aria-label", g.map((s) => `${label(KINDS[s.kind])} ${s[state.lang]?.name ?? s.vi.name}${(s[state.lang] ?? s.vi).title ? ` (${(s[state.lang] ?? s.vi).title})` : ""}, ${at2(at(s))}`).join("; "));
    const show = () => mkPop(mk, g, d);
    mk.onmouseenter = show; mk.onfocus = show;
    mk.onclick = (e) => { e.preventDefault(); e.stopPropagation(); show(); };
    mk.onmouseleave = mkHide; mk.onblur = mkHide;
    track.appendChild(mk);
  }
  fitLabels(track);
  // placed again whenever the bar's width changes (a phone turned, the page drawn before its fonts or the window
  // settled: placed once, labels laid out for another width ran into each other, user 14/11) and once its pictures load
  if (!track._fit) { track._fit = new ResizeObserver(() => fitLabels(track)); track._fit.observe(track); }
  track.querySelectorAll(".kv-mk img").forEach((img) => img.complete || img.addEventListener("load", () => fitLabels(track), { once: true }));
  }
}
// the KvK page's schedule: a label that would run into the one before goes above its milestone (above and below each
// keep their own line); the Kingdom page's bar has no room above
// (and one that would run into the row's first or last day, which the Kingdom page's bar hides instead)
function fitLabels(track) {
  if (!track.isConnected || !track.offsetWidth || !track.closest(".kv-sched, .k-prog.two")) return;
  // a bar narrower than a desktop's: the days only, their hours are on the card
  track.classList.toggle("short", track.offsetWidth < 560);
  const labs = [...track.querySelectorAll(".kv-mkd")];
  for (const lab of labs) { lab.parentNode.classList.remove("edge", "up", "nodate"); lab.style.visibility = ""; }
  // the lairs' and passes' labels first (below the bar, else above it), then the statues' in the room left (above,
  // else below): a statue's day never pushes out a lair's or a pass's. Each side keeps the stretches taken
  const box = track.getBoundingClientRect(), taken = { down: [[-1e9, box.left + 44]], up: [] };
  const free = (side, l, r) => l >= box.left - 4 && r <= (side === "down" ? box.right - 50 : box.right + 4) && taken[side].every(([a, b]) => r + 6 <= a || l >= b + 6);
  const rects = labs.map((lab) => [lab, lab.getBoundingClientRect()]).sort((a, b) => a[1].left - b[1].left);
  const isStatue = (lab) => lab.parentNode.classList.contains("statue");
  for (const [lab, r] of [...rects.filter(([x]) => !isStatue(x)), ...rects.filter(([x]) => isStatue(x))]) {
    const mk = lab.parentNode, statue = isStatue(lab);
    const side = (statue ? ["up", "down"] : ["down", "up"]).find((sd) => free(sd, r.left, r.right));
    if (side) { if (side === "up") mk.classList.add("up"); taken[side].push([r.left, r.right]); continue; }
    // no room on either side: a statue's label goes (its time is on the card); a lair's day goes to the card, a gate
    // keeps its numeral where it fits
    if (statue) { lab.style.visibility = "hidden"; continue; }
    mk.classList.add("nodate");
    const r2 = lab.getBoundingClientRect();
    if (!lab.querySelector("b") || !free("down", r2.left, r2.right)) { lab.style.visibility = "hidden"; continue; }
    taken.down.push([r2.left, r2.right]);
  }
}
// the card of a dot: fixed to the page, so no panel's edge cuts it; above the dot, inside the window
let popBox = null;
function mkHide() { if (popBox) popBox.hidden = true; }
function mkPop(mk, g, d) {
  if (!popBox) {
    popBox = document.body.appendChild(el("div", "kv-mkpop"));
    popBox.setAttribute("role", "tooltip");
    addEventListener("scroll", mkHide, true);
    addEventListener("click", mkHide);
  }
  const now = nowSec(), exact = !d.estFrom, hrs = exact || !d.other, when = tzDay;
  popBox.replaceChildren(...g.map((s) => {
    const row = el("div", `kv-mkrow ${s.kind}`), head = el("div", "kv-mkh");
    // a lair or a pass: open on the map or not yet; a quest: over, running or to come
    // estimated: no countdown, only where it stands
    const st = !exact ? (now >= s.end ? tr("kMkPast") : now >= s.start ? tr("kMkOn") : tr("kMkSoon"))
      : s.opens ? (now >= s.opens ? tr("kMkOpened") : tr("kMkNext").replace("{t}", lasted(s.opens - now)))
      : now >= s.end ? tr("kMkPast") : now >= s.start ? tr("kMkNow").replace("{t}", lasted(s.end - now)) : tr("kMkNext").replace("{t}", lasted(s.start - now));
    const on = s.opens ? now >= s.opens && now < s.end : now >= s.start && now < s.end;
    head.append(el("span", "kv-mkk", label(KINDS[s.kind])), el("span", on ? "kv-mks on" : "kv-mks", st));
    const txt = s[state.lang] ?? s.vi, est = s.est ? ` · ${tr("kMkEst")}` : "";
    const name = el("b", "", txt.name);
    if (s.boss) { const av = el("img", "kv-mkav"); av.src = `assets/behemoths/${s.boss}.png?v=1`; av.alt = ""; name.prepend(av); }
    row.append(head, name);
    // a lair or a pass: the chapter's own title in the game ("Kỷ Nguyên Mới"), its name here being what it opens
    if (txt.title) row.appendChild(el("span", "kv-mkti", tr("kMkChapter").replace("{t}", txt.title)));
    // when it opens on the map, nothing of the quest behind it (user 14/11: the opening is what counts)
    if (s.kind === "statue") row.appendChild(el("span", "kv-mkt", tr("kMkStatue").replace("{h}", s.hours).replace("{e}", s.every).replace("{c}", s.shut).replace("{n}", s.count).replace("{k}", s.k)));
    if (s.opens) row.appendChild(el("span", "kv-mko", (hrs ? tr("kMkOpens").replace("{t}", tzTime(s.opens)).replace("{z}", tzName(s.opens)) : tr("kMkOpensDay").replace("{t}", when(s.opens))) + est));
    return row;
  }), el("div", "kv-mkf", (exact ? tr("kMkRead").replace("{t}", tzTime(d.read)).replace("{z}", tzName(d.read)) + (d.byHand ? " " + tr("kMkDarkHand") : "")
    : tr(d.other ? "kMkFromOther" : "kMkFrom").replace("{k}", d.estFrom) + (d.dark ? " " + darkNote(d.dark) : ""))));
  popBox.hidden = false;
  const r = mk.getBoundingClientRect(), w = popBox.offsetWidth, h = popBox.offsetHeight;
  const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const above = r.top - h - 10 >= 8;
  popBox.style.left = x + "px";
  popBox.style.top = (above ? r.top - h - 10 : r.bottom + 10) + "px";
}
// the estimate's Darkling finish, under its card: done when, or not done that day
const darkNote = (e) => (e.reached ? tr("kMkDarkAt").replace("{t}", tzTime(e.reached)).replace("{z}", tzName(e.reached)) : tr("kMkDarkMiss"));
// a KvK at war: "Battle" in red after its name (Rankings, the Kingdom top, the KvK's own page and cards). With a War
// history it opens it. Only while a fight is going on (kvk/index.json liveWars, as of the last War history crawl): a
// KvK that is running but quiet has none. Not an <a>: on the Rankings page it sits inside the KvK's own link
function battleTag(b) {
  if (!b?.live || b.settled || !b.liveWars) return null; // Summary: no fight goes on
  const t = el("span", "battle-tag go", "Battle");
  t.setAttribute("role", "link");
  t.tabIndex = 0;
  t.title = tr("kFightsTip").replace("{n}", b.liveWars) + " · " + tr("kOpenWar");
  const go = (e) => {
    e.preventDefault(); e.stopPropagation();
    // already on this KvK's page: the link would not change, so switch the tab here
    if (state.kvk === b.id && state.page === "kingdom" && KS.onKvkTab) { page.tab = "war"; KS.onKvkTab(); return; }
    location.hash = `kvk=${b.id}&tab=war`;
  };
  t.onclick = go;
  t.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") go(e); };
  return t;
}
// what the KvK list is searched for: a kingdom that starts with it is framed gold with a star, so it is found at a glance
const STAR = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9l-3.2 1.7.6-3.6L.8 4.6l3.6-.5z"/></svg>';
let hitQ = "";
const hitK = (k) => !!hitQ && String(k).startsWith(hitQ);
const hitName = (b) => !!hitQ && b.name.toLowerCase().includes(hitQ);
function kingdomChip(k) {
  const c = el("span", (k.other ? "kd kv-other" : "kd") + (hitK(k.k) ? " hit" : ""));
  if (hitK(k.k)) { c.insertAdjacentHTML("beforeend", STAR); c.setAttribute("aria-label", `#${k.k} (${tr("kHit")})`); }
  c.append("#" + k.k);
  if (k.other) c.title = tr("kOtherTip");
  return c;
}
const campsOf = (b) => {
  const m = new Map();
  for (const k of b.kingdoms) { if (!m.has(k.camp)) m.set(k.camp, []); m.get(k.camp).push(k); }
  return [...m.entries()].sort((a, c) => a[0] - c[0]);
};

const METRICS = [["merits", "cMerits"], ["kills", "cKills"], ["deaths", "cDeaths"], ["heals", "cHeals"], ["meritInfantry", "cInf"], ["meritCavalry", "cCav"], ["meritArcher", "cArc"], ["meritMagic", "cMag"]];
const fullNum = (v) => (v == null ? "–" : numFmt().format(v)); // the camps table shows whole numbers, on the Kingdom page too
const metricCols = (list, rows) => list.map(([key, label]) => ({ key, label: tr(label), get: (r) => r[key], text: (r) => fullNum(r[key]), tip: () => "",
  max: rows.reduce((m, r) => Math.max(m, r[key] ?? 0), 0) }));
const tradesCol = () => ({ key: "trades", label: "Trades", get: (r) => r.trades, tip: () => tr("tradesTip"), node: tradesCell });

// A KvK's players are the Kingdom page comparing its kingdoms between the day it opened and today (same table, Show, View)
function kvkLink(b) {
  return b.kingdoms.some((k) => !k.other && state.list.some((x) => x.kingdom === k.k)) ? `kvk=${b.id}` : "p=kvk";
}

// ---- the list: one line per KvK, like the Rankings page ----
const dates = (b) => `${when(b.open)}${b.end ? " – " + when(b.end) : ""}`;
function card(b) {
  const a = el("article", hitName(b) ? "kv-card hit" : "kv-card");
  a.id = "kv-" + b.id;
  const head = el("div", "kv-card-h"), icon = el("span", b.live ? "kv-ico" : "kv-ico soon"), name = el("div", "kv-card-n");
  icon.innerHTML = SWORDS;
  name.append(el("b", "", b.name), el("small", "mut", dates(b)));
  head.append(icon, name);
  const bt = battleTag(b); // a fight going on: on the right of the card's top
  if (bt) head.appendChild(bt);
  a.appendChild(head);
  const now = nowSec(), left = Math.ceil(((b.live ? b.end : b.open) - now) / DAY);
  if (b.live && b.end) {
    const pct = Math.max(0, Math.min(100, (100 * (now - b.open)) / (b.end - b.open)));
    const bar = el("div", "kv-prog thin");
    bar.appendChild(el("i")).style.width = pct + "%";
    bar.appendChild(el("u")).style.left = pct + "%";
    a.appendChild(bar);
  }
  const state_ = el("div", "kv-state");
  const over = b.end && now >= b.end;
  state_.append(el("i", over ? "over" : b.live ? "" : "soon"), el("b", "", over ? tr("kEnded") : tr(b.live ? "kRunning" : "kSoon")));
  if (!over && ((b.live && b.end) || !b.live)) state_.append(el("span", "mut", "· " + tr(b.live ? "kDayLeft" : "kOpenIn").replace("{n}", left)));
  a.appendChild(state_);
  const camps = el("div", b.kingdoms.some((k) => k.camp) ? "kv-camps" : "kv-camps one");
  for (const [camp, list] of campsOf(b)) {
    const c = el("div", `kv-camp c${camp}`), top = el("div", "kv-camp-h");
    top.append(el("b", "", camp ? `${tr("kCamp")} ${camp}` : "Kingdom"), el("small", "mut", `${list.length} ${tr("kKds")}`));
    const chips = el("div", "kv-chips");
    chips.append(...list.map(kingdomChip));
    c.append(top, chips);
    camps.appendChild(c);
  }
  a.appendChild(camps);
  if (b.totals) {
    const n = el("div", "kv-nums");
    for (const [label, key] of [["cMerits", "merits"], ["cKills", "kills"], ["cDeaths", "deaths"], ["cHeals", "heals"]]) {
      const c = el("span");
      c.append(el("small", "mut", tr(label)), el("b", "", num(b.totals[key])));
      n.appendChild(c);
    }
    a.appendChild(n);
  }
  const open = el("a", "btn kv-open", tr("kOpen"));
  const link = kvkLink(b);
  if (link === "p=kvk") open.classList.add("off"); // no kingdom of it crawled yet
  else open.href = "#" + link;
  a.appendChild(open);
  return a;
}
// a KvK past its end goes under History, listed by the game still or not (kvk_export: history)
const isOver = (b) => !!b.history || (!!b.end && nowSec() >= b.end);
async function showList() {
  const { ctl, out } = frame();
  $("dv").classList.add("dv-fit"); // the middle column, as the rankings
  const all = await load("kvk/index.json");
  if (!all) { out.appendChild(el("p", "hint", tr("kNoData"))); return; }
  // its head: the figures of kvk/index.json's head (kvk_export.heads_of), never added up here
  const { rankHead, dayOf, count: n } = KS.ui, h = all.head?.list ?? {};
  // going on = ranked + Season 1's maps (which have no ranking): the same ranked count as the KvK ranking's
  rankHead({ top: tr("kHeadTop"), title: tr("navKvk"), hint: tr("descKvk"), stats: [[n(h.now), "rStatNow"], [n(h.ranked), "rStatRanked"], [n(h.s1), "rStatS1"],
    [n(h.kingdoms), "rStatInKvk"], [dayOf(all.updated), "rStatUpd", all.updated]] });
  // Current / History, on the right of the search: the list below is one or the other
  const seg = el("nav", "rk-seg kv-hist");
  for (const [h, label] of [[false, "kNow"], [true, "kHist"]]) {
    const b = el("button", "", tr(label));
    b.type = "button";
    b.setAttribute("aria-pressed", String(page.hist === h));
    b.append(" ", el("small", "", String(all.battles.filter((x) => isOver(x) === h).length)));
    b.onclick = () => { if (page.hist === h) return; page.hist = h; page.lp = 1; showList(); };
    seg.appendChild(b);
  }
  const data = { ...all, battles: all.battles.filter((b) => isOver(b) === page.hist) };
  if (!KVK_TABS.some(([k]) => k === page.group)) page.group = "";
  const tabs = el("nav", "kv-pills");
  const count = (g) => data.battles.filter((b) => inTab(g, b)).length;
  const draw = () => drawList(out, data);
  const press = () => tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.g === page.group)));
  for (const [g, label] of [["", tr("kAll")], ...KVK_TABS.map(([k, name]) => [k, name ?? groupLabel(k)])]) {
    const n = el("button");
    n.append(label + " ", el("small", "", String(count(g))));
    n.type = "button"; n.dataset.g = g;
    n.disabled = !!g && !count(g); // no KvK of it now (KvK3 on 07/11)
    n.onclick = () => { page.group = g; page.lp = 1; press(); draw(); };
    tabs.appendChild(n);
  }
  const q = searchBox(tr("kSearch"), page.q, (v) => { page.q = v; page.lp = 1; draw(); });
  const find = el("label", "kv-find");
  find.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  find.appendChild(q);
  ctl.classList.add("kv-ctl");
  // the search first in the row of filters (user 08/11); Current / History in the head (a phone: the first line of the controls)
  if (!state.narrow) $("dvSlot").append(seg);
  ctl.append(...(state.narrow ? [seg] : []), find, tabs, fmtBtn(draw));
  press();
  draw();
}
// The page's own scroller is moved, so no box inside it can shift
function centerCard(c) {
  const page_ = c?.closest("#dv");
  if (!page_) return;
  const r = c.getBoundingClientRect(), box = page_.getBoundingClientRect();
  page_.scrollTo({ top: page_.scrollTop + r.top - box.top - (page_.clientHeight - r.height) / 2, behavior: "smooth" });
}
function drawList(out, data) {
  setLink("kvk", { g: page.group, h: page.hist ? 1 : "" });
  out.innerHTML = "";
  const kq = page.q.replace("#", "").trim().toLowerCase();
  hitQ = kq;
  const rows = data.battles.filter((b) => inTab(page.group, b)
    && (!kq || b.kingdoms.some((k) => String(k.k).startsWith(kq)) || b.name.toLowerCase().includes(kq)));
  if (!rows.length) { out.appendChild(el("p", "hint mut", tr(page.hist && !data.battles.length ? "kHistNone" : "kvkNone"))); return; }
  const seasons = new Map();
  for (const b of rows) { if (!seasons.has(b.seasonName)) seasons.set(b.seasonName, []); seasons.get(b.seasonName).push(b); }
  for (const [name, list] of seasons) {
    list.sort((x, y) => y.open - x.open || x.id - y.id);
    const open = page.opened.has(name) || !!kq; // a search shows its KvKs
    const sec = el("section", "kv-sec"), head = el("div", "kv-sec-h");
    const season = list[0].season, group = groupLabel(list[0].group);
    setArt(sec, season);
    head.setAttribute("role", "button");
    head.tabIndex = 0;
    head.setAttribute("aria-expanded", String(open));
    const t = el("div", "kv-sec-t"), chev = el("span", "kv-chev");
    chev.appendChild(el("i", open ? "kv-arrow on" : "kv-arrow"));
    t.append(el("h3", "", seasonTitle(season) || name), el("span", "kv-count", String(list.length)), chev);
    // Opened in place, so the height can animate; a season's cards are made the first time it opens
    const body = el("div", "kv-body"), inner = el("div", "kv-body-in");
    body.appendChild(inner);
    const fill = () => {
      if (inner.firstChild) return;
      const grid = el("div", "kv-grid");
      grid.append(...list.map(card));
      inner.appendChild(grid);
    };
    const show = (on, animate = true) => {
      if (on) { page.opened.add(name); fill(); } else page.opened.delete(name);
      const from = body.offsetHeight; // from where it is now: a second click mid-way does not jump
      body.getAnimations().forEach((a) => a.cancel());
      if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) body.animate({ height: [from + "px", (on ? inner.offsetHeight : 0) + "px"] }, { duration: 280, easing: "ease" });
      sec.classList.toggle("open", on);
      head.setAttribute("aria-expanded", String(on));
      chev.firstChild.classList.toggle("on", on);
    };
    const toggle = () => show(!sec.classList.contains("open"));
    head.onclick = toggle;
    head.onkeydown = (e) => { if (e.target === head && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(); } };
    const jump = el("div", "kv-jump");
    for (const b of list) {
      const j = el("button", (b.live ? "" : "soon") + (kq && (hitName(b) || b.kingdoms.some((k) => hitK(k.k))) ? " hit" : ""), b.name);
      j.type = "button";
      j.onclick = (e) => {
        e.stopPropagation();
        if (!sec.classList.contains("open")) show(true, false); // opened at once: an animation under the scroll is what jerked
        centerCard(document.getElementById("kv-" + b.id));
      };
      jump.appendChild(j);
    }
    head.append(t, el("small", "kv-sec-s", list[0].group === name ? group : `${group} · ${state.lang === "vi" ? name.replace("SoS", "MGXĐ") : name}`), jump);
    sec.append(head, body);
    if (open) { fill(); sec.classList.add("open"); }
    out.appendChild(sec);
  }
}

// ---- one battle ----
const note = (text) => el("p", "kv-note", text);
const kingdomRow = (b, k) => ({ ...k, ...(b.sums?.[k.k] || {}), _cls: "kv-kd" });
const rankMark = (r) => el("b", r.rank === 1 ? "kv-rk top" : "kv-rk", r.rank ? "#" + r.rank : "–");
// ---- the camps: each with its total, opened to its kingdoms; or all kingdoms in one list ----
// cur: the kingdom the Kingdom page shows (its KvK info): its line and its camp's framed in gold, and no camp places
// (#1, #2) there; 0 on the KvK page
function drawCamps(box, b, cur = 0) {
  box.innerHTML = "";
  const groups = (b.camps || []).map((c) => ({ ...c, list: b.kingdoms.filter((k) => k.camp === c.camp), _cls: "kv-total" + (cur && b.kingdoms.some((k) => k.camp === c.camp && k.k === cur) ? " kv-cur" : "") })), grouped = page.grouped && groups.some((c) => c.camp);
  const kingdoms = b.kingdoms.map((k) => { const r = kingdomRow(b, k); if (cur && k.k === cur) r._cls += " kv-cur"; return r; });
  const scale = grouped ? groups : kingdoms;
  const cols = [
    { key: "name", label: grouped && !state.narrow ? `${tr("kCamp")} / ${tr("cKingdom")}` : grouped ? tr("kCamp") : tr("cKingdom"), left: true, tip: () => "", w: state.narrow ? 128 : 190, get: (r) => (r.list ? r.camp : r.k), node: (r) => {
      if (!r.list) { const d = el("span", "kv-kname"); d.append(kingdomChip(r)); if (r.camp) d.append(el("small", "mut", `${tr("kCamp")} ${r.camp}`)); return d; }
      const d = el("span", "kv-camp-n");
      const top = el("span", "kv-camp-t"), chips = el("span", "kv-chips");
      // a phone: the place on the camp's line, without the kingdom count, to leave the screen to the figures
      if (state.narrow) top.append(...(cur ? [] : [rankMark(r)]), el("b", "", `${tr("kCamp")} ${r.camp}`));
      else top.append(el("b", "", `${tr("kCamp")} ${r.camp}`), el("small", "mut", `${r.list.length} KD`));
      chips.append(...r.list.map(kingdomChip));
      const text = el("span", "kv-camp-s");
      text.append(top, chips);
      d.append(el("i", page.open.has(r.camp) ? "kv-arrow on" : "kv-arrow"));
      if (!state.narrow && !cur) d.append(rankMark(r));
      d.append(text);
      return d;
    } },
    { key: "players", label: tr("cPlayers"), get: (r) => r.players, text: (r) => fullNum(r.players), tip: () => "" },
    ...metricCols([["power", "cPower"], ["powerMax", "cPowerMax"], ...METRICS], scale), tradesCol(),
  ];
  KS.ui.addFocus(cols, [...kingdoms, ...groups]); // the kingdoms' and camps' merits by unit type, from the KvK file
  const col = cols.find((c) => c.key === page.kSort.key) || cols[3];
  const sorted = (rows) => sortRows(rows, col.get, page.kSort.dir);
  let rows;
  if (grouped) {
    rows = [];
    for (const g of sorted(groups)) {
      rows.push(g);
      if (page.open.has(g.camp)) rows.push(...sorted(kingdoms.filter((k) => k.camp === g.camp)));
    }
  } else rows = sorted(kingdoms);
  cols.all = [...kingdoms, ...(grouped ? groups : [])]; // opening a camp moves no column either
  box.appendChild(table(cols, rows, { key: col.key, dir: page.kSort.dir }, (k) => { page.kSort = nextSort(page.kSort, k); drawCamps(box, b, cur); }, (r) => {
    if (r.list) { page.open.has(r.camp) ? page.open.delete(r.camp) : page.open.add(r.camp); drawCamps(box, b, cur); }
  }));
}

// ---- the players of one camp or kingdom: a menu in the table's bar ----
function setFilter(ks) {
  state.kOnly = ks ? new Set(ks) : null;
  KS.repick();
}
// the menu of a KvK's camps and kingdoms: on(kingdoms or null for all, label)
function campPicker(b, label, on) {
  const wrap = el("div", "vpick"), btn = el("button", "btn kv-pick"), pop = el("div", "pop kv-pop");
  btn.type = "button"; btn.append(el("span", "", label)); pop.hidden = true;
  const outside = (e) => { if (!wrap.contains(e.target)) close(); };
  const close = () => { pop.hidden = true; document.removeEventListener("pointerdown", outside); };
  const pick = (ks, text) => { btn.firstChild.textContent = text; close(); on(ks, text); };
  const line = (label, ks, right) => {
    const r = el("button", "kv-opt");
    r.type = "button";
    r.append(el("b", "", label));
    if (right) r.append(right);
    r.onclick = () => pick(ks, label);
    return r;
  };
  pop.appendChild(line(tr("kAllCamps"), null));
  for (const [camp, list] of campsOf(b)) {
    const ours = list.filter((k) => !k.other);
    if (!ours.length) continue;
    if (camp) pop.appendChild(line(`${tr("kCamp")} ${camp}`, ours.map((k) => k.k), el("small", "mut", `${ours.length} KD`)));
    for (const k of ours) { const r = line(`#${k.k}`, [k.k]); r.classList.add("kv-sub"); pop.appendChild(r); }
  }
  btn.onclick = () => {
    if (!pop.hidden) { close(); return; }
    pop.hidden = false;
    document.addEventListener("pointerdown", outside);
  };
  wrap.append(btn, pop);
  return wrap;
}
function drawFilter(b) {
  $("kvkFilter")?.remove();
  const wrap = campPicker(b, tr("kAllCamps"), (ks) => setFilter(ks));
  wrap.id = "kvkFilter";
  $("pq").closest("label").before(wrap);
  state.kOnly = null;
}

const clearArt = (node) => { node.classList.remove("has-art", "art-wide"); node.style.removeProperty("--art"); node.style.removeProperty("--art-blur"); node.style.removeProperty("--art-mid"); node.style.removeProperty("--ar"); };
const battleOf = (idx, k) => idx?.battles.find((x) => x.id === idx.kvkOf[k]);
KS.season = { battleTag, of: battleOf, filterOf, statusOf, camps: campsOf, title: seasonTitle, status: statusName, dates, progress, list: () => load("kvk/index.json"), art: (node, season) => { clearArt(node); setArt(node, season); } };
KS.onKingdomShown = async (k) => {
  // the kingdom's status; a click on it opens the ranking of every kingdom with the same status, on this one's line
  // (a status the ranking has no filter for is only text)
  let chip = $("kStatus");
  if (!chip) { chip = el("a", "k-status"); chip.id = "kStatus"; chip.hidden = true; $("cmpTags").appendChild(chip); }
  const seen = await load("kvk/index.json");
  await KS.seeds.load();
  const st = statusOf(seen, k);
  const all = state.comparing ? [state.mainK, ...state.also] : [k];
  chip.hidden = !statusName(st) || all.some((x) => seen?.kvkOf[x] !== seen?.kvkOf[k]); // kingdoms apart: no one status for them
  chip.textContent = statusName(st);
  chip.dataset.st = st ?? "";
  if (filterOf(st) == null) { chip.removeAttribute("href"); chip.removeAttribute("title"); }
  else { chip.href = `#p=rank&st=${filterOf(st)}&at=${k}`; chip.title = tr("kSeeSame").replace(/\s*→$/, ""); }
  // its seed (A-D) while it is being paired, after the number, before the status; one kingdom only
  let seed = $("kSeed");
  if (!seed) { seed = el("span", "k-seed"); seed.id = "kSeed"; seed.hidden = true; }
  chip.before(seed);
  const sd = all.length === 1 ? await KS.seeds.of(k) : 0;
  seed.hidden = !sd;
  seed.dataset.s = sd || "";
  seed.textContent = sd ? "Seed " + "ABCD"[sd - 1] : "";
  const box = $("kCamps"), idx = await load("kvk/index.json");
  const ks = state.comparing ? [state.mainK, ...state.also] : [k];
  // kingdoms apart have no camps to share: shown only when all of them are in the one KvK
  const one = battleOf(idx, k);
  const list = !state.kvk && one && ks.every((x) => idx.kvkOf[x] === one.id) ? [one] : [];
  const of = state.lang + k + list.map((x) => x.id).join(); // a new language or kingdom draws them again (its top players)
  if (box.dataset.of === of) return;
  box.dataset.of = of;
  box.innerHTML = "";
  box.hidden = !list.length;
  for (const b of list) box.appendChild(campsPanel(b, k));
};

// ---- the camps of a KvK, on its page and under the cards of a kingdom in it ----
// On the Kingdom page (info = the kingdom shown) it sits in one frame titled KvK info, with that kingdom's top players under the camps and a
// way to the KvK page; both tables are the camps table's (same cells, same bars)
function campsPanel(b, info) {
  const head = el("div", "kr-head"), place = el("span", "kr-place"), end = el("div", "kr-end"), all = el("a", "kv-info-link", tr("kSeeAll")), box = el("section", "kv-panel");
  all.href = "#p=rank&m=kvk";
  head.append(el("h2", "", tr("kCamps")), place);
  if (b.from) head.append(el("span", "mut", `${b.from} → ${b.to}`));
  head.append(end);
  if (b.rank) {
    place.title = tr("kRankTip");
    place.append(el("b", "kr-main", "#" + b.rank), el("span", "mut", tr("kRankOf").replace("{n}", numFmt().format(b.ranked))),
      el("span", "kr-pill", tr("iTop").replace("{p}", numFmt(1).format((100 * b.rank) / b.ranked))));
  }
  // one table, two ways to read it: by camp (the kingdoms of a camp under it) or one line per kingdom
  const tog = el("div", "rk-seg kv-group-seg"), body = el("div");
  tog.setAttribute("role", "group"); tog.setAttribute("aria-label", tr("kGroupBy"));
  for (const [grouped, label] of [[true, tr("kByCamp")], [false, tr("kByKingdom")]]) {
    const btn = el("button", "", label);
    btn.type = "button";
    btn.onclick = () => {
      if (!!page.grouped === grouped) return;
      page.grouped = grouped; press(); drawCamps(body, b, info || 0);
    };
    btn.dataset.g = String(grouped);
    tog.appendChild(btn);
  }
  const press = () => tog.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.g === String(!!page.grouped))));
  press();
  if (b.kingdoms.some((k) => k.camp)) end.appendChild(tog);
  end.appendChild(all);
  if (!b.sums) box.appendChild(note(tr("kNotOpen")));
  const others = b.kingdoms.filter((k) => k.other).length;
  if (others) box.appendChild(note(tr("kOtherNote").replace("{n}", others).replace("{m}", b.kingdoms.length).replace("{top}", b.crossTop ?? 600)));
  box.appendChild(body);
  drawCamps(body, b, info || 0);
  if (!info) { const wrap = el("div"); wrap.append(head, box); return wrap; }
  // first the KvK's place among all (and the way to all of them), then its info over the camps table (and the way to its page);
  // the ways out at the end of their lines, the Ungroup switch right after the dates
  const frame = el("section", "kv-info"), title = el("div", "kv-info-h"), info_ = el("div", "kr-head"), more = el("a", "kv-info-link kv-info-end", tr("kMore"));
  more.href = "#" + kvkLink(b);
  all.className = "kv-info-link kv-info-end";
  title.append(el("h2", "", tr("kCamps")), place, all);
  info_.append(el("h2", "", tr("kInfo")));
  if (b.from) info_.append(el("span", "mut", `${b.from} → ${b.to}`));
  if (b.kingdoms.some((k) => k.camp)) info_.append(tog);
  info_.append(more);
  frame.append(title, info_, box);
  const mine = b.top?.[info] || [];
  if (mine.length) {
    const topHead = el("div", "kr-head"), topBox = el("section", "kv-panel"), topBody = el("div");
    topHead.append(el("h2", "", tr("kTopPlayers")), el("span", "mut", tr("kTopHint").replace("{n}", mine.length).replace("{k}", info)));
    topBox.appendChild(topBody);
    drawTop(topBody, mine);
    frame.append(topHead, topBox);
  }
  return frame;
}
// a figure now and its change since the KvK opened: the Kingdom table's cell while comparing
function changeCell(now, d) {
  if (d === now) return el("span", "", fullNum(now)); // counted from 0 (merits): the change is the value, a plain cell
  const c = el("span", "d3");
  if (d) c.append(el("span", "d-d " + (d > 0 ? "hi" : "lo"), (d > 0 ? "↑ " : "↓ ") + fullNum(Math.abs(d))));
  else c.append(el("span", "d-d", "→ 0"));
  c.append(el("span", "d-b", fullNum(now)));
  return c;
}
// the KvK's top players, in the camps table's columns: each figure with its bar (of the value now) and its change
function drawTop(box, list) {
  box.innerHTML = "";
  const dKey = (k) => "d" + k[0].toUpperCase() + k.slice(1);
  // the KvK info table's columns: power, max power, the fights, then the merits by unit type; unit focus last (addFocus)
  const bars = metricCols([["power", "cPower"], ["powerMax", "cPowerMax"], ...METRICS], list)
    // ordered by the change since the KvK opened; the bar is its size, rise or fall alike, as everywhere a change is shown
    .map((c) => ({ ...c, get: (r) => r[dKey(c.key)], bar: (r) => Math.abs(r[dKey(c.key)] ?? 0), max: list.reduce((m, r) => Math.max(m, Math.abs(r[dKey(c.key)] ?? 0)), 0),
      node: (r) => changeCell(r[c.key], r[dKey(c.key)]), tip: (r) => `${c.label}: ${fullNum(r[c.key])}` }));
  const cols = [
    { key: "name", label: tr("cName"), left: true, tip: () => "", w: state.narrow ? 150 : 170, get: (r) => r.name, node: (r) => {
      const d = el("span", "kv-kname");
      const who = el("span", "who"); // no place badge (#1, #2…): the order is the place
      who.append(el("b", "", r.name), el("small", "", String(r.id))); // all of one kingdom: its number is in the line above the table
      KS.playerLink(who, r.id, r.k, r.name);
      d.append(who);
      return d;
    } },
    ...bars, tradesCol(), // no alliance column, as the KvK info table
  ];
  KS.ui.addFocus(cols, list);
  const col = cols.find((c) => c.key === page.topSort.key) || cols.find((c) => c.key === "merits");
  const rows = sortRows(list.map((r) => ({ ...r })), col.get, page.topSort.dir);
  rows.forEach((r, i) => { r._i = i + 1; });
  cols.all = rows;
  box.appendChild(table(cols, rows, page.topSort, (k) => { page.topSort = nextSort(page.topSort, k); drawTop(box, list); }, (r) => { location.hash = "k=" + r.k; }));
}

// the Kingdom page's phases under the bar, each where it starts: pushed right off the one before and back left off the
// one after or the end; no room (a phone): first the days of the phases not going on go, then every day, then the names
// of the phases not going on (their dot stays, its title says it); only then the line wraps. Over the bar, what is left
// of the phase going on, centred on the now mark and kept inside the bar's ends
function placePhases(legend, nowAt, over = "") {
  const head = legend.closest(".kv-prog-h"), top = head.parentNode.querySelector(".kv-at-top");
  const cur = [...legend.children].find((x) => x.dataset.left), text = cur?.dataset.left || over; // over: "Đã kết thúc" at the end
  const tip = top && text ? el("span", "kv-ph-left", text) : null;
  if (top) top.replaceChildren(...(tip ? [tip] : []));
  const lay = () => {
    const W = head.clientWidth, items = [...legend.children], GAP = 14;
    if (!W) return;
    if (tip) tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, nowAt * W - tip.offsetWidth / 2)) + "px";
    for (const tight of [0, 1, 2, 3]) {
      for (const n of [1, 2, 3]) head.classList.toggle("tight" + n, tight >= n);
      head.classList.remove("wrap");
      const w = items.map((x) => x.offsetWidth), x = items.map((it) => Math.max(0, Number(it.dataset.at) * W));
      for (let i = 1; i < x.length; i++) x[i] = Math.max(x[i], x[i - 1] + w[i - 1] + GAP);
      x[x.length - 1] = Math.min(x[x.length - 1], W - w[w.length - 1]);
      for (let i = x.length - 2; i >= 0; i--) x[i] = Math.min(x[i], x[i + 1] - GAP - w[i]);
      if (x[0] >= 0) { items.forEach((it, i) => (it.style.left = x[i] + "px")); return; }
    }
    head.classList.add("wrap");
    items.forEach((it) => (it.style.left = ""));
  };
  lay();
  if (!head._lay) { head._lay = new ResizeObserver(lay); head._lay.observe(head); }
}

// ---- War history: every fight of the map (kvk_battles_export.py), the live ones first ----
const utcTime = (s) => { const t = new Date(s * 1000).toISOString(); return `${t.slice(8, 10)}/${t.slice(5, 7)} ${t.slice(11, 16)}`; };
function lasted(s) {
  const m = Math.max(0, Math.round(s / 60));
  if (m < 60) return tr("kMin").replace("{n}", m);
  if (m < 48 * 60 && m % 60 === 0) return tr("kHourOnly").replace("{h}", m / 60);
  if (m < 48 * 60) return tr("kHour").replace("{h}", Math.floor(m / 60)).replace("{m}", m % 60);
  return tr("kDay").replace("{d}", Math.floor(m / 1440)).replace("{h}", Math.floor((m % 1440) / 60));
}
const badge = (cls, text, tip) => { const b = el("span", "kv-badge " + cls, text); if (tip) b.title = tip; return b; };
const pct = (a, b) => (b ? numFmt(a / b >= 0.1 ? 0 : 1).format((100 * a) / b) : "0");
// a kingdom chip of a fight's player or alliance, a dash when our scans do not know it
const kdOf = (k) => { if (k) return el("span", "kd", "#" + k); const d = el("span", "kd kv-war-unk", "?"); d.title = tr("kWarUnknownK"); return d; };
function allianceChips(list, max) {
  const d = el("span", "kv-war-as");
  for (const a of list.slice(0, max)) { const c = el("span", "kv-war-a", a.abbr || "–"); c.title = a.name; d.appendChild(c); }
  if (list.length > max) d.appendChild(el("small", "mut", `+${list.length - max}`));
  return d;
}
function stat(label, value) {
  const s = el("div", "kv-war-stat");
  s.append(el("small", "", label), el("b", "", value));
  return s;
}
function warDetail(r, crawled) {
  const box = el("div", "kv-war-det"), head = el("div", "kv-war-stats");
  head.append(stat(tr("kWarStart"), utcTime(r.start)), stat(tr("kWarEnd"), r.end ? utcTime(r.end) : tr("kWarLive")), stat(tr("kWarDur"), lasted((r.end || crawled) - r.start)),
    stat(tr("kWarPeople"), numFmt().format(r.fights)), stat(tr("cMerits"), numFmt().format(r.merits)));
  const topSum = r.top.reduce((s, p) => s + p.merits, 0);
  const share = el("div", "kv-war-share"), bar = el("div", "kv-prog thin");
  bar.appendChild(el("i")).style.width = Math.min(100, r.merits ? (100 * topSum) / r.merits : 0) + "%";
  share.append(el("span", "mut", tr("kWarShare").replace("{p}", pct(topSum, r.merits))), bar);
  const cols = el("div", "kv-war-cols"), top = el("div", "kv-war-col"), as = el("div", "kv-war-col");
  top.appendChild(el("h4", "", tr("kWarTop10")));
  const ol = el("ol", "kv-war-top"), best = r.top[0]?.merits || 0;
  r.top.forEach((p, i) => {
    const li = el("li", i < 3 ? "p" + (i + 1) : ""), who = el("div", "kv-war-who"), line = el("div", "kv-war-line"), fill = el("div", "kv-war-bar");
    li.title = `ID ${p.id}`;
    line.append(KS.playerLink(el("b", "kv-war-pn", p.name), p.id, p.k, p.name));
    if (p.abbr) line.append(el("span", "kv-war-tag", `[${p.abbr}]`));
    line.append(kdOf(p.k));
    fill.appendChild(el("i")).style.width = (best ? (100 * p.merits) / best : 0) + "%";
    who.append(line, fill);
    const n = el("div", "kv-war-n");
    n.append(el("b", "", num(p.merits)), el("small", "mut", tr("kWarOfFight").replace("{p}", pct(p.merits, r.merits))));
    li.append(el("span", "kv-war-medal", String(i + 1)), who, n);
    ol.appendChild(li);
  });
  top.append(ol, el("p", "kv-war-foot mut", tr("kWarNowAs")));
  as.appendChild(el("h4", "", `${tr("kWarAlliances")} (${r.alliances.length})`));
  const legions = new Map(); // the alliances of one legion together, the legion of most first
  for (const a of r.alliances) { const k = a.legion || ""; if (!legions.has(k)) legions.set(k, []); legions.get(k).push(a); }
  for (const [legion, list] of [...legions].sort((x, y) => (!x[0]) - (!y[0]) || y[1].length - x[1].length)) {
    const g = el("div", "kv-war-legion");
    g.appendChild(el("h5", "", legion ? tr("kWarLegion").replace("{n}", legion) : tr("kWarNoLegion")));
    for (const a of list) {
      const row = el("div", "kv-war-al");
      row.append(el("b", "", a.abbr || "–"), el("span", "kv-war-aln", a.name), kdOf(a.k));
      g.appendChild(row);
    }
    as.appendChild(g);
  }
  cols.append(top, as);
  box.append(head, share, cols);
  return box;
}
// the filters over the fights: [key, label, test]; real fights before the merits trades
const WAR_FILTERS = [["all", "kAll", () => true], ["live", "kWarLive", (r) => r.live], ["real", "kWarReal", (r) => !r.trade], ["trade", "kWarTrade", (r) => r.trade]];
const SEARCH_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 10.5 14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
// the kingdoms of a fight, a box per camp of the KvK (as on the KvK ranking), the unknown ones apart
function campCell(ks, campOf) {
  const d = el("span", "rk-kds kv-war-kds"), camps = new Map();
  for (const k of ks) { const c = campOf.get(k) ?? 0; if (!camps.has(c)) camps.set(c, []); camps.get(c).push(k); }
  for (const [camp, list] of [...camps].sort((x, y) => x[0] - y[0])) {
    const box = d.appendChild(el("span", "rk-camp"));
    box.title = camp ? `${tr("kCamp")} ${camp}` : "";
    box.append(...list.map(kdOf));
    box.style.gridTemplateColumns = `repeat(${Math.ceil(list.length / Math.ceil(list.length / 3))}, auto)`;
  }
  if (!ks.length) d.append(kdOf(null));
  return d;
}
// the controls under a table bar: the filter buttons, the kingdom menu, the search
function warControls(out, b, { filters, current, count, onFilter, kingdom, onKingdom, q, onSearch }) {
  const ctl = el("div", "kv-war-ctl");
  if (filters) {
    const seg = el("div", "rk-seg");
    for (const [key, label, f] of filters) {
      const btn = el("button", "", tr(label));
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(current === key));
      btn.append(el("small", "", " " + count(f)));
      btn.onclick = () => onFilter(key);
      seg.appendChild(btn);
    }
    ctl.appendChild(seg);
  }
  const pick = campPicker(b, kingdom?.label || tr("kAllCamps"), (ks, label) => onKingdom(ks ? { ks, label } : null));
  const find = el("label", "kv-find");
  find.innerHTML = SEARCH_ICON;
  find.appendChild(searchBox(tr("kWarSearch"), q, (v) => { onSearch(v); out.querySelector(".kv-war-ctl input")?.focus(); }));
  ctl.append(pick, find);
  out.appendChild(ctl);
}
const crawlMeta = (data, n, key) => { const t = data.crawled.slice(0, 16); return tr(key).replace("{n}", numFmt().format(n)).replace("{t}", `${t.slice(8, 10)}/${t.slice(5, 7)} ${t.slice(11, 16)}`); };
const pageRows = (rows, p) => { const size = KS.ui.pageSize(); return size ? rows.slice((p - 1) * size, p * size) : rows; };
const lastPage = (rows) => { const size = KS.ui.pageSize(); return size ? Math.max(1, Math.ceil(rows.length / size)) : 1; };

function drawWarTable(out, data, b) {
  out.innerHTML = "";
  const crawled = Date.parse(data.crawled) / 1000, campOf = new Map(b.kingdoms.map((k) => [k.k, k.camp]));
  const q = page.wq.toLowerCase().replace(/^#/, "");
  const match = (r) => (!page.wk || r.kingdoms.some((k) => page.wk.ks.includes(k))) && (!q || String(r.i) === q || r.alliances.some((a) => a.abbr.toLowerCase().includes(q) || a.name.toLowerCase().includes(q))
    || r.top.some((p) => p.name.toLowerCase().includes(q) || String(p.id) === q));
  // a fight in progress has no end yet: it has lasted until the crawl
  const all = data.fights.map((r) => ({ ...r, dur: (r.end || crawled) - r.start, topName: r.top[0]?.name ?? "" }));
  const cols = [
    { key: "#", label: "#", get: (r) => r.i, text: (r) => "#" + r.i, cls: () => "mut", tip: () => "" },
    { key: "name", label: tr("kWarFight"), left: true, w: state.narrow ? 140 : 190, get: (r) => r.start, nosort: true, node: (r) => {
      const d = el("span", "kv-war-name"), top = el("span", "kv-war-t");
      top.append(el("b", "", `X:${r.x} Y:${r.y}`));
      if (r.live) top.append(badge("live", tr("kWarLive")));
      if (r.trade) top.append(badge("trade", tr("kWarTrade"), tr("kWarTradeTip")));
      d.append(top);
      if (r.times) d.appendChild(el("small", "", tr("kWarArea").replace("{a}", r.areas.join(", ") || "–").replace("{t}", r.times)));
      return d;
    } },
    { key: "kingdoms", label: tr("cKingdom"), nopin: true, get: (r) => r.kingdoms.length, w: state.narrow ? 170 : 260, node: (r) => campCell(r.kingdoms, campOf) },
    { key: "start", label: tr("kWarStart"), get: (r) => r.start, text: (r) => utcTime(r.start), tip: () => "" },
    { key: "end", label: tr("kWarEnd"), get: (r) => r.end || Infinity, text: (r) => (r.end ? utcTime(r.end) : "–"), tip: (r) => `${tr("kWarDur")}: ${lasted(r.dur)}` },
    { key: "alliance", label: tr("cAlliance"), get: (r) => r.alliances.length, w: state.narrow ? 140 : 200, node: (r) => allianceChips(r.alliances, state.narrow ? 2 : 4) },
    { key: "fights", label: tr("kWarPeople"), get: (r) => r.fights, text: (r) => numFmt().format(r.fights), max: all.reduce((m, r) => Math.max(m, r.fights), 0) },
    { key: "merits", label: tr("cMerits"), get: (r) => r.merits, max: all.reduce((m, r) => Math.max(m, r.merits), 0) },
    { key: "topName", label: tr("kWarTop"), nosort: true, w: 190, get: (r) => r.topName, node: (r) => {
      const p = r.top[0];
      if (!p) return el("span", "mut", "–");
      const d = el("span", "who");
      d.append(KS.playerLink(el("b", "", p.name), p.id, p.k, p.name), el("small", "", `${p.abbr ? "[" + p.abbr + "] " : ""}${p.k ? "#" + p.k + " · " : ""}${num(p.merits)}`));
      return d;
    } },
  ];
  const redraw = () => KS.keepScroll($("kvkPage"), () => drawWarTable(out, data, b));
  const col = cols.find((c) => c.key === page.wSort.key) || cols.find((c) => c.key === "start");
  const test = (WAR_FILTERS.find((f) => f[0] === page.wf) || WAR_FILTERS[0])[2];
  const found = all.filter(match);
  const sorted = sortRows(found.filter(test), col.get, page.wSort.dir);
  // the live ones on top, then the real fights, the merits trades last, each in the order picked
  const rows = [...sorted.filter((r) => r.live), ...sorted.filter((r) => !r.live && !r.trade), ...sorted.filter((r) => !r.live && r.trade)];
  const view = KS.ui.tableBar(out, { id: "war", title: tr("kTabWar"), meta: crawlMeta(data, rows.length, "kWarMeta"), cols, holder: page, prop: "wSort", redraw });
  warControls(out, b, { filters: WAR_FILTERS, current: page.wf, count: (f) => found.filter(f).length, onFilter: (k) => { page.wf = k; page.wp = 1; redraw(); },
    kingdom: page.wk, onKingdom: (k) => { page.wk = k; page.wp = 1; redraw(); }, q: page.wq, onSearch: (v) => { page.wq = v; page.wp = 1; drawWarTable(out, data, b); } });
  out.appendChild(el("p", "kv-war-hint mut", tr("kWarNote") + (data.liveKnown ? "" : " " + tr("kWarNoLive"))));
  if (!rows.length) { out.appendChild(el("p", "hint mut kv-war-hint", tr("kWarNone"))); return; }
  page.wp = Math.min(page.wp, lastPage(rows));
  const shown = pageRows(rows, page.wp);
  view.all = all;
  const tbl = table(view, shown, page.wSort, (k) => { page.wSort = nextSort(page.wSort, k); page.wp = 1; redraw(); }, (r) => {
    page.wOpen.has(r.i) ? page.wOpen.delete(r.i) : page.wOpen.add(r.i);
    KS.keepScroll($("kvkPage"), () => drawWarTable(out, data, b), true); // closed at the page's end: no jump
  });
  const trs = tbl.querySelectorAll("tbody > tr");
  shown.forEach((r, i) => {
    trs[i].classList.add("kv-war-row");
    if (r.live) trs[i].classList.add("live");
    if (r.trade) trs[i].classList.add("trade");
    if (!page.wOpen.has(r.i)) return;
    trs[i].classList.add("open");
    const line = el("tr", "kv-war-more"), td = el("td");
    td.colSpan = view.length;
    td.appendChild(warDetail(r, crawled));
    line.appendChild(td);
    trs[i].after(line);
  });
  out.appendChild(tbl);
  out.appendChild(pager(rows.length, page.wp, (n) => { page.wp = n; redraw(); }));
}

// ---- Merits trade detection: the players of the fights' top 10, by the merits they took in fights of one kingdom ----
function tradePlayers(data) {
  const by = new Map();
  for (const f of data.fights) {
    for (const p of f.top) {
      let r = by.get(p.id);
      if (!r) { r = { id: p.id, name: p.name, abbr: p.abbr, k: p.k, trade: 0, tradeN: 0, real: 0, realN: 0, best: null }; by.set(p.id, r); }
      if (f.trade) {
        r.trade += p.merits; r.tradeN += 1;
        if (!r.best || p.merits > r.best.merits) r.best = { i: f.i, merits: p.merits };
      } else { r.real += p.merits; r.realN += 1; }
    }
  }
  return [...by.values()].filter((r) => r.tradeN).map((r) => ({ ...r, share: r.trade + r.real ? r.trade / (r.trade + r.real) : 0 }));
}
// a player's merits trades, the most merits first: the fight, where, when, its kingdoms by camp, their merits
function tradeDetail(r, data, b) {
  const campOf = new Map(b.kingdoms.map((k) => [k.k, k.camp])), box = el("div", "kv-war-det kv-trade-det");
  const list = data.fights.filter((f) => f.trade).map((f) => [f, f.top.find((p) => p.id === r.id)]).filter(([, p]) => p).sort((x, y) => y[1].merits - x[1].merits);
  const head = el("div", "kv-trade-h");
  head.appendChild(el("h4", "", tr("kTradeFightsOf").replace("{n}", r.name)));
  const go = el("button", "btn", tr("kTradeOpenWar"));
  go.type = "button";
  go.onclick = () => { page.wq = String(r.id); page.wf = "trade"; page.wk = null; page.wp = 1; page.tab = "war"; KS.onKvkTab?.(); };
  head.appendChild(go);
  const ol = el("ol", "kv-trade-list");
  for (const [f, p] of list) {
    const li = el("li"), where = el("span", "kv-trade-w");
    where.append(el("b", "", "#" + f.i), el("span", "", `X:${f.x} Y:${f.y}`));
    const n = el("span", "kv-trade-n");
    n.append(el("b", "", num(p.merits)), el("small", "mut", tr("kWarOfFight").replace("{p}", pct(p.merits, f.merits))));
    li.append(where, el("span", "mut kv-trade-t", utcTime(f.start)), campCell(f.kingdoms, campOf), n);
    ol.appendChild(li);
  }
  box.append(head, ol);
  return box;
}
function drawTradeTable(out, data, b) {
  out.innerHTML = "";
  const all = tradePlayers(data);
  const q = page.tq.toLowerCase().replace(/^#/, "");
  const rows0 = all.filter((r) => (!page.tk || page.tk.ks.includes(r.k)) && (!q || r.name.toLowerCase().includes(q) || String(r.id) === q || (r.abbr || "").toLowerCase().includes(q)));
  const cols = [
    { key: "#", label: "#", nosort: true, text: (r) => String(r._i), cls: () => "mut" },
    { key: "name", label: tr("cName"), left: true, w: state.narrow ? 130 : 190, get: (r) => r.name, node: (r) => { const d = el("span", "who"); d.append(el("b", "", r.name), el("small", "", String(r.id))); return KS.playerLink(d, r.id, r.k, r.name); } },
    { key: "kingdom", label: tr("cKingdom"), nopin: true, get: (r) => r.k, node: (r) => kdOf(r.k) },
    { key: "alliance", label: tr("cAlliance"), get: (r) => r.abbr, node: (r) => (r.abbr ? KS.allianceChip(r.abbr) : el("span", "mut", "–")) },
    { key: "trade", label: tr("kTradeMerits"), get: (r) => r.trade, max: all.reduce((m, r) => Math.max(m, r.trade), 0) },
    { key: "tradeN", label: tr("kTradeFights"), get: (r) => r.tradeN, text: (r) => String(r.tradeN) },
    { key: "real", label: tr("kRealMerits"), get: (r) => r.real, max: all.reduce((m, r) => Math.max(m, r.real), 0) },
    { key: "realN", label: tr("kRealFights"), get: (r) => r.realN, text: (r) => String(r.realN) },
    { key: "share", label: tr("kTradeShare"), get: (r) => r.share, text: (r) => numFmt(0).format(100 * r.share) + "%", tip: () => tr("kTradeShareTip") },
    { key: "best", label: tr("kTradeBest"), nosort: true, get: (r) => r.best?.i, text: (r) => (r.best ? `#${r.best.i} · ${num(r.best.merits)}` : "–") },
  ];
  const redraw = () => KS.keepScroll($("kvkPage"), () => drawTradeTable(out, data, b));
  const col = cols.find((c) => c.key === page.tSort.key) || cols.find((c) => c.key === "trade");
  const rows = sortRows(rows0, col.get, page.tSort.dir);
  rows.forEach((r, i) => { r._i = i + 1; });
  const view = KS.ui.tableBar(out, { id: "wartrade", title: tr("kTabTrade"), meta: crawlMeta(data, rows.length, "kTradeMeta"), cols, holder: page, prop: "tSort", redraw });
  warControls(out, b, { kingdom: page.tk, onKingdom: (k) => { page.tk = k; page.tp = 1; redraw(); }, q: page.tq, onSearch: (v) => { page.tq = v; page.tp = 1; drawTradeTable(out, data, b); } });
  out.appendChild(el("p", "kv-war-hint mut", tr("kTradeNote")));
  if (!rows.length) { out.appendChild(el("p", "hint mut kv-war-hint", tr("kWarNone"))); return; }
  page.tp = Math.min(page.tp, lastPage(rows));
  view.all = rows;
  // a player opens their merits trades under the row, where they are (the War history is a button away)
  const shown = pageRows(rows, page.tp);
  const tbl = table(view, shown, page.tSort, (k) => { page.tSort = nextSort(page.tSort, k); page.tp = 1; redraw(); }, (r) => {
    page.tOpen.has(r.id) ? page.tOpen.delete(r.id) : page.tOpen.add(r.id);
    KS.keepScroll($("kvkPage"), () => drawTradeTable(out, data, b), true);
  });
  const trs = tbl.querySelectorAll("tbody > tr");
  shown.forEach((r, i) => {
    trs[i].classList.add("kv-war-row");
    if (!page.tOpen.has(r.id)) return;
    trs[i].classList.add("open");
    const line = el("tr", "kv-war-more"), td = el("td");
    td.colSpan = view.length;
    td.appendChild(tradeDetail(r, data, b));
    line.appendChild(td);
    trs[i].after(line);
  });
  out.appendChild(tbl);
  out.appendChild(pager(rows.length, page.tp, (n) => { page.tp = n; redraw(); }));
}

async function drawWar(wrap, b) {
  const data = await load(`kvk/battles/${b.id}.json`);
  wrap.innerHTML = "";
  wrap.style.minHeight = ""; // a tab of its own: no height held from the other one
  if (!data) { wrap.appendChild(note(tr("kNoData"))); return; }
  if (page.tab === "trade") drawTradeTable(wrap, data, b);
  else drawWarTable(wrap, data, b);
}
const TABS = ["ov", "war", "trade"];
KS.kvkTab = () => (page.tab !== "ov" ? "&tab=" + page.tab : ""); // the link of a KvK: its tab
function tabs(b, ov, war) {
  const nav = el("nav", "rk-seg kv-tabs"); // one of three views: the tabs look (ink pill), not the filter pills
  const press = () => nav.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.t === page.tab)));
  for (const [t, label, n] of [["ov", tr("kTabOverview")], ["war", tr("kTabWar"), b.wars], ["trade", tr("kTabTrade")]]) {
    const btn = el("button");
    btn.type = "button"; btn.dataset.t = t;
    btn.append(label);
    if (n) btn.append(" ", el("small", "", String(n)));
    btn.onclick = () => { page.tab = t; press(); showTab(b, ov, war); KS.setHash(); };
    nav.appendChild(btn);
  }
  KS.onKvkTab = () => { press(); showTab(b, ov, war); KS.setHash(); $("kvkWar")?.scrollIntoView({ block: "start" }); };
  press();
  return nav;
}
function showTab(b, ov, war) {
  const on = page.tab !== "ov" && !!b.wars;
  $("kvkPage").classList.toggle("kv-war-on", on); // the Kingdom table and its bar step aside
  ov.hidden = on;
  war.hidden = !on;
  if (on) drawWar(war, b);
}

// ---- above the Kingdom table, when it shows a KvK ----
let slotOf = "";
async function drawSlot() {
  const slot = $("kvkSlot");
  if (!state.kvk) {
    slot.innerHTML = ""; slotOf = "";
    $("kvkBack").replaceChildren();
    $("kvkPage").classList.remove("kv-war-on");
    $("kvkWar")?.remove();
    $("kvkFilter")?.remove();
    if (state.kOnly) { state.kOnly = null; KS.repick(); }
    return;
  }
  if (slotOf === state.kvk + state.lang) return;
  const idx = await load("kvk/index.json");
  const b = idx?.battles.find((x) => x.id === state.kvk);
  if (!b) { // an old or mistyped link: say so, and the way back to the list
    slotOf = state.kvk + state.lang;
    const back = el("a", "btn kv-back", tr("kBack")); back.href = "#p=kvk";
    $("kvkBack").replaceChildren(back); // the way back to the list sits in the header, beside the page's title
    slot.replaceChildren(el("p", "kv-note", tr("kNotFound")));
    return;
  }
  if (slotOf && state.kOnly) { state.kOnly = null; KS.repick(); } // the filter menu is drawn anew, on "all"
  slotOf = b.id + state.lang;
  slot.innerHTML = "";
  const back = el("a", "btn kv-back", tr("kBack"));
  back.href = page.group ? `#p=kvk&g=${page.group}` : "#p=kvk";
  $("kvkBack").replaceChildren(back); // the way back to the list sits in the header, beside the page's title
  slot.append(hero(b));
  const ov = campsPanel(b), war = el("div", "dv-out kv-war-out");
  war.id = "kvkWar";
  // the tab of the link (#kvk=<id>&tab=war|trade), else the Overview
  const asked = new URLSearchParams(location.hash.slice(1)).get("tab");
  page.tab = b.wars && TABS.includes(asked) ? asked : "ov";
  if (b.wars) slot.appendChild(tabs(b, ov, war));
  drawFilter(b);
  slot.appendChild(ov);
  $("kvkWar")?.remove();
  $("kvkPage").appendChild(war); // the width of the players table: edge to edge, under the KvK top
  showTab(b, ov, war);
}
KS.onKvk = drawSlot;

async function show() {
  const hp = new URLSearchParams(location.hash.slice(1));
  if (hp.get("p") === "kvk" && hp.has("g")) page.group = hp.get("g");
  if (hp.get("p") === "kvk") page.hist = hp.get("h") === "1";
  const id = hp.get("p") === "kvk" ? Number(hp.get("b")) : 0;
  if (id) { // an older link
    const b = (await load("kvk/index.json"))?.battles.find((x) => x.id === id);
    if (b) { location.hash = kvkLink(b); return; }
  }
  drawSlot();
  return showList();
}
KS.pages.kvk = { title: "navKvk", desc: "descKvk", show };
})();
