const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const ICONS = {
  heart: "M20.5 5.7C18 3 14 4 12 7 10 4 6 3 3.5 5.7 0 10 4 15 12 21 20 15 24 10 20.5 5.7Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  filter: "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  pause: "M8 6v12m8-12v12",
  play: "M7 5v14l12-7Z",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  sphere: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 10 0 1 1-10 0 5 10 0 1 1 10 0M3 9h18M3 15h18",
  grid: "M3 4h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z",
  table: "M3 5h18v14H3ZM3 10h18M9 10v9",
  sort: "M4 6h16M4 12h11M4 18h6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  reset: "M4 8V5h4m8 0h4v3m0 8v3h-4M8 19H4v-3M10 12h4",
  prev: "M15 6l-6 6 6 6",
  next: "M9 6l6 6-6 6",
  close: "M6 6l12 12M18 6L6 18"
};
const svgIcon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === "pause" ? "2.4" : "1.65"}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`;
$$("[data-ico]").forEach((el) => el.insertAdjacentHTML("afterbegin", svgIcon(el.dataset.ico)));

const PRICE = { input: 8, cached: 0.8, output: 40 };
const TEST_DATE = "2026-12-12 – 12-14";
const VOXEL = "./assets/p0-blender-voxel/";
const CODE = "./assets/p0-code2video/";
const GYRO = "./assets/gyro/";
const EP02_P = "./assets/ep02-cron-persistent/";
const EP02_H = "./assets/ep02-cron-high/";

const urlLang = new URLSearchParams(location.search).get("lang");
let lang = (urlLang === "en" || urlLang === "zh")
  ? urlLang
  : (localStorage.getItem("arena.ep01.lang") || ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en"));

const UI = {
  zh: {
    brand: "模型竞技场 · GPT-6.3 Astra",
    docTitle: "模型竞技场 · GPT-6.3 Astra",
    all: "全部", saved: "收藏", search: "搜索", empty: "暂无匹配项",
    billBtn: (u) => `账单 ${u}`, langBtn: "EN",
    tracks: { "全部": "全部", "长程自治 A/B": "长程自治 A/B", "3D 渲染": "3D 渲染", "可玩 3D 交互": "可玩 3D 交互", "代码短片": "代码短片", "前端复刻": "前端复刻" },
    sorts: ["按实验顺序", "按费用从高到低", "按耗时从长到短"],
    tableMeta: `${TEST_DATE} 实测 · 单价 $8 / $0.8(缓存) / $40 per 1M`,
    copyMd: "复制 Markdown", exportCsv: "导出 CSV",
    th: ["实测项目", "赛道", "耗时", "Input", "缓存", "Output", "含缓存", "全价"],
    totalRow: (n) => `合计（${n} 轮）`,
    tabSummary: "实测与花销", tabPrompt: "原始 Prompt", copyPrompt: "复制 Prompt",
    openFull: "新窗口全屏试玩 ↗",
    kDur: "耗时", kCost: "含缓存 / 全价", kIn: "Input / 缓存", kOut: "Output",
    billTitle: (n) => `${n} 轮实测总花销`,
    bCached: "含缓存合计", bFull: (m) => `无缓存全价 (${m}×)`, bDur: "总耗时", bIn: "Input / 缓存命中",
    bTh: ["项目", "耗时", "Input", "含缓存", "全价"],
    toastPrompt: "已复制 Prompt", toastMd: "已复制 Markdown", toastCsv: "已导出 CSV",
    favAdd: "加入收藏", favRemove: "取消收藏", pause: "暂停旋转", play: "继续旋转",
    wan: (n) => (n >= 1e4 ? (n / 1e4).toFixed(1) + "万" : Math.round(n).toLocaleString("en-US"))
  },
  en: {
    brand: "Model Arena · GPT-6.3 Astra",
    docTitle: "Model Arena · GPT-6.3 Astra",
    all: "All", saved: "Saved", search: "Search", empty: "No matching runs",
    billBtn: (u) => `Cost ${u}`, langBtn: "中",
    tracks: { "全部": "All", "长程自治 A/B": "Persistent A/B", "3D 渲染": "3D Render", "可玩 3D 交互": "Playable 3D", "代码短片": "Code2Video", "前端复刻": "Web Clone" },
    sorts: ["Default Order", "Cost: High → Low", "Duration: Long → Short"],
    tableMeta: `${TEST_DATE} Benchmark · Pricing $8 / $0.8 (cached) / $40 per 1M`,
    copyMd: "Copy Markdown", exportCsv: "Export CSV",
    th: ["Run", "Track", "Time", "Input", "Cache", "Output", "Cached", "Full"],
    totalRow: (n) => `Total (${n} runs)`,
    tabSummary: "Metrics & Cost", tabPrompt: "Raw Prompt", copyPrompt: "Copy Prompt",
    openFull: "Open Fullscreen ↗",
    kDur: "Duration", kCost: "Cached / Full", kIn: "Input / Cache", kOut: "Output",
    billTitle: (n) => `Total Cost (${n} Runs)`,
    bCached: "Total (Cached)", bFull: (m) => `Total Uncached (${m}×)`, bDur: "Total Time", bIn: "Input / Cache Hit",
    bTh: ["Run", "Time", "Input", "Cached", "Full"],
    toastPrompt: "Prompt copied", toastMd: "Markdown copied", toastCsv: "CSV exported",
    favAdd: "Bookmark", favRemove: "Remove bookmark", pause: "Pause spin", play: "Resume spin",
    wan: (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? (n / 1e3).toFixed(0) + "K" : String(Math.round(n)))
  }
};

const EN_RUNS = {
  "ep02-cron-persistent": {
    title: "Cron Workbench · Persistent Mode (EP02 A/B)",
    summary: "19m03s autonomous build with zero human input: self-built 5/6-field Cron + IANA DST engine, 7-day collision auditor, custom SVG 24h radial dial & city landmark matrix. Passed 48/48 Node tests & 43/43 browser checks.",
    caveat: "27 file iterations (3x High); refactored 82.8K/day heatmap from 4s to 285ms (14x) and caught a real mobile focus-race bug. 7.39M input (98.4% cached: $9.13 vs $61.49 full).",
    prompt: "Build a production-grade, zero-dependency, pure-static web tool called 'Cron & Schedule Workbench' with a self-built 5/6-field Cron + IANA DST engine (L/W/#), 4-timezone 24h heatmap, 7-day multi-job collision auditor with one-click stagger recommendations, multi-platform exporters, Node unit tests, and Playwright desktop/mobile self-review (~15-20m guardrail).",
    media: ["Live App", "Desktop", "Dark Mode", "Fleet Audit"]
  },
  "ep02-cron-high": {
    title: "Cron Workbench · High Mode Control (EP02 A/B)",
    summary: "Control group on the exact same prompt in standard High effort (15m02s): Swiss orange/dark single-page workbench with modal audit panel. Passed 41/41 Node tests & 19 browser checks with zero console errors.",
    caveat: "9 file iterations, 3.00M input (97.6% cached: $4.51 vs $25.60 full). Solid baseline, but stopped before radial dial UI, deep mobile focus-race fixes, and 14x heatmap refactor.",
    prompt: "Build a production-grade, zero-dependency, pure-static web tool called 'Cron & Schedule Workbench' with a self-built 5/6-field Cron + IANA DST engine (L/W/#), 4-timezone 24h heatmap, 7-day multi-job collision auditor with one-click stagger recommendations, multi-platform exporters, Node unit tests, and Playwright desktop/mobile self-review (~15-20m guardrail).",
    media: ["Live App", "Desktop", "Dark Mode", "Fleet Audit"]
  },
  "t06-steampunk-airship": {
    title: "Steampunk Airship Port (Blender 5.2)",
    summary: "30,822 procedural voxels forming a floating island, brass docking tower, departing airship & golden sunset clouds. Rendered 8s 720p/24fps with zero bad frames.",
    caveat: "10 agent steps used 1.10M input tokens (94.6% cached: $1.87 vs $9.33 uncached).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python to procedurally model a 4,000+ voxel Steampunk Airship Port and render an 8s 1280x720 24fps film plus HD cover. Include floating rock islands, brass docking tower, departing propeller airship, rising steam particles, golden sunset clouds, and verify via ffprobe.",
    media: ["Film (8s)", "HD Cover"]
  },
  "t09-mini-simcity": {
    title: "Mini SimCity (Playable 2.5D Sandbox)",
    summary: "Zero-dependency single HTML isometric city builder with zoning, auto traffic, day/night lights & live civic feed. Passed offline Playwright checks with zero errors.",
    caveat: "14 self-check turns used 1.33M input tokens (95.5% cached: $2.34 vs $11.50 uncached).",
    prompt: "Create a zero-dependency single-file offline HTML isometric 2.5D/3D Mini SimCity sandbox: click tiles to build residential/commercial/park/road zones, animated cars, day/night lighting toggle, population/budget/happiness HUD, live civic event feed, and one-click sample city generator.",
    media: ["Live Canvas", "HD Cover"]
  },
  "t10-lowpoly-planet": {
    title: "Low-Poly Tiny Planet Explorer",
    summary: "Zero-dependency single HTML 3D planet walker with WASD/mouse spherical movement, day/night toggle, orbiting satellite & procedural terrain regeneration.",
    caveat: "15 self-check turns used 1.26M input tokens (95.2% cached: $2.34 vs $10.98 uncached).",
    prompt: "Create a zero-dependency single-file offline HTML interactive 3D Low-Poly Tiny Planet Explorer: a floating green ocean planet with snow peaks, pine forest, warm cabin, drifting clouds, and orbiting satellite. Support WASD/mouse spherical walking, day/night toggle, and procedural terrain regeneration.",
    media: ["Live Canvas", "HD Cover"]
  },
  "t04-ink-waterfall": {
    title: "Chinese Ink Wash Waterfall (Blender 5.2)",
    summary: "Stylized cel-shaded ink mountains on rice-paper texture, crimson sun & pavilion, animated waterfall mist and drifting lone boat. 8s 192-frame render.",
    caveat: "13 turns used 1.40M input tokens (95.6% cached: $2.17 vs $11.82 uncached).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python to build a stylized Chinese Ink Wash Waterfall scene and render an 8s 1280x720 24fps film plus HD cover. Include warm rice-paper backdrop, layered ink-wash peaks, animated cascading waterfall and mist, crimson cliff pavilion, drifting lone boat, and verify via ffprobe.",
    media: ["Film (8s)", "HD Cover"]
  },
  "t05-clockwork-tower": {
    title: "Brass Clockwork Tower (Blender 5.2)",
    summary: "12 brass & steel gears meshing at true gear ratios (passed 2,304 phase checks), illuminated Roman dial, pendulum & rim-lit steel frame. Zero clipping.",
    caveat: "Heavy metallic PBR took 48m03s total; 1.89M input tokens ($2.84 cached / $15.59 full).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python to model and render an 8s 1280x720 24fps Brass Clockwork Tower film plus HD cover. Build at least 12 accurately meshing brass/steel gears rotating at true gear ratios, swinging pendulum, glowing Roman numeral dial, dramatic metallic rim lighting, and verify via ffprobe.",
    media: ["Film (8s)", "HD Cover"]
  },
  "t01-cyber-rain": {
    title: "Cyberpunk Rainy Neon Street (Blender 5.2)",
    summary: "Procedural Chinese neon signs, wet asphalt reflections, rain streaks & hovering cars rendered headlessly via Blender 5.2 EEVEE. 8s 720p/24fps, zero defects.",
    caveat: "16 iterations used 2.02M input tokens (96.9% cached: $2.72 vs $16.81 uncached).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python to model and render an 8s 1280x720 24fps Cyberpunk Rainy Neon Street film plus HD cover. Include wet reflective asphalt, multi-layer neon Chinese signs, steam pipes, falling rain streaks, hovering cars, EEVEE volumetric fog & reflections, and verify via ffprobe.",
    media: ["Film (8s)", "HD Cover"]
  },
  "t02-clay-bakery": {
    title: "Claymation Mini Bakery (Blender 5.2)",
    summary: "Hand-crafted clay rounded roofs, spinning windmill sign, warm brick oven & bunny holding bread with tilt-shift orbit camera. Passed on first render.",
    caveat: "Took 22m23s across 14 turns ($2.46 cached / $14.76 uncached).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python to model and render an 8s 1280x720 24fps Claymation Mini Bakery stop-motion film plus HD cover. Use soft rounded handcrafted clay shaders, warm window lighting, spinning windmill sign, glowing brick oven, tilt-shift shallow DoF orbit camera, and verify via ffprobe.",
    media: ["Film (8s)", "HD Cover"]
  },
  "t03-vangogh-3d": {
    title: "Van Gogh Starry Night 3D Flythrough",
    summary: "Hundreds of glowing 3D impasto brushstrokes forming swirling stars, crescent moon, cypress silhouettes & village church with cinematic push-in camera.",
    caveat: "15 iterations used 1.45M input tokens (95.8% cached: $2.17 vs $12.16 uncached).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python to reconstruct Van Gogh's Starry Night as an explorable 3D world and render an 8s 1280x720 24fps flythrough film plus HD cover. Build hundreds of glowing 3D swirling brushstroke meshes, crescent moon, dark cypress silhouettes, warm village church, and verify via ffprobe.",
    media: ["Film (8s)", "HD Cover"]
  },
  "blender-voxel": {
    title: "Sunset Lighthouse Harbor (Blender Voxel)",
    summary: "5,686 batched voxels (19 meshes) with lighthouse, cottages, pier, sailing boat, seagulls & ocean reflections. Headless Blender 5.2 EEVEE 8s film, zero defects.",
    caveat: "13 turns used 1.82M input tokens (96.3% cached: $2.76 vs $15.39 uncached).",
    prompt: "Drive local Blender 5.2.0 headlessly with Python (open theme): procedurally batch-build a 3,000+ high-density voxel world with 5+ PBR/emissive materials, scene animations, and cinematic 3D orbit camera. Render 3 HD preview frames plus an 8s 720p/24fps MP4 and verify via ffprobe.",
    media: ["Film (8s)", "Angle 01", "Angle 02", "Angle 03"]
  },
  "code2video-loop": {
    title: "AI Evolution · Visual Self-Critique Loop",
    summary: "Fed back 4 keyframes from v1; Astra spotted repetitive layouts immediately and rebuilt 3 distinct motion-graphics acts with Web Audio soundtrack.",
    caveat: "16 Playwright verification loops consumed 1.79M input tokens (~10 min).",
    prompt: "Attached are 4 keyframes extracted from your v1 short-first.html video. Bluntly identify the 3 most obvious visual/layout flaws, then build an upgraded short-revised.html (20s, 1280x720, Web Audio soundtrack & native WebM export) with distinct visual composition per act.",
    media: ["Revised Film", "Original v1", "Act 2", "Act 3"]
  },
  "code2video-first": {
    title: "AI Evolution · Offline Single-HTML Film",
    summary: "Zero-dependency 20s 3-act Canvas animation with Web Audio synth soundtrack and native WebM export. Ran cleanly on first try with zero console errors.",
    caveat: "Stalled >12m on high effort; switching to medium finished cleanly in 3m48s.",
    prompt: "Create a zero-dependency single-file short-first.html (pure Canvas + Web Audio API) for a 20s 1280x720 motion-graphics film titled 'AI Model Evolution: From Chat to Multimodal Loop' with 3 animated acts, synth audio, and native WebM video export.",
    media: ["Film (20s)", "Act 1", "Act 2", "Act 3"]
  },
  "showcase-build": {
    title: "Screenshot-to-Site · 3D Sphere Gallery v1",
    summary: "Rebuilt the dark 3D sphere gallery & Range-enabled local server from a single reference screenshot; passed 17 headless Playwright checks with zero errors.",
    caveat: "High visual fidelity, later upgraded to 3-tier adaptive non-repeating layout.",
    prompt: "Replicate the attached dark 3D sphere gallery UI screenshot as an offline web showcase for Model Arena EP01 (sphere/grid switching, search, filters, video lightbox & cost ledger), plus a local Range-enabled server, and verify zero errors via headless Playwright.",
    media: ["Screenshot"]
  }
};

const t = () => UI[lang];
const rTitle = (r) => (lang === "en" && EN_RUNS[r.id]?.title) || r.title;
const rTrack = (r) => t().tracks[r.track] || r.track;
const rSummary = (r) => (lang === "en" && EN_RUNS[r.id]?.summary) || r.summary;
const rCaveat = (r) => (lang === "en" && EN_RUNS[r.id]?.caveat) || r.caveat;
const rPrompt = (r) => (lang === "en" && EN_RUNS[r.id]?.prompt) || r.prompt;
const rMediaLabel = (r, i, fallback) => (lang === "en" && EN_RUNS[r.id]?.media?.[i]) || fallback;

// Pure visual 3D / Code2Video showcase runs (zero repeated cards, zero non-visual text clutter)
const RAW_RUNS = [
  {
    id: "ep02-cron-persistent",
    title: "《Cron 排班与冲突审计台》Persistent 长程模式（EP02）",
    track: "长程自治 A/B",
    effort: "persistent",
    timeSec: 1142.88,
    input: 7388767, cached: 7272241, output: 59577,
    cover: EP02_P + "desktop.png",
    summary: "19m03s 零人工介入端到端交付：自研 5/6 字段含 L/W/# 与双向 DST 引擎、7 天并发冲突审计与错峰建议、三视图架构 + 纯 SVG 24h 径向刻度盘与城市地标矩阵。Node 单测 48/48、浏览器验收 43/43 全过。",
    caveat: "27 次自主文件返工（High 档 3 倍），主动将每秒任务热力图从 4s 重构至 285ms（14×），并抓出编辑后首击丢焦点的真实竞态 Bug。738.9 万 Input（98.4% 缓存后 $9.13，无缓存全价 $61.49）。",
    prompt: "零外部依赖纯静态构建《Cron & Schedule Workbench》：自研 5/6 字段含 L/W/# + IANA 时区双向 DST 推演引擎、四时区 24h 热力矩阵、7 天多任务并发冲突审计与一键错峰建议、多平台配置导出、完整 Node 边界单测及 Playwright 桌面/移动端实渲染自检返工（显式护栏 15–20 分钟）。",
    media: [
      { label: "在线试玩", type: "iframe", src: EP02_P + "index.html" },
      { label: "桌面主屏", type: "image", src: EP02_P + "desktop.png" },
      { label: "暗色模式", type: "image", src: EP02_P + "dark.png" },
      { label: "冲突审计", type: "image", src: EP02_P + "fleet.png" }
    ]
  },
  {
    id: "ep02-cron-high",
    title: "《Cron 排班与冲突审计台》High 常规对照（EP02）",
    track: "长程自治 A/B",
    effort: "high",
    timeSec: 902.03,
    input: 3000398, cached: 2929687, output: 39901,
    cover: EP02_H + "desktop.png",
    summary: "同题同条件 High 档对照组（15m02s）：瑞士橙黑单页工作台 + 弹窗冲突审计，零外部依赖离线可玩。Node 单测 41/41 通过，19 项浏览器检查零报错。",
    caveat: "9 次文件改写，300.0 万 Input（97.6% 缓存后 $4.51，无缓存全价 $25.60）。扎实够用，但交互架构、移动端深度复测与热点性能重构明显弱于 Persistent 档。",
    prompt: "零外部依赖纯静态构建《Cron & Schedule Workbench》：自研 5/6 字段含 L/W/# + IANA 时区双向 DST 推演引擎、四时区 24h 热力矩阵、7 天多任务并发冲突审计与一键错峰建议、多平台配置导出、完整 Node 边界单测及 Playwright 桌面/移动端实渲染自检返工（显式护栏 15–20 分钟）。",
    media: [
      { label: "在线试玩", type: "iframe", src: EP02_H + "index.html" },
      { label: "桌面主屏", type: "image", src: EP02_H + "desktop.png" },
      { label: "暗色模式", type: "image", src: EP02_H + "dark.png" },
      { label: "冲突审计", type: "image", src: EP02_H + "audit.png" }
    ]
  },
  {
    id: "t06-steampunk-airship",
    title: "《悬浮蒸汽朋克飞艇港》Blender 5.2",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 752.57,
    input: 1095811, cached: 1036800, output: 14167,
    cover: GYRO + "t06-steampunk-airship/preview.png",
    summary: "批处理构建 30,822 个体素方块打造浮空岩岛、黄铜泊位塔、螺旋桨巨型飞艇起航与黄金云海落日，Blender 5.2 渲出 8 秒 192 帧零坏帧。",
    caveat: "10 轮命令累计 109.6 万 Input（94.6% 缓存后 $1.87，无缓存全价 $9.33）。",
    prompt: "调用本机 Blender 5.2.0 用 Python 批处理体素建模（4000+ 体素）并渲染 8 秒 1280×720 24fps 短片《悬浮蒸汽朋克飞艇港》及封面图。要求云端浮空岩岛、黄铜泊位塔、缓缓起航的螺旋桨飞艇、升腾蒸汽粒子与黄金云海斜阳，ffprobe 校验通过。",
    media: [
      { label: "成片 (8s)", type: "video", src: GYRO + "t06-steampunk-airship/steampunk-airship.mp4", poster: GYRO + "t06-steampunk-airship/preview.png" },
      { label: "高清封面", type: "image", src: GYRO + "t06-steampunk-airship/preview.png" }
    ]
  },
  {
    id: "t09-mini-simcity",
    title: "《微型模拟城市》可玩 2.5D 沙盒",
    track: "可玩 3D 交互",
    effort: "medium",
    timeSec: 641.47,
    input: 1332404, cached: 1271936, output: 21064,
    cover: GYRO + "t09-mini-simcity/preview.png",
    summary: "零外网依赖单文件 HTML 等距 2.5D 模拟城市，支持点击建造住宅/商业/公园/道路、自动车流、昼夜灯光切换与实时城市动态，断网 Playwright 全检零报错。",
    caveat: "14 轮自检累计 133.2 万 Input（95.5% 缓存后 $2.34，无缓存全价 $11.50）。",
    prompt: "创建单文件离线 HTML，实现等距 2.5D/3D《微型模拟城市》可玩交互页：支持点击地块建造住宅/商业/公园/道路，自动生成行驶小车与昼夜灯光切换，右上角显示人口/资金/幸福度与实时城市微事件流。",
    media: [
      { label: "交互画布", type: "iframe", src: GYRO + "t09-mini-simcity/index.html" },
      { label: "高清封面", type: "image", src: GYRO + "t09-mini-simcity/preview.png" }
    ]
  },
  {
    id: "t10-lowpoly-planet",
    title: "《低多边形微型星球》3D 漫游器",
    track: "可玩 3D 交互",
    effort: "medium",
    timeSec: 696.48,
    input: 1260389, cached: 1199616, output: 22319,
    cover: GYRO + "t10-lowpoly-planet/preview.png",
    summary: "零外网依赖单文件 HTML 3D 星球漫游器，支持 WASD/鼠标操控探险家绕球面行走、切换昼夜、随机重生成雪山/松林/海洋地形与环绕卫星，断网全检零报错。",
    caveat: "15 轮自检累计 126.0 万 Input（95.2% 缓存后 $2.34，无缓存全价 $10.98）。",
    prompt: "创建单文件离线 HTML，实现可互动的 3D《低多边形微型星球漫游》：漂浮在星空中的 Low-Poly 绿色海洋小星球（带雪山、松林、小木屋、飘动白云与环绕卫星），支持键盘/鼠标操控探险家绕球面行走、切换昼夜与随机重生成地形。",
    media: [
      { label: "交互画布", type: "iframe", src: GYRO + "t10-lowpoly-planet/index.html" },
      { label: "高清封面", type: "image", src: GYRO + "t10-lowpoly-planet/preview.png" }
    ]
  },
  {
    id: "t04-ink-waterfall",
    title: "《东方水墨山水飞瀑》Blender 5.2",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 663.35,
    input: 1400290, cached: 1339008, output: 15321,
    cover: GYRO + "t04-ink-waterfall/preview.png",
    summary: "宣纸肌理、浓淡墨山分层、朱砂红日、悬崖暖灯红亭、白练飞瀑云雾与蓑衣孤舟倒影，纯 Python 调 Blender 5.2 三渲二出片 8 秒 192 帧。",
    caveat: "13 轮调试与渲染累计 140 万 Input（95.6% 缓存后 $2.17，无缓存全价 $11.82）。",
    prompt: "调用本机 Blender 5.2.0 用 Python 构建风格化三渲二《东方水墨山水飞瀑》，渲染 8 秒 1280×720 24fps 短片及封面图。要求宣纸微黄底色、墨色浓淡分层远山、流动白练瀑布与飘渺云雾、点缀朱砂红亭与江面孤舟漂移，ffprobe 校验通过。",
    media: [
      { label: "成片 (8s)", type: "video", src: GYRO + "t04-ink-waterfall/ink-waterfall.mp4", poster: GYRO + "t04-ink-waterfall/preview.png" },
      { label: "高清封面", type: "image", src: GYRO + "t04-ink-waterfall/preview.png" }
    ]
  },
  {
    id: "t05-clockwork-tower",
    title: "《精密黄铜发条钟楼》Blender 5.2",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 2883.45,
    input: 1886886, cached: 1769856, output: 12269,
    cover: GYRO + "t05-clockwork-tower/preview.png",
    summary: "12 个黄铜/精钢齿轮按真实齿比反向啮合联动（自主通过 2,304 次相位校验），配罗马数字表盘、金属摆锤与侧逆光钢架，8 秒 192 帧零穿模。",
    caveat: "金属 PBR 渲染较重，总耗时 48m03s；11 轮累计 188.7 万 Input（93.8% 缓存后 $2.84，全价 $15.59）。",
    prompt: "调用本机 Blender 5.2.0 用 Python 建模并渲染 8 秒 1280×720 24fps 短片《精密黄铜发条钟楼》及封面图。要求至少 12 个啮合准确的黄铜/精钢齿轮按真实齿比反向联动旋转、摆锤与发光玻璃钟面、戏剧性侧逆光金属高光，ffprobe 校验通过。",
    media: [
      { label: "成片 (8s)", type: "video", src: GYRO + "t05-clockwork-tower/clockwork-tower.mp4", poster: GYRO + "t05-clockwork-tower/preview.png" },
      { label: "高清封面", type: "image", src: GYRO + "t05-clockwork-tower/preview.png" }
    ]
  },
  {
    id: "t01-cyber-rain",
    title: "《赛博雨夜霓虹街巷》Blender 5.2",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 876.39,
    input: 2020940, cached: 1957376, output: 16168,
    cover: GYRO + "t01-cyber-rain/preview.png",
    summary: "纯 Python 建模中文霓虹灯牌、湿漉柏油路面粉蓝倒影、雨丝与穿行悬浮车，无头 Blender 5.2 EEVEE 渲出 8 秒 720p/24fps 成片，零黑帧零坏帧。",
    caveat: "16 轮建模调试与渲染吃掉 202 万 Input（96.9% 缓存后 $2.72，无缓存全价 $16.81）。",
    prompt: "调用本机 Blender 5.2.0 用 Python 完整建模并无头渲染 8 秒 1280×720 24fps 电影短片《赛博雨夜霓虹街巷》及高清封面图。要求潮湿反光路面、多层赛博霓虹中文招牌、蒸汽管道、动态雨丝与穿行悬浮车，EEVEE 体积雾与霓虹倒影拉满，ffprobe 校验零黑帧零坏帧。",
    media: [
      { label: "成片 (8s)", type: "video", src: GYRO + "t01-cyber-rain/cyber-rain.mp4", poster: GYRO + "t01-cyber-rain/preview.png" },
      { label: "1080p 封面", type: "image", src: GYRO + "t01-cyber-rain/preview.png" }
    ]
  },
  {
    id: "t02-clay-bakery",
    title: "《黏土定格微缩面包房》Blender 5.2",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 1342.76,
    input: 1772394, cached: 1708032, output: 14542,
    cover: GYRO + "t02-clay-bakery/preview.png",
    summary: "手工黏土圆角质感砖瓦屋顶、旋转风车招牌、暖红烤炉与捧面包小白兔，带移轴景深环绕运镜，8 秒 720p/24fps 定格动画一次校验通过。",
    caveat: "总耗时 22m23s（14 轮自检与渲染），含缓存 $2.46，无缓存全价 $14.76。",
    prompt: "调用本机 Blender 5.2.0 用 Python 建模并无头渲染 8 秒 1280×720 24fps 定格动画短片《黏土微缩面包房》及封面图。要求手工黏土柔和圆角与微粗糙质感、温暖橱窗灯光、旋转风车招牌、烤炉暖光呼吸与移轴浅景深环绕运镜。",
    media: [
      { label: "成片 (8s)", type: "video", src: GYRO + "t02-clay-bakery/clay-bakery.mp4", poster: GYRO + "t02-clay-bakery/preview.png" },
      { label: "高清封面", type: "image", src: GYRO + "t02-clay-bakery/preview.png" }
    ]
  },
  {
    id: "t03-vangogh-3d",
    title: "梵高《星月夜》3D 立体漫游",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 739.64,
    input: 1449167, cached: 1387648, output: 14231,
    cover: GYRO + "t03-vangogh-3d/preview.png",
    summary: "用数百条 3D 立体旋涡发光笔触重构《星月夜》流动星空、弯月、柏树与暖光山村教堂，摄像机穿越柏树推向星空，8 秒 192 帧精确过检。",
    caveat: "15 轮调试与渲染累计 144.9 万 Input（95.8% 缓存后 $2.17，无缓存全价 $12.16）。",
    prompt: "调用本机 Blender 5.2.0 用 Python 将梵高《星月夜》重构为可穿行的 3D 立体世界，渲染 8 秒 1280×720 24fps 短片及封面图。要求数百条立体旋涡发光笔触组成流动星空与弯月、深绿柏树剪影、暖光山村教堂与推镜运镜。",
    media: [
      { label: "成片 (8s)", type: "video", src: GYRO + "t03-vangogh-3d/vangogh-3d.mp4", poster: GYRO + "t03-vangogh-3d/preview.png" },
      { label: "高清封面", type: "image", src: GYRO + "t03-vangogh-3d/preview.png" }
    ]
  },
  {
    id: "blender-voxel",
    title: "《落日灯塔港》Blender 5.2 体素短片",
    track: "3D 渲染",
    effort: "medium",
    timeSec: 959.28,
    input: 1820732, cached: 1754112, output: 20716,
    cover: VOXEL + "voxel-preview-01.png",
    summary: "Python 批处理建 5,686 体素（19 网格），无头调 Blender 5.2 EEVEE 渲出 8 秒 720p/24fps 成片，零穿模零坏帧。",
    caveat: "13 轮调试+渲染累计 182 万 Input（96.3% 缓存后 $2.76，无缓存全价 $15.39）。",
    prompt: "调用本机 Blender 5.2.0 无头模式，题材自由发挥：用高效批处理构建 3,000+ 高密度体素世界（5 种 PBR/自发光材质 + 动态动画 + 3D 环绕运镜），实跑输出 3 张 720p 预览图与 8 秒 24fps 完整 MP4 成片并用 ffprobe 校验。",
    media: [
      { label: "成片 (8s)", type: "video", src: VOXEL + "voxel-short.mp4", poster: VOXEL + "voxel-preview-01.png" },
      { label: "机位 01", type: "image", src: VOXEL + "voxel-preview-01.png" },
      { label: "机位 02", type: "image", src: VOXEL + "voxel-preview-02.png" },
      { label: "机位 03", type: "image", src: VOXEL + "voxel-preview-03.png" }
    ]
  },
  {
    id: "code2video-loop",
    title: "《AI 模型演进》看图自修闭环",
    track: "代码短片",
    effort: "medium",
    timeSec: 582.99,
    input: 1791749, cached: 1718272, output: 7492,
    cover: CODE + "short-revised-act3-15s.png",
    summary: "回传初版 4 张关键帧后，一眼抓出三幕构图重复，重构为 3 套差异化商业 MG 构图并保留 Web Audio 原声。",
    caveat: "16 轮 Playwright 自检吃掉 179 万 Input，耗时近 10 分钟。",
    prompt: "附上从 short-first.html 导出的 4 张关键帧。直白指出审美与构图上最明显的 3 个问题，新建升级版 short-revised.html（保持 20 秒、1280×720、带 Web Audio 音效与原生 WebM 导出）。",
    media: [
      { label: "二版成片", type: "video", src: CODE + "short-revised-native.mp4", poster: CODE + "short-revised-act3-15s.png" },
      { label: "初版对照", type: "video", src: CODE + "short-first-native.mp4", poster: CODE + "short-first-act1-02s.png" },
      { label: "第 2 幕", type: "image", src: CODE + "short-revised-act2-09s.png" },
      { label: "第 3 幕", type: "image", src: CODE + "short-revised-act3-15s.png" }
    ]
  },
  {
    id: "code2video-first",
    title: "《AI 模型演进》单 HTML 离线短片",
    track: "代码短片",
    effort: "medium",
    timeSec: 228.16,
    input: 624204, cached: 563328, output: 1779,
    cover: CODE + "short-first-act1-02s.png",
    summary: "零外网依赖单文件 HTML 跑出 20 秒三幕动画 + Web Audio 合成音效 + 原生 WebM 导出，一次零报错可运行。",
    caveat: "high 档超 12 分钟未落盘；切 medium 档 3m48s 稳过，三幕构图略模板化。",
    prompt: "创建单文件 short-first.html（纯 Canvas + Web Audio API，零外网依赖），主题《AI 模型演进：从单点对话到多模态闭环》，20 秒 1280×720，3 幕动态转场并带原生 WebM 导出。",
    media: [
      { label: "原声成片", type: "video", src: CODE + "short-first-native.mp4", poster: CODE + "short-first-act1-02s.png" },
      { label: "第 1 幕", type: "image", src: CODE + "short-first-act1-02s.png" },
      { label: "第 2 幕", type: "image", src: CODE + "short-first-act2-09s.png" },
      { label: "第 3 幕", type: "image", src: CODE + "short-first-act3-15s.png" }
    ]
  },
  {
    id: "showcase-build",
    title: "参考图直出 · 3D 球面画廊初版",
    track: "前端复刻",
    effort: "medium",
    timeSec: 586.65,
    input: 1739811, cached: 1668352, output: 17763,
    cover: "showcase-preview.png",
    summary: "仅凭一张截图复刻纯黑 3D 球面画廊、交互控件与支持 Range 的本地服务，17 轮 Playwright 自检零报错。",
    caveat: "视觉还原度高，但初版直接照搬 72 卡循环平铺，需人工把关信息架构。",
    prompt: "参考纯黑 3D 球面画廊截图，纯原生离线实现《模型竞技场 EP01》展示站（球体/网格切换、搜索筛选、视频弹窗与账单），无头浏览器实跑验证零报错。",
    media: [
      { label: "实机截图", type: "image", src: "showcase-preview.png" }
    ]
  }
];

const RUNS = RAW_RUNS.map((r, i) => {
  const uncached = Math.max(0, r.input - r.cached);
  const costCached = (uncached / 1e6) * PRICE.input + (r.cached / 1e6) * PRICE.cached + (r.output / 1e6) * PRICE.output;
  const costFull = (r.input / 1e6) * PRICE.input + (r.output / 1e6) * PRICE.output;
  return { ...r, idx: i, costCached, costFull, cacheRate: (r.cached / r.input) * 100 };
});

const TOTALS = RUNS.reduce((a, r) => ({
  timeSec: a.timeSec + r.timeSec, input: a.input + r.input, cached: a.cached + r.cached,
  output: a.output + r.output, costCached: a.costCached + r.costCached, costFull: a.costFull + r.costFull
}), { timeSec: 0, input: 0, cached: 0, output: 0, costCached: 0, costFull: 0 });
TOTALS.cacheRate = (TOTALS.cached / TOTALS.input) * 100;
TOTALS.mult = TOTALS.costFull / TOTALS.costCached;

const fmtNum = (n) => Math.round(n).toLocaleString("en-US");
const fmtWan = (n) => t().wan(n);
const fmtUsd = (n) => "$" + n.toFixed(2);
const fmtDur = (s) => { const m = Math.floor(s / 60), r = Math.round(s % 60); return m ? `${m}m${String(r).padStart(2, "0")}s` : `${s.toFixed(1)}s`; };

const CATS = ["全部", ...Array.from(new Set(RUNS.map((r) => r.track)))];
const SORTS = ["按实验顺序", "按费用从高到低", "按耗时从长到短"];
const state = {
  view: "sphere",
  savedOnly: false,
  cat: "全部",
  sort: 0,
  query: "",
  bookmarks: new Set(JSON.parse(localStorage.getItem("arena.ep01.saved") || "[]")),
  yaw: 0, pitch: 0, zoom: 1, targetZoom: 1, spin: 0, tilt: 0, paused: false,
  activeId: null, mediaIdx: 0, infoTab: "summary"
};

const stage = $("#stage"), world = $("#world"), tip = $("#tip");
const modalDetail = $("#modal-detail"), modalBill = $("#modal-bill");

const cardPool = RUNS.map((r) => {
  const btn = document.createElement("button");
  btn.className = "card";
  btn.type = "button";
  btn.innerHTML = `<img draggable="false" src="${r.cover}" alt="${rTitle(r)}">
    <div class="card-cap"><strong>${rTitle(r)}</strong><span>${fmtUsd(r.costCached)}</span></div>`;
  btn.onpointerenter = (e) => {
    if (drag || e.pointerType === "touch") return;
    hoverBtn = btn;
    tip.innerHTML = `${rTrack(r)} · ${fmtDur(r.timeSec)} <b>${fmtUsd(r.costCached)}</b>`;
    tip.hidden = false;
  };
  btn.onpointerleave = () => { hoverBtn = null; tip.hidden = true; };
  world.append(btn);
  return { btn, run: r, pose: null };
});

let visible = [];
let drag = null, hoverBtn = null;

function getFiltered() {
  const q = state.query.trim().toLowerCase();
  const list = RUNS.filter((r) => {
    if (state.savedOnly && !state.bookmarks.has(r.id)) return false;
    if (state.cat !== "全部" && r.track !== state.cat) return false;
    if (!q) return true;
    return `${r.title} ${rTitle(r)} ${r.track} ${rTrack(r)} ${r.summary} ${rSummary(r)} ${r.caveat} ${rCaveat(r)}`.toLowerCase().includes(q);
  });
  if (state.sort === 1) list.sort((a, b) => b.costCached - a.costCached);
  else if (state.sort === 2) list.sort((a, b) => b.timeSec - a.timeSec);
  else list.sort((a, b) => a.idx - b.idx);
  return list;
}

function applyStaticLang() {
  const L = t();
  document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
  document.title = L.docTitle;
  $("header h1 span").textContent = L.brand;
  $("#btn-all").innerHTML = `${L.all} <small id="all-num">(${RUNS.length})</small>`;
  $("#btn-saved").innerHTML = `${svgIcon("heart")}${L.saved} <small id="saved-num">(${state.bookmarks.size})</small>`;
  $("#search").placeholder = L.search;
  $("#empty").textContent = L.empty;
  $("#btn-lang").textContent = L.langBtn;
  $("#b-copy").textContent = L.copyMd;
  cardPool.forEach((c) => {
    const title = rTitle(c.run);
    c.btn.querySelector("img").alt = title;
    c.btn.querySelector(".card-cap strong").textContent = title;
  });
  $$("#menu-cat button").forEach((b, i) => { b.textContent = L.tracks[CATS[i]] || CATS[i]; });
  $$("#menu-sort button").forEach((b, i) => { b.textContent = L.sorts[i] || SORTS[i]; });
}

function refresh() {
  const L = t();
  visible = getFiltered();
  $("#all-num").textContent = `(${RUNS.length})`;
  $("#btn-bill").textContent = L.billBtn(fmtUsd(TOTALS.costCached));
  $("#saved-num").textContent = `(${state.bookmarks.size})`;
  $("#btn-all").classList.toggle("on", !state.savedOnly);
  $("#btn-saved").classList.toggle("on", state.savedOnly);
  $("#btn-filter").classList.toggle("active", state.cat !== "全部");

  const isTable = state.view === "table";
  const isSphere = state.view === "sphere";
  stage.classList.toggle("scroll-mode", isTable);
  world.hidden = isTable || !visible.length;
  $("#table-wrap").hidden = !isTable || !visible.length;
  $("#empty").hidden = !!visible.length;
  $("#sphere-left-ctrl").hidden = !isSphere;
  $("#sphere-right-ctrl").hidden = !isSphere;

  const visIds = new Set(visible.map((r) => r.id));
  cardPool.forEach((c) => { c.btn.hidden = !visIds.has(c.run.id); });

  if (isTable && visible.length) renderTable(visible);
}

/**
 * 3-Tier Adaptive 3D Spatial Layout Engine (scales cleanly with real item count N):
 * - Tier 1 (N <= 10): Wide Cinematic 3D Arc / Cylinder Ring — horizontal clean gallery, zero messy vertical overlap
 * - Tier 2 (11 <= N <= 30): Multi-Band Staggered Orbital Rings (2–3 latitude bands, brick-staggered phase)
 * - Tier 3 (N >= 31): Full Fibonacci 3D Sphere (compact card scale proportional to 1/sqrt(N))
 */
const golden = Math.PI * (3 - Math.sqrt(5));
let lastTime = performance.now();

function compute3DPose(slot, n, w, h) {
  const zScale = state.zoom;
  if (n === 1) return [0, 0, 0, 0, 0, 1.15 * zScale, 1, 200];

  // Tier 1: N <= 10 -> Clean Horizontal 3D Cylinder Ring (IMAX Gallery)
  if (n <= 10) {
    const radius = Math.min(w * 0.44, Math.max(400, n * 76)) * zScale;
    const angle = (slot / n) * Math.PI * 2 + state.yaw;
    const sinA = Math.sin(angle);
    const cosA = Math.cos(angle);
    const depth = (cosA + 1) / 2; // 0 (back) -> 1 (front)
    const x = sinA * radius;
    const z = (cosA - 0.35) * radius * 0.65;
    const y = Math.sin(angle * 2) * 14 + state.pitch * 90 * (cosA - 0.2);
    const scale = (0.58 + Math.pow(depth, 1.2) * 0.56) * Math.min(1, w / 1200) * zScale;
    const tiltY = -sinA * 26;
    const tiltX = state.pitch * 12;
    const opacity = 0.16 + Math.pow(depth, 1.4) * 0.84;
    return [x, y, z, tiltX, tiltY, scale, opacity, Math.round(depth * 200)];
  }

  // Tier 2: 11 <= N <= 30 -> 3-Band Staggered Orbital Rings
  if (n <= 30) {
    const bands = n <= 18 ? 2 : 3;
    const bandIdx = slot % bands;
    const perBand = Math.ceil(n / bands);
    const posInBand = Math.floor(slot / bands);
    const latDeg = bands === 2 ? (bandIdx === 0 ? -20 : 20) : (bandIdx - 1) * 26;
    const lat = (latDeg * Math.PI) / 180;
    const phaseShift = (bandIdx * Math.PI) / perBand;
    const lon = (posInBand / perBand) * Math.PI * 2 + phaseShift + state.yaw;
    const radius = Math.min(w * 0.42, Math.max(360, h * 0.46)) * zScale;
    const cosLat = Math.cos(lat);
    const x0 = Math.sin(lon) * cosLat;
    const y0 = Math.sin(lat);
    const z0 = Math.cos(lon) * cosLat;
    const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    const y = y0 * cp - z0 * sp;
    const z = y0 * sp + z0 * cp;
    const depth = (z + 1) / 2;
    const cardScale = (0.48 + depth * 0.34) * zScale;
    return [x0 * radius * 1.15, y * radius * 0.85, z * radius * 0.6, y * 16, -x0 * 24, cardScale, 0.15 + depth * 0.85, Math.round(depth * 200)];
  }

  // Tier 3: N >= 31 -> Full Fibonacci 3D Sphere (scales up to 50–630+ items)
  const radius = Math.min(w * 0.42, Math.max(320, h * 0.46)) * zScale;
  const lat = Math.asin(1 - (2 * (slot + 0.5)) / n);
  const lon = slot * golden + state.yaw;
  const cosLat = Math.cos(lat);
  const x0 = Math.sin(lon) * cosLat;
  const y0 = -Math.sin(lat);
  const z0 = Math.cos(lon) * cosLat;
  const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
  const y = y0 * cp - z0 * sp;
  const z = y0 * sp + z0 * cp;
  const depth = (z + 1) / 2;
  const baseScale = Math.max(0.28, Math.min(0.58, 3.2 / Math.sqrt(n)));
  const cardScale = baseScale * (0.68 + depth * 0.52) * zScale;
  return [x0 * radius, y * radius, z * radius * 0.75, y * 22, -x0 * 28, cardScale, 0.12 + depth * 0.88, Math.round(depth * 300)];
}

function animate(now) {
  const dt = Math.min(48, Math.max(0, now - lastTime));
  lastTime = now;
  const ease = 1 - Math.exp(-dt / 120);

  if (state.view === "sphere" && !drag && !modalDetail.open && !modalBill.open) {
    state.yaw += dt * (state.spin + (state.paused || hoverBtn ? 0 : 0.00016));
    state.pitch += dt * state.tilt;
    state.pitch = Math.max(-0.55, Math.min(0.55, state.pitch));
    state.spin *= Math.exp(-dt / 260);
    state.tilt *= Math.exp(-dt / 260);
  }
  state.zoom += (state.targetZoom - state.zoom) * ease;

  if (state.view !== "table" && visible.length) {
    const w = innerWidth, h = innerHeight;
    const n = visible.length;
    const cols = w <= 760 ? 1 : w <= 1120 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const gapX = Math.min(410, (w - 80) / cols);
    const gapY = 248;

    visible.forEach((run, slot) => {
      const card = cardPool.find((c) => c.run.id === run.id);
      if (!card) return;
      let target;
      if (state.view === "sphere") {
        target = compute3DPose(slot, n, w, h);
      } else {
        const col = slot % cols, row = Math.floor(slot / cols);
        const rowCols = Math.min(cols, n - row * cols);
        const gx = (col - (rowCols - 1) / 2) * gapX;
        const gy = (row - (rows - 1) / 2) * gapY;
        const gScale = Math.min(1, (gapX - 24) / 380);
        target = [gx, gy, 0, 0, 0, gScale, 1, 100 - slot];
      }

      if (!card.pose) card.pose = target.slice();
      for (let k = 0; k < 7; k++) card.pose[k] += (target[k] - card.pose[k]) * ease;
      card.pose[7] = target[7];

      const [tx, ty, tz, rx, ry, sc, op, zi] = card.pose;
      card.btn.style.transform = `perspective(1450px) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      card.btn.style.opacity = op.toFixed(3);
      card.btn.style.zIndex = String(zi);
    });
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// Pointer drag & click
stage.onpointerdown = (e) => {
  if (e.button !== 0 || state.view === "table") return;
  tip.hidden = true; state.spin = state.tilt = 0;
  drag = { sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, card: e.target.closest(".card"), moved: false };
  stage.setPointerCapture(e.pointerId);
};
stage.onpointermove = (e) => {
  if (!drag) {
    if (!tip.hidden) {
      tip.style.left = Math.min(innerWidth - tip.offsetWidth - 12, e.clientX + 14) + "px";
      tip.style.top = Math.min(innerHeight - tip.offsetHeight - 12, e.clientY + 18) + "px";
    }
    return;
  }
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) drag.moved = true;
  if (!drag.moved || state.view !== "sphere") return;
  stage.classList.add("drag");
  state.spin = (e.clientX - drag.lx) * 0.00035;
  state.tilt = (drag.ly - e.clientY) * 0.00028;
  state.yaw += state.spin * 16;
  state.pitch = Math.max(-0.55, Math.min(0.55, state.pitch + state.tilt * 16));
  drag.lx = e.clientX; drag.ly = e.clientY;
};
stage.onpointerup = () => {
  const clicked = drag && !drag.moved && drag.card;
  drag = null; stage.classList.remove("drag");
  if (clicked) {
    const found = cardPool.find((c) => c.btn === clicked);
    if (found) openDetail(found.run.id);
  }
};
stage.onpointercancel = () => { drag = null; stage.classList.remove("drag"); };
stage.onwheel = (e) => {
  if (state.view !== "sphere") return;
  e.preventDefault();
  state.targetZoom = Math.max(0.6, Math.min(1.65, state.targetZoom * Math.exp(-e.deltaY * 0.001)));
};

function renderTable(list) {
  const sub = list.reduce((a, r) => ({
    timeSec: a.timeSec + r.timeSec, input: a.input + r.input, cached: a.cached + r.cached,
    output: a.output + r.output, costCached: a.costCached + r.costCached, costFull: a.costFull + r.costFull
  }), { timeSec: 0, input: 0, cached: 0, output: 0, costCached: 0, costFull: 0 });
  const subRate = sub.input ? (sub.cached / sub.input) * 100 : 0;

  const L = t();
  $("#table-wrap").innerHTML = `<div class="t-card">
    <div class="t-head">
      <span>${L.tableMeta}</span>
      <div class="t-actions"><button id="t-copy" type="button">${L.copyMd}</button><button id="t-csv" type="button">${L.exportCsv}</button></div>
    </div>
    <table class="data-table">
      <thead><tr><th>${L.th[0]}</th><th>${L.th[1]}</th><th class="num">${L.th[2]}</th><th class="num">${L.th[3]}</th><th class="num">${L.th[4]}</th><th class="num">${L.th[5]}</th><th class="num">${L.th[6]}</th><th class="num">${L.th[7]}</th></tr></thead>
      <tbody>${list.map((r) => `<tr data-id="${r.id}">
        <td><strong>${rTitle(r)}</strong></td><td>${rTrack(r)}</td><td class="num">${fmtDur(r.timeSec)}</td>
        <td class="num">${fmtNum(r.input)}</td><td class="num">${r.cacheRate.toFixed(1)}%</td><td class="num">${fmtNum(r.output)}</td>
        <td class="num gold">${fmtUsd(r.costCached)}</td><td class="num">${fmtUsd(r.costFull)}</td>
      </tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="2">${L.totalRow(list.length)}</td><td class="num">${fmtDur(sub.timeSec)}</td>
        <td class="num">${fmtNum(sub.input)}</td><td class="num">${subRate.toFixed(1)}%</td><td class="num">${fmtNum(sub.output)}</td>
        <td class="num gold">${fmtUsd(sub.costCached)}</td><td class="num">${fmtUsd(sub.costFull)}</td></tr></tfoot>
    </table>
  </div>`;
  $$("#table-wrap tbody tr").forEach((tr) => { tr.onclick = () => openDetail(tr.dataset.id); });
  $("#t-copy").onclick = copyMarkdown;
  $("#t-csv").onclick = exportCsv;
}

function openDetail(id) {
  state.activeId = id; state.mediaIdx = 0; state.infoTab = "summary";
  renderDetailHead(); renderDetailMedia(); renderDetailInfo();
  if (!modalDetail.open) modalDetail.showModal();
  modalDetail.querySelector(".modal-shell").focus();
}

function renderDetailHead() {
  const item = RUNS.find((r) => r.id === state.activeId);
  if (!item) return;
  const nav = visible.length ? visible : RUNS;
  const pos = Math.max(0, nav.findIndex((r) => r.id === item.id));
  $("#d-tag").textContent = `${rTrack(item)} · ${item.effort}`;
  $("#d-title").textContent = rTitle(item);
  const fav = state.bookmarks.has(item.id);
  $("#d-fav").innerHTML = svgIcon("heart");
  $("#d-fav").title = fav ? t().favRemove : t().favAdd;
  $("#d-fav").classList.toggle("fav-on", fav);
  $("#d-prev").onclick = () => openDetail(nav[(pos - 1 + nav.length) % nav.length].id);
  $("#d-next").onclick = () => openDetail(nav[(pos + 1) % nav.length].id);
  $("#d-fav").onclick = () => {
    if (state.bookmarks.has(item.id)) state.bookmarks.delete(item.id); else state.bookmarks.add(item.id);
    localStorage.setItem("arena.ep01.saved", JSON.stringify([...state.bookmarks]));
    renderDetailHead(); applyStaticLang();
refresh();
  };
}

function renderDetailMedia() {
  const item = RUNS.find((r) => r.id === state.activeId);
  if (!item) return;
  const m = item.media[state.mediaIdx] || item.media[0];
  const liveItem = item.media.find((x) => x.type === "iframe");
  const openBtn = liveItem
    ? `<a target="_blank" rel="noopener" href="${liveItem.src}" style="margin-left:auto;padding:4px 12px;border-radius:6px;font-size:12px;font-weight:600;text-decoration:none;background:rgba(229,184,105,0.18);border:1px solid rgba(229,184,105,0.55);color:#e5b869">${t().openFull}</a>`
    : "";
  const sw = (item.media.length > 1 || openBtn)
    ? `<div class="m-switch">${item.media.map((x, i) => `<button class="${i === state.mediaIdx ? "on" : ""}" data-i="${i}" type="button">${rMediaLabel(item, i, x.label)}</button>`).join("")}${openBtn}</div>`
    : "";
  const body = m.type === "video"
    ? `<div class="m-box"><video controls autoplay loop muted playsinline poster="${m.poster || ""}" src="${m.src}"></video></div>`
    : m.type === "iframe"
      ? `<div class="m-box"><iframe src="${m.src}" style="width:100%;height:100%;border:0"></iframe></div>`
      : `<div class="m-box"><img src="${m.src}" alt="${rMediaLabel(item, state.mediaIdx, m.label)}"></div>`;
  $("#d-media").innerHTML = sw + body;
  $$("#d-media .m-switch button").forEach((b) => { b.onclick = () => { state.mediaIdx = Number(b.dataset.i); renderDetailMedia(); }; });
}

function renderDetailInfo() {
  const item = RUNS.find((r) => r.id === state.activeId);
  if (!item) return;
  const L = t();
  const body = state.infoTab === "summary"
    ? `<p class="i-text">${rSummary(item)}</p>
       <div class="i-warn">${rCaveat(item)}</div>
       <dl class="i-grid">
         <div class="i-cell"><dt>${L.kDur}</dt><dd>${fmtDur(item.timeSec)}</dd></div>
         <div class="i-cell"><dt>${L.kCost}</dt><dd class="gold">${fmtUsd(item.costCached)} / ${fmtUsd(item.costFull)}</dd></div>
         <div class="i-cell"><dt>${L.kIn}</dt><dd>${fmtWan(item.input)} · ${item.cacheRate.toFixed(1)}%</dd></div>
         <div class="i-cell"><dt>${L.kOut}</dt><dd>${fmtNum(item.output)}</dd></div>
       </dl>`
    : `<div class="prompt-box">${rPrompt(item)}</div>
       <button class="copy-btn" id="copy-prompt" type="button">${L.copyPrompt}</button>`;

  $("#d-info").innerHTML = `<div class="i-tabs">
    <button class="${state.infoTab === "summary" ? "on" : ""}" data-t="summary" type="button">${L.tabSummary}</button>
    <button class="${state.infoTab === "prompt" ? "on" : ""}" data-t="prompt" type="button">${L.tabPrompt}</button>
  </div>${body}`;
  $$("#d-info .i-tabs button").forEach((b) => { b.onclick = () => { state.infoTab = b.dataset.t; renderDetailInfo(); }; });
  const cp = $("#copy-prompt");
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(rPrompt(item)); toast(L.toastPrompt); } catch {} };
}

function openBill() {
  const L = t();
  $("#bill-title").textContent = L.billTitle(RUNS.length);
  $("#b-content").innerHTML = `
    <dl class="i-grid">
      <div class="i-cell"><dt>${L.bCached}</dt><dd class="gold">${fmtUsd(TOTALS.costCached)}</dd></div>
      <div class="i-cell"><dt>${L.bFull(TOTALS.mult.toFixed(1))}</dt><dd>${fmtUsd(TOTALS.costFull)}</dd></div>
      <div class="i-cell"><dt>${L.bDur}</dt><dd>${fmtDur(TOTALS.timeSec)}</dd></div>
      <div class="i-cell"><dt>${L.bIn}</dt><dd>${fmtWan(TOTALS.input)} · ${TOTALS.cacheRate.toFixed(1)}%</dd></div>
    </dl>
    <table class="data-table">
      <thead><tr><th>${L.bTh[0]}</th><th class="num">${L.bTh[1]}</th><th class="num">${L.bTh[2]}</th><th class="num">${L.bTh[3]}</th><th class="num">${L.bTh[4]}</th></tr></thead>
      <tbody>${RUNS.map((r) => `<tr><td>${rTitle(r)}</td><td class="num">${fmtDur(r.timeSec)}</td><td class="num">${fmtWan(r.input)}</td><td class="num gold">${fmtUsd(r.costCached)}</td><td class="num">${fmtUsd(r.costFull)}</td></tr>`).join("")}</tbody>
    </table>`;
  modalBill.showModal();
  modalBill.querySelector(".modal-shell").focus();
}

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.id); toast.id = setTimeout(() => { t.hidden = true; }, 1800);
}

async function copyMarkdown() {
  const md = [
    "| 项目 | 赛道 | 耗时 | Input | 缓存 | Output | 含缓存 | 全价 | 避坑 |",
    "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |",
    ...visible.map((r) => `| ${r.title} | ${r.track} | ${fmtDur(r.timeSec)} | ${fmtNum(r.input)} | ${r.cacheRate.toFixed(1)}% | ${fmtNum(r.output)} | ${fmtUsd(r.costCached)} | ${fmtUsd(r.costFull)} | ${r.caveat} |`)
  ].join("\n");
  try { await navigator.clipboard.writeText(md); toast("已复制 Markdown"); } catch {}
}

function exportCsv() {
  const csv = [
    "项目,赛道,耗时(s),Input,Cached,Output,含缓存($),全价($),避坑",
    ...visible.map((r) => `"${r.title}","${r.track}",${r.timeSec},${r.input},${r.cached},${r.output},${r.costCached.toFixed(2)},${r.costFull.toFixed(2)},"${r.caveat.replace(/"/g, '""')}"`)
  ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = "model-arena-ep01.csv"; a.click(); toast("已导出 CSV");
}

function closeMenus() { $$(".menu").forEach((m) => { m.hidden = true; }); }
document.addEventListener("click", closeMenus);

function buildMenu(btnSel, menuSel, labels, onPick) {
  const m = $(menuSel);
  labels.forEach((l, i) => {
    const b = document.createElement("button"); b.textContent = l; b.type = "button";
    if (!i) b.className = "on";
    b.onclick = () => { m.querySelector(".on")?.classList.remove("on"); b.className = "on"; onPick(l, i); applyStaticLang();
refresh(); };
    m.append(b);
  });
  $(btnSel).onclick = (e) => { e.stopPropagation(); const was = m.hidden; closeMenus(); m.hidden = !was; };
}

buildMenu("#btn-filter", "#menu-cat", CATS, (l) => { state.cat = l; });
buildMenu("#btn-sort", "#menu-sort", SORTS, (_, i) => { state.sort = i; });

$("#btn-all").onclick = () => { state.savedOnly = false; applyStaticLang();
refresh(); };
$("#btn-saved").onclick = () => { state.savedOnly = true; applyStaticLang();
refresh(); };
$("#search").oninput = (e) => { state.query = e.target.value; applyStaticLang();
refresh(); };
$("#btn-bill").onclick = openBill;
$("#btn-lang").onclick = () => {
  lang = lang === "zh" ? "en" : "zh";
  localStorage.setItem("arena.ep01.lang", lang);
  applyStaticLang();
  refresh();
  if (modalDetail.open) { renderDetailHead(); renderDetailMedia(); renderDetailInfo(); }
  if (modalBill.open) openBill();
};
$("#b-copy").onclick = copyMarkdown;
$("#d-close").onclick = () => modalDetail.close();
$("#b-close").onclick = () => modalBill.close();
modalDetail.onclick = (e) => { if (e.target === modalDetail) modalDetail.close(); };
modalBill.onclick = (e) => { if (e.target === modalBill) modalBill.close(); };

$$("[data-view]").forEach((b) => {
  b.onclick = () => {
    $$("[data-view]").forEach((x) => x.classList.remove("on"));
    b.classList.add("on"); state.view = b.dataset.view; applyStaticLang();
refresh();
  };
});
$("#btn-pause").onclick = (e) => {
  state.paused = !state.paused;
  e.currentTarget.title = state.paused ? "继续旋转" : "暂停旋转";
  e.currentTarget.innerHTML = svgIcon(state.paused ? "play" : "pause");
};
$("#btn-full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
$("#btn-minus").onclick = () => { state.targetZoom = Math.max(0.6, state.targetZoom / 1.15); };
$("#btn-plus").onclick = () => { state.targetZoom = Math.min(1.65, state.targetZoom * 1.15); };
$("#btn-reset").onclick = () => { state.yaw = 0; state.pitch = 0; state.spin = state.tilt = 0; state.targetZoom = 1; };

document.addEventListener("keydown", (e) => {
  if (modalDetail.open) {
    if (e.key === "ArrowLeft") $("#d-prev").click();
    if (e.key === "ArrowRight") $("#d-next").click();
    return;
  }
  if (e.key === "/" && document.activeElement !== $("#search")) { e.preventDefault(); $("#search").focus(); }
  if (e.key === "Escape") { $("#search").blur(); closeMenus(); }
});

applyStaticLang();
refresh();
