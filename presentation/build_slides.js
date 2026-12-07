// 注意：簡報備忘稿已在產生後改為 docs/presentation_script.md 的 7～10 分鐘講稿（以 python-pptx 寫入）。
// 若重新執行本程式，備忘稿會變回下方較長的舊版，需再次寫入新講稿。
const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require(process.env.SKILL + "/scripts/apply_theme.js");

const P = process.env.PROJ;
const FIG = (f) => path.join(P, "outputs/figures", f);
const DASH = (f) => path.join(P, "outputs/dashboard", f);
const OUT = path.join(P, "presentation/GenAI_Network_Traffic_Presentation.pptx");

const THEME = {
  name: "GenAI Traffic",
  headFontFace: "Microsoft JhengHei",
  bodyFontFace: "Microsoft JhengHei",
  colors: {
    dk1: "0F172A", lt1: "FFFFFF", dk2: "334155", lt2: "F1F5F9",
    accent1: "2563EB", accent2: "F59E0B", accent3: "0F9D8A", accent4: "C2410C",
    accent5: "64748B", accent6: "3B6FD8", hlink: "2563EB", folHlink: "6D28D9",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "生成式 AI 應用程式之網路流量特徵與通訊效能視覺化分析";
pres.subject = "資料分析（一）期末專題";
const C = pres.SchemeColor;

// ── Layouts ───────────────────────────────────────────────
pres.defineSlideMaster({
  title: "DARK",
  background: { color: HEX.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.45, w: 8.8, h: 0.8, fontSize: 30, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  margin: [0.5, 0.5, 0.5, 0.5],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.7, fontSize: 28, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "MIRAGE-GenAI-2025｜資料分析（一）期末專題", options: { x: 0.5, y: 5.25, w: 6, h: 0.25, fontSize: 10, color: C.accent5, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontSize: 10, color: C.accent5, align: "right" },
});

// ── helpers ───────────────────────────────────────────────
const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, ...o });
function card(s, x, y, w, h, fill, name) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: fill }, objectName: name });
}
function num(s, x, y, n, color) {
  s.addShape(pres.shapes.OVAL, { x, y, w: 0.42, h: 0.42, fill: { color }, line: { color }, objectName: `badge-${n}` });
  T(s, String(n), { x, y, w: 0.42, h: 0.42, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
}
function stat(s, x, y, w, big, label, color, name) {
  T(s, big, { x, y, w, h: 0.7, fontSize: 40, bold: true, color, objectName: name });
  T(s, label, { x, y: y + 0.72, w, h: 0.55, fontSize: 13, color: C.text2, valign: "top" });
}
const img = (s, file, x, y, w, h, alt) => s.addImage({ path: file, x, y, w, h, altText: alt });

// 1 ── 封面 ──────────────────────────────────────────────
pres.addSection({ title: "開場" });
let s = pres.addSlide({ masterName: "DARK", sectionTitle: "開場" });
s.addText("生成式 AI 應用程式之網路流量特徵\n與通訊效能視覺化分析", { placeholder: "title", y: 1.2, h: 1.5, fontSize: 32 });
T(s, "以 MIRAGE-GenAI-2025 公開資料集分析 ChatGPT、Copilot、Gemini 的網路流量", { x: 0.6, y: 1.95, w: 8.8, h: 0.4, fontSize: 16, color: "CBD5E1" });
["ChatGPT", "Copilot", "Gemini"].forEach((a, i) => {
  const col = [HEX.accent3, HEX.accent6, "E08A1E"][i];
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6 + i * 1.45, y: 2.6, w: 1.3, h: 0.42, rectRadius: 0.21, fill: { color: col }, line: { color: col }, objectName: `pill-${a}` });
  T(s, a, { x: 0.6 + i * 1.45, y: 2.6, w: 1.3, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
});
T(s, "淡江大學資訊工程學系｜資料分析（一）期末專題\n報告人：＿＿＿＿＿＿　學號：＿＿＿＿＿＿", { x: 0.6, y: 4.35, w: 8.8, h: 0.7, fontSize: 13, color: "94A3B8", paraSpaceAfter: 4 });
s.addNotes(`（約 30 秒）
大家好，我的期末專題題目是「生成式 AI 應用程式之網路流量特徵與通訊效能視覺化分析」。
我使用的是一份公開的學術資料集 MIRAGE-GenAI-2025，裡面記錄了 ChatGPT、Copilot、Gemini 三個 Android App 實際使用時的網路流量。
資料不是我自己收集的，我負責的是資料清理、統計分析、視覺化和互動式儀表板。`);

// 2 ── 動機與 RQ ─────────────────────────────────────────
pres.addSection({ title: "研究設計" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "研究設計" });
s.addText("研究動機與四個研究問題", { placeholder: "title" });
card(s, 0.5, 1.2, 3.0, 3.75, HEX.lt2, "motivation-card");
T(s, "為什麼研究這個？", { x: 0.75, y: 1.4, w: 2.5, h: 0.4, fontSize: 18, bold: true, color: C.text1 });
T(s, [
  { text: "生成式 AI App 已是每天使用的工具", options: { bullet: true, breakLine: true } },
  { text: "它們在網路上產生什麼樣的流量？", options: { bullet: true, breakLine: true } },
  { text: "結果可作為網路管理與頻寬規劃的參考", options: { bullet: true } },
], { x: 0.75, y: 1.9, w: 2.55, h: 2.4, fontSize: 14, color: C.text2, paraSpaceAfter: 10, valign: "top" });
const rqs = [
  ["RQ1　流量差異", "各 App 流量有何不同？", "中位數／平均數、長條圖", HEX.accent1],
  ["RQ2　數值分布", "流量數值如何分布？", "直方圖、箱型圖", HEX.accent3],
  ["RQ3　上傳與下載", "上傳和下載差多少？", "分組長條圖", HEX.accent2],
  ["RQ4　相關性", "哪些屬性互相相關？", "Pearson＋Spearman、熱力圖", HEX.accent4],
];
rqs.forEach(([h, q, m, col], i) => {
  const x = 3.8 + (i % 2) * 2.9, y = 1.2 + Math.floor(i / 2) * 1.9;
  card(s, x, y, 2.7, 1.75, HEX.lt2, `rq-card-${i + 1}`);
  num(s, x + 0.2, y + 0.2, i + 1, col);
  T(s, h, { x: x + 0.72, y: y + 0.2, w: 1.9, h: 0.42, fontSize: 15, bold: true, color: C.text1, valign: "middle" });
  T(s, q, { x: x + 0.2, y: y + 0.75, w: 2.35, h: 0.4, fontSize: 14, color: C.text1 });
  T(s, m, { x: x + 0.2, y: y + 1.17, w: 2.35, h: 0.35, fontSize: 12, color: C.accent5 });
});
s.addNotes(`（約 50 秒）
生成式 AI 已經是大家每天在用的工具，但很少人知道它們在網路上產生什麼樣的流量。
所以我提出四個研究問題：
RQ1，不同 App 的流量有什麼差異，用中位數和平均數比較；
RQ2，流量數值是怎麼分布的，用直方圖和箱型圖；
RQ3，上傳和下載差多少，用分組長條圖；
RQ4，哪些數值屬性互相相關，以 Pearson 為主、Spearman 為輔，用散佈圖和熱力圖呈現。`);

// 3 ── 資料與流程 ─────────────────────────────────────────
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "研究設計" });
s.addText("資料來源與處理流程", { placeholder: "title" });
img(s, FIG("00_data_pipeline.png"), 0.85, 1.05, 8.3, 3.6, "資料處理流程圖：從 Zenodo 下載 242.7 MB 的原始資料，攤平成 12,529 筆 biflow，依序篩選目標 App、exact 標籤、payload 大於 0，得到 4,062 筆、19 個欄位的 cleaned.csv");
card(s, 0.5, 4.7, 9.0, 0.45, HEX.lt2, "validation-strip");
T(s, [
  { text: "驗證：", options: { bold: true, color: C.accent3 } },
  { text: "檔案 MD5 與 Zenodo 一致；篩選後 4,062 筆與原論文 Table 1 的 6 個組別逐格相同", options: { color: C.text1 } },
], { x: 0.7, y: 4.7, w: 8.6, h: 0.45, fontSize: 13, valign: "middle" });
s.addNotes(`（約 1 分鐘）
資料來自義大利拿坡里費德里科二世大學發表在 Computer Networks 期刊的資料集，我從 Zenodo 下載，並用 MD5 確認檔案完整。
原始資料是巢狀的 JSON，我把它攤平成表格，一筆資料就是一條雙向網路連線，叫做 biflow，一開始有 12,529 筆。
但其中將近一半是 Android 系統或 Google Play 的背景流量，不是 AI App 本身，所以先排除；再排除標籤是推定的、以及完全沒有傳資料的連線。
最後得到 4,062 筆、19 個欄位，而且這個筆數和原論文 Table 1 的 6 個組別完全一樣，代表我的篩選方式和原研究團隊一致。
極端值我全部保留，因為它們是真實的大型傳輸。`);

// 4 ── RQ1 ──────────────────────────────────────────────
pres.addSection({ title: "分析結果" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "分析結果" });
s.addText("RQ1　典型連線最小的 ChatGPT，總流量卻最大", { placeholder: "title" });
img(s, FIG("02_rq1_median_vs_capture.png"), 0.5, 1.15, 6.2, 3.16, "圖 2：左圖為每條連線傳輸量中位數，Copilot 13.2 KB、Gemini 10.0 KB、ChatGPT 5.2 KB；右圖為每次約 15 分鐘擷取的總流量中位數，ChatGPT 文字 21.6 MB 遠高於其他組別");
stat(s, 7.0, 1.15, 2.5, "5.2 KB", "ChatGPT 每條連線中位數\n三個 App 中最小", C.accent3, "stat-rq1-median");
stat(s, 7.0, 2.55, 2.5, "21.6 MB", "ChatGPT 文字：每次使用總量\nCopilot 文字只有 0.7 MB", C.accent1, "stat-rq1-total");
T(s, "Kruskal-Wallis p < 0.001\nε² = 0.096（小到中等）", { x: 7.0, y: 3.9, w: 2.5, h: 0.55, fontSize: 12, color: C.accent5 });
T(s, "只看中位數或只看總量，會得到相反的結論", { x: 0.5, y: 4.5, w: 9.0, h: 0.4, fontSize: 15, bold: true, color: C.text1 });
s.addNotes(`（約 1 分鐘）
第一個問題：三個 App 的流量有什麼不同？
左圖是每一條連線的中位數，Copilot 最大，13.2 KB，ChatGPT 最小，只有 5.2 KB。
但右圖換成「每次使用約 15 分鐘」的總流量，ChatGPT 文字情境的中位數是 21.6 MB，遠遠高過 Copilot 的 0.7 MB。
原因是 ChatGPT 有大量很短的小連線，加上少數超大的連線。所以只看中位數或只看總量，會得到相反的結論。
Kruskal-Wallis 檢定顯示差異顯著，但效果量 0.096 不大，代表同一個 App 內部的差異更大。
右圖是以擷取為單位的補充分析。`);

// 5 ── RQ2 ──────────────────────────────────────────────
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "分析結果" });
s.addText("RQ2　極少數連線承載了大部分流量", { placeholder: "title" });
img(s, FIG("03_rq2_histogram_bytes.png"), 3.95, 1.15, 5.55, 3.42, "圖 3：總傳輸量直方圖（對數尺度），大部分連線集中在 5 到 20 KB，右側長尾延伸到 200 MB 以上");
card(s, 0.5, 1.15, 3.2, 3.42, HEX.lt2, "rq2-stats-card");
stat(s, 0.75, 1.3, 2.8, "64.1%", "總流量來自最大的 1% 連線\n（只有 41 條）", C.accent4, "stat-rq2-top1");
stat(s, 0.75, 2.6, 2.8, "23.7", "偏態係數\n平均數是中位數的 62 倍", C.accent1, "stat-rq2-skew");
T(s, "→ 用中位數比較、用對數尺度畫圖", { x: 0.75, y: 3.9, w: 2.85, h: 0.5, fontSize: 13, bold: true, color: C.text1 });
T(s, "極端值是真實的大型傳輸（圖片下載、長時間串流），全部保留", { x: 0.5, y: 4.65, w: 9.0, h: 0.4, fontSize: 14, color: C.text2 });
s.addNotes(`（約 1 分鐘）
第二個問題：流量數值怎麼分布？答案是極度右偏。
偏態係數 23.7，平均數是中位數的 62 倍。最大的 1% 連線，只有 41 條，就承載了 64.1% 的總流量；85% 的連線都小於 100 KB。
這也是為什麼我比較 App 時用中位數，畫圖時用對數尺度。如果用一般尺度，99% 的資料會擠在最左邊一條線上。
直方圖裡可以看到大部分連線集中在 5 到 20 KB，右邊有一條很長的尾巴。這些極端值是真實的圖片下載和長時間串流，所以我沒有刪掉。`);

// 6 ── RQ3 ──────────────────────────────────────────────
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "分析結果" });
s.addText("RQ3　總量以下載為主，但上傳不能忽略", { placeholder: "title" });
img(s, FIG("05_rq3_upload_download.png"), 0.5, 1.1, 6.6, 3.36, "圖 5：左圖為總上傳與總下載量，下載佔 ChatGPT 96.5%、Copilot 82.3%、Gemini 94.9%；右圖為單一連線上傳比例中位數，ChatGPT 約 0.55，Gemini 多模態只有 0.17");
stat(s, 7.35, 1.15, 2.2, "95.5%", "全部位元組中\n下載所佔的比例", C.accent1, "stat-rq3-down");
stat(s, 7.35, 2.55, 2.2, "0.45", "單一連線的上傳比例\n中位數，接近一半", C.accent2, "stat-rq3-up");
T(s, "Gemini 生成圖片時明顯偏向下載：上傳比例中位數只有 0.17", { x: 0.5, y: 4.55, w: 9.0, h: 0.4, fontSize: 14, color: C.text2 });
s.addNotes(`（約 1 分鐘）
第三個問題：上傳和下載差多少？
從總量看，全部位元組有 95.5% 是下載，ChatGPT 最明顯 96.5%，Copilot 最不明顯 82.3%。
但如果看每一條連線，上傳比例的中位數是 0.45，幾乎一半；ChatGPT 甚至有七成的連線上傳量不少於下載量。
這兩個結果不矛盾：總量是被少數大型下載連線決定的，而大多數小連線的上傳和下載差不多。
另外，生成圖片的情境明顯更偏向下載，例如 Gemini 多模態的上傳比例只有 0.17。`);

// 7 ── RQ4 ──────────────────────────────────────────────
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "分析結果" });
s.addText("RQ4　有關係，但不是直線關係", { placeholder: "title" });
img(s, FIG("06_rq4_scatter_duration_bytes.png"), 0.5, 1.15, 5.2, 3.2, "圖 6：連線持續時間與總傳輸量的散佈圖（雙對數尺度），Pearson r 為 0.25，Spearman ρ 為 0.66");
T(s, "連線持續時間 × 總傳輸量", { x: 6.0, y: 1.15, w: 3.5, h: 0.35, fontSize: 14, bold: true, color: C.text1 });
card(s, 6.0, 1.6, 1.65, 1.35, HEX.lt2, "pearson-card");
T(s, "0.25", { x: 6.0, y: 1.68, w: 1.65, h: 0.7, fontSize: 36, bold: true, color: C.accent5, align: "center" });
T(s, "Pearson（線性）", { x: 6.0, y: 2.4, w: 1.65, h: 0.4, fontSize: 12, color: C.text2, align: "center" });
card(s, 7.85, 1.6, 1.65, 1.35, HEX.lt2, "spearman-card");
T(s, "0.66", { x: 7.85, y: 1.68, w: 1.65, h: 0.7, fontSize: 36, bold: true, color: C.accent1, align: "center" });
T(s, "Spearman（單調）", { x: 7.85, y: 2.4, w: 1.65, h: 0.4, fontSize: 12, color: C.text2, align: "center" });
T(s, [
  { text: "差距大＝單調但非線性，Pearson 被極端值拉低", options: { bullet: true, breakLine: true } },
  { text: "傳輸量～封包數 r = 0.99 是公式造成，不是發現", options: { bullet: true, breakLine: true } },
  { text: "相關不代表因果", options: { bullet: true } },
], { x: 6.0, y: 3.1, w: 3.5, h: 1.6, fontSize: 13, color: C.text1, paraSpaceAfter: 6, valign: "top" });
s.addNotes(`（約 1 分鐘）
第四個問題：哪些屬性相關？
我先把相關分成兩類：一類是公式造成的，例如傳輸量等於封包數乘以封包大小，相關係數 0.99 是必然的，不算發現。
真正值得說的是連線持續時間和傳輸量：Pearson 只有 0.25，看起來很弱，但 Spearman 有 0.66。
差這麼多代表兩者是「一個變大、另一個通常也變大」，但不是直線關係，而且 Pearson 被少數極端值拉低了。
要提醒的是，相關不代表因果；而且持續時間是網路連線的時間，不等於 AI 回應時間。App 名稱是類別資料，我沒有把它轉成數字算相關。`);

// 8 ── 儀表板 ────────────────────────────────────────────
pres.addSection({ title: "儀表板" });
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "儀表板" });
s.addText("互動式儀表板：Streamlit＋Plotly", { placeholder: "title" });
img(s, DASH("01_overview_traffic_comparison.png"), 0.5, 1.15, 5.6, 3.5, "儀表板首頁截圖：左側為篩選條件，上方為資料筆數 4,062、總傳輸量 2.40 GB、下載佔 95.5% 等 KPI，下方為各 App 流量比較長條圖");
const feats = [
  ["篩選", "App、情境、協定，圖表即時更新"],
  ["選擇", "數值屬性、散佈圖的 X／Y 軸"],
  ["切換", "對數尺度、Pearson／Spearman"],
  ["檢視", "KPI、敘述統計表、資料表"],
];
feats.forEach(([h, d], i) => {
  const y = 1.15 + i * 0.88;
  num(s, 6.4, y + 0.05, i + 1, [HEX.accent1, HEX.accent3, HEX.accent2, HEX.accent4][i]);
  T(s, h, { x: 6.95, y, w: 2.55, h: 0.35, fontSize: 15, bold: true, color: C.text1 });
  T(s, d, { x: 6.95, y: y + 0.36, w: 2.55, h: 0.45, fontSize: 12, color: C.text2, valign: "top" });
});
T(s, "本機執行、不需登入或資料庫；35 項操作自動測試全部通過", { x: 0.5, y: 4.75, w: 9.0, h: 0.35, fontSize: 13, color: C.accent5 });
s.addNotes(`（約 1 分 30 秒，含現場示範）
接下來是互動式儀表板，用 Streamlit 和 Plotly 製作，在我的電腦上執行，不需要登入或資料庫。
左邊可以篩選 App、使用情境和協定，上面的 KPI 和所有圖表都會即時更新。
【現場示範】
1. 在左側只留下 Gemini：資料筆數變成 761 筆，下載佔 94.9%。
2. 切到「數值分布」，取消對數尺度，讓大家看到資料全部擠在左邊；再勾回來。
3. 切到「相關性」，散佈圖上方直接顯示 Pearson 0.25、Spearman 0.66，熱力圖可以切換兩種係數。
儀表板我用自動化測試跑過 35 種操作組合，全部通過。
（若現場無法示範，改用 outputs/dashboard 的截圖說明。）`);

// 9 ── 結論 ─────────────────────────────────────────────
pres.addSection({ title: "結論" });
s = pres.addSlide({ masterName: "DARK", sectionTitle: "結論" });
s.addText("結論：四項重要發現", { placeholder: "title" });
const finds = [
  ["5.2 KB vs 21.6 MB", "中位數與總量的結論相反", "ChatGPT 典型連線最小，總流量最大", HEX.accent3],
  ["64.1%", "流量高度集中", "最大 1% 的連線承載六成以上流量", HEX.accent4],
  ["95.5% ／ 0.45", "下載為主，上傳不可忽略", "總量看下載；單一連線上傳約一半", HEX.accent2],
  ["0.25 → 0.66", "高相關多來自公式", "實證關係要用 Spearman 才看得出來", "60A5FA"],
];
finds.forEach(([big, h, d, col], i) => {
  const x = 0.6 + (i % 2) * 4.5, y = 1.35 + Math.floor(i / 2) * 1.85;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 4.3, h: 1.65, rectRadius: 0.12, fill: { color: "1E293B" }, line: { color: "1E293B" }, objectName: `finding-${i + 1}` });
  T(s, big, { x: x + 0.25, y: y + 0.15, w: 3.8, h: 0.6, fontSize: 26, bold: true, color: col });
  T(s, h, { x: x + 0.25, y: y + 0.78, w: 3.8, h: 0.35, fontSize: 15, bold: true, color: C.background1 });
  T(s, d, { x: x + 0.25, y: y + 1.13, w: 3.8, h: 0.35, fontSize: 13, color: "CBD5E1" });
});
T(s, "一句話：生成式 AI 的流量＝大量小連線＋極少數超大下載連線", { x: 0.6, y: 5.0, w: 8.8, h: 0.35, fontSize: 15, bold: true, color: "E2E8F0" });
s.addNotes(`（約 1 分鐘）
總結四項發現：
第一，中位數和總量的結論相反，ChatGPT 典型連線最小但總流量最大，所以比較時兩個都要看。
第二，流量高度集中，最大 1% 的連線承載了 64% 的流量，網路管理應該關注這些少數的大流量連線。
第三，總量以下載為主，但每條連線的上傳其實接近一半，上傳不能忽略。
第四，最高的相關大多是公式造成的；真正的實證關係，例如持續時間和傳輸量，要用 Spearman 才看得出來。
一句話：生成式 AI 的流量是「大量小連線，加上極少數超大下載連線」。`);

// 10 ── 限制與未來驗證 ───────────────────────────────────
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: "結論" });
s.addText("研究限制與未來驗證方法", { placeholder: "title" });
card(s, 0.5, 1.15, 4.3, 3.0, HEX.lt2, "limits-card");
T(s, "研究限制", { x: 0.75, y: 1.3, w: 3.8, h: 0.4, fontSize: 17, bold: true, color: C.accent4 });
T(s, [
  { text: "二手資料：2 支 Android 手機、2024 年底的 App 版本", options: { bullet: true, breakLine: true } },
  { text: "流量加密，只看得到大小、時間與方向", options: { bullet: true, breakLine: true } },
  { text: "每次使用的 prompt 不同，差異不全來自 App", options: { bullet: true, breakLine: true } },
  { text: "Gemini 多模態樣本較少（229 筆）", options: { bullet: true } },
], { x: 0.75, y: 1.8, w: 3.9, h: 2.25, fontSize: 13, color: C.text1, paraSpaceAfter: 6, valign: "top" });
card(s, 5.2, 1.15, 4.3, 3.0, HEX.lt2, "verify-card");
T(s, "未來驗證（建議，尚未執行）", { x: 5.45, y: 1.3, w: 3.9, h: 0.4, fontSize: 17, bold: true, color: C.accent3 });
["用 PCAPdroid 在手機上收集流量", "3 App × 2 情境，固定 10 個 prompt", "比較中位數、下載比例與相關係數的方向"].forEach((t, i) => {
  const y = 1.85 + i * 0.72;
  num(s, 5.45, y, i + 1, HEX.accent3);
  T(s, t, { x: 5.98, y, w: 3.35, h: 0.42, fontSize: 13, color: C.text1, valign: "middle" });
});
card(s, 0.5, 4.3, 9.0, 0.6, "FEF3C7", "caveat-strip");
T(s, [
  { text: "解讀界線：", options: { bold: true, color: C.accent4 } },
  { text: "流量大小 ≠ 模型品質｜連線持續時間 ≠ AI 回應時間｜相關 ≠ 因果", options: { color: C.text1 } },
], { x: 0.7, y: 4.3, w: 8.6, h: 0.6, fontSize: 14, valign: "middle" });
s.addNotes(`（約 1 分鐘）
這個研究有幾個限制：資料是別人收集的二手資料，只有 2 支 Android 手機和 2024 年底的版本；流量是加密的，只看得到大小和時間；每次使用的問題內容也不一樣。
如果未來要驗證，我建議用手機上的 PCAPdroid 自己收集小規模流量，三個 App、兩種情境，每組用固定的 10 個 prompt，看結論的方向是否一致。這是建議的方法，這次沒有實際執行。
最後提醒三個解讀界線：流量大小不代表模型品質；連線持續時間不等於 AI 回應時間；相關不代表因果。`);

// 11 ── 謝謝與參考資料 ───────────────────────────────────
s = pres.addSlide({ masterName: "DARK", sectionTitle: "結論" });
s.addText("謝謝聆聽　Q & A", { placeholder: "title", y: 0.8, fontSize: 36 });
T(s, "參考資料", { x: 0.6, y: 2.0, w: 8.8, h: 0.4, fontSize: 16, bold: true, color: "CBD5E1" });
T(s, [
  { text: "Montieri, A., Nascita, A., & Pescapè, A. (2026). From Prompts to Packets: A View from the Network on ChatGPT, Copilot, and Gemini. Computer Networks, 112237. https://doi.org/10.1016/j.comnet.2026.112237", options: { bullet: true, breakLine: true } },
  { text: "MIRAGE-GenAI-2025 資料集，Zenodo，DOI 10.5281/zenodo.23158569（CC BY-NC-ND 4.0）", options: { bullet: true, breakLine: true } },
  { text: "工具：Python（pandas、scipy、matplotlib、seaborn）、Google Colab、Streamlit、Plotly；程式撰寫由 Claude Code 協助", options: { bullet: true } },
], { x: 0.6, y: 2.45, w: 8.8, h: 2.3, fontSize: 12, color: "94A3B8", paraSpaceAfter: 8, valign: "top" });
s.addNotes(`（約 20 秒）
以上是我的報告，資料來源和使用的工具列在這裡。謝謝大家，歡迎提問。
（常見提問與回答請參考 docs/presentation_qa.md）`);

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
