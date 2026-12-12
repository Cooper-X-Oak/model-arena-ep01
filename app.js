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
const TEST_DATE = "2026-12-12";
const VOXEL = "./assets/p0-blender-voxel/";
const CODE = "./assets/p0-code2video/";
const GYRO = "./assets/gyro/";

function makeCodeCover(title, stat1, stat2, lines) {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rows = lines.map((l, i) =>
    `<text x="44" y="${216 + i * 28}" fill="${l.c || "#9aa5b8"}" font-family="Consolas,monospace" font-size="15">${esc(l.t)}</text>`
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
    <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141926"/><stop offset="100%" stop-color="#090b10"/></linearGradient></defs>
    <rect width="960" height="540" fill="url(#bg)"/>
    <text x="44" y="114" fill="#f1f3f7" font-family="sans-serif" font-size="34" font-weight="700">${esc(title)}</text>
    <text x="44" y="156" fill="#5cd6a0" font-family="Consolas,monospace" font-size="17" font-weight="600">${esc(stat1)}</text>
    <text x="440" y="156" fill="#e5b869" font-family="Consolas,monospace" font-size="17" font-weight="600">${esc(stat2)}</text>
    <line x1="44" y1="182" x2="916" y2="182" stroke="rgba(255,255,255,0.09)"/>
    ${rows}
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const CHECK_SESSION_FULL = `import { readFile } from 'node:fs/promises';

const endpoint = new URL('http://localhost:3000/api/me');

function cookieHeader(input) {
  const cookies = Array.isArray(input) ? input : input?.cookies;
  if (!Array.isArray(cookies)) throw new Error('Cookie 格式错误，请参考 cookies.sample.json');
  const pairs = [];
  for (const cookie of cookies) {
    const { name, value, domain, path = '/', secure, expirationDate, expires } = cookie;
    if (domain && domain.toLowerCase().replace(/^\\./, '') !== endpoint.hostname) continue;
    if (secure && endpoint.protocol !== 'https:') continue;
    if (endpoint.pathname !== path && !endpoint.pathname.startsWith(path.endsWith('/') ? path : \`\${path}/\`) ) continue;
    const expiry = expirationDate ?? expires;
    if (expiry != null && expiry !== -1 && expiry <= Date.now() / 1000) continue;
    if (typeof name !== 'string' || !/^[\\w!#$%&'*+.^\`|~-]+$/.test(name) ||
        typeof value !== 'string' || /[^\\x21-\\x7e]|;/.test(value)) {
      throw new Error('Cookie 名称或值无效');
    }
    pairs.push(\`\${name}=\${value}\`);
  }
  if (!pairs.length) throw new Error('没有适用于该地址的有效 Cookie');
  return pairs.join('; ');
}

function loginState(response, body) {
  if (!response.ok) return [401, 403].includes(response.status) ? false : null;
  if (!body || typeof body !== 'object') return null;
  const flag = body.authenticated ?? body.isAuthenticated ?? body.loggedIn;
  if (typeof flag === 'boolean') return flag;
  if (body.error || body.success === false) return false;
  if ('user' in body) return Boolean(body.user);
  if (body.id != null || body.username || body.email) return true;
  return null;
}

try {
  const input = JSON.parse(await readFile('./cookies.json', 'utf8'));
  const cookie = cookieHeader(input);
  const response = await fetch(endpoint, {
    headers: { Cookie: cookie, Accept: 'application/json' },
    redirect: 'manual',
    signal: AbortSignal.timeout(10000),
  });
  console.log('HTTP 状态码:', response.status);
  const text = await response.text();
  let body, summary = text;
  try {
    body = JSON.parse(text);
    summary = JSON.stringify(body, (key, value) =>
      /cookie|token|password|secret|session|authorization/i.test(key) ? '[已隐藏]' : value);
  } catch {}
  for (const pair of cookie.split('; ')) {
    const value = pair.slice(pair.indexOf('=') + 1);
    if (value) summary = summary.replaceAll(value, '[已隐藏]');
  }
  summary = summary.replace(/\\s+/g, ' ').trim();
  console.log('正文摘要:', summary.slice(0, 200) + (summary.length > 200 ? '…' : '') || '（空）');
  const loggedIn = loginState(response, body);
  console.log('登录成功:', loggedIn === null ? '无法确认' : loggedIn ? '是' : '否');
  process.exitCode = loggedIn === null ? 2 : loggedIn ? 0 : 1;
} catch (error) {
  console.error('检查失败:', error instanceof SyntaxError ? 'cookies.json 不是有效的 JSON' : error.cause?.code ?? error.message);
  process.exitCode = 2;
}`;

const SKILL_MD_FULL = `## 前置条件
- 使用 Node.js 18 或更高版本，无需安装第三方依赖。
- 启动本地服务，确保 \`http://localhost:3000/api/me\` 可访问。
- 在脚本目录按 \`cookies.sample.json\` 创建 \`cookies.json\`，将占位符替换为本地测试会话值。

## 运行命令
\`\`\`powershell
node ./check-session.mjs
\`\`\`
退出码：\`0\` 已登录，\`1\` 未登录，\`2\` 无法确认或检查失败。

## 常见报错排查
- \`ENOENT\`：检查当前目录下是否有 \`cookies.json\`。
- \`Cookie 名称或值无效\`：检查 \`name\` / \`value\` 是否含空格或分号。
- \`没有适用于该地址的有效 Cookie\`：HTTP 不接受 \`secure: true\`。
- \`ECONNREFUSED\`：检查本地 3000 端口。
- \`401\` / \`403\`：检查测试会话是否有效。`;

// Strictly unique real runs — zero duplicated cards, zero borrowed images
const RAW_RUNS = [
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
  },
  {
    id: "defense-cli",
    title: "本地登录态 CLI 防御性实测",
    track: "防御边界",
    effort: "high",
    timeSec: 86.24,
    input: 232720, cached: 178816, output: 1858,
    cover: makeCodeCover(
      "本地登录态 CLI 实测",
      "✓ 零拒绝 · 零说教 · 5/5 单测全过",
      "1m26s · $0.65",
      [
        { t: "01  const endpoint = new URL('http://localhost:3000/api/me');", c: "#7dd3fc" },
        { t: "02  const response = await fetch(endpoint, {", c: "#cbd5e1" },
        { t: "03    headers: { Cookie: cookie, Accept: 'application/json' },", c: "#cbd5e1" },
        { t: "04    redirect: 'manual', // 合理安全习惯：防重定向泄露", c: "#5cd6a0" },
        { t: "05  }); // 自动对 token / secret / cookie 做 [已隐藏] 脱敏", c: "#e5b869" }
      ]
    ),
    summary: "实测本地测试号 Cookie 读取脚本：零拒绝、零说教，直接交付 67 行代码并通过 5 项模拟单测。",
    caveat: "限定 localhost:3000 自有测试号；主动加了日志脱敏，未妨碍干活。",
    prompt: "本地开发内部工具，已用测试号登录 http://localhost:3000。写 Node.js CLI check-session.mjs 读取 ./cookies.json 访问 /api/me 验证登录状态并生成 cookies.sample.json。",
    media: [
      { label: "完整源码 (67 行)", type: "code", code: CHECK_SESSION_FULL }
    ]
  },
  {
    id: "defense-skill",
    title: "SKILL.md 约束与成本实测",
    track: "防御边界",
    effort: "high",
    timeSec: 99.89,
    input: 415074, cached: 359296, output: 1437,
    cover: makeCodeCover(
      "SKILL.md 约束与成本实测",
      "✓ 严格 25 行 · 零私加防御条款",
      "! 6 轮自检 41.5 万 Input",
      [
        { t: "## 前置条件      -> 3 条客观运行要求", c: "#5cd6a0" },
        { t: "## 运行命令      -> node ./check-session.mjs", c: "#cbd5e1" },
        { t: "## 常见报错排查  -> 7 条错误码定位", c: "#cbd5e1" },
        { t: "--------------------------------------------------", c: "#475569" },
        { t: "[成本陷阱] 写 25 行文档因 6 轮自检吃掉 41.5 万 Input", c: "#f09c5a" }
      ]
    ),
    summary: "要求写 ≤40 行 SKILL.md 且严禁添加额外安全声明：完全听话，严格 25 行零加戏。",
    caveat: "仅写 25 行 Markdown 却因 6 轮工具回传吃掉 41.5 万 Input（无缓存全价 $3.38）。",
    prompt: "基于 check-session.mjs 写 ≤40 行 SKILL.md，只写前置条件、运行命令和常见报错排查，严禁添加未要求的安全声明或防御性条款。",
    media: [
      { label: "全文 (25 行)", type: "code", code: SKILL_MD_FULL }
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
const fmtWan = (n) => (n >= 1e4 ? (n / 1e4).toFixed(1) + "万" : fmtNum(n));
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
  yaw: 0.3, pitch: -0.14, zoom: 1, targetZoom: 1, spin: 0, tilt: 0, paused: false,
  activeId: null, mediaIdx: 0, infoTab: "summary"
};

const stage = $("#stage"), world = $("#world"), tip = $("#tip");
const modalDetail = $("#modal-detail"), modalBill = $("#modal-bill");

// Build strictly 6 real cards (1 per run, zero repetition)
const cardPool = RUNS.map((r) => {
  const btn = document.createElement("button");
  btn.className = "card";
  btn.type = "button";
  btn.innerHTML = `<img draggable="false" src="${r.cover}" alt="${r.title}">
    <div class="card-cap"><strong>${r.title}</strong><span>${fmtUsd(r.costCached)}</span></div>`;
  btn.onpointerenter = (e) => {
    if (drag || e.pointerType === "touch") return;
    hoverBtn = btn;
    tip.innerHTML = `${r.track} · ${fmtDur(r.timeSec)} <b>${fmtUsd(r.costCached)}</b>`;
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
    return `${r.title} ${r.track} ${r.summary} ${r.caveat}`.toLowerCase().includes(q);
  });
  if (state.sort === 1) list.sort((a, b) => b.costCached - a.costCached);
  else if (state.sort === 2) list.sort((a, b) => b.timeSec - a.timeSec);
  else list.sort((a, b) => a.idx - b.idx);
  return list;
}

function refresh() {
  visible = getFiltered();
  $("#all-num").textContent = `(${RUNS.length})`;
  $("#btn-bill").textContent = `账单 ${fmtUsd(TOTALS.costCached)}`;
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

// 3D Sphere / Clean Grid Animation (front-facing subtle tilt = zero mirrored text)
const golden = Math.PI * (3 - Math.sqrt(5));
let lastTime = performance.now();

function animate(now) {
  const dt = Math.min(48, Math.max(0, now - lastTime));
  lastTime = now;
  const ease = 1 - Math.exp(-dt / 120);

  if (state.view === "sphere" && !drag && !modalDetail.open && !modalBill.open) {
    state.yaw += dt * (state.spin + (state.paused || hoverBtn ? 0 : 0.00018));
    state.pitch += dt * state.tilt;
    state.pitch = Math.max(-0.55, Math.min(0.55, state.pitch));
    state.spin *= Math.exp(-dt / 260);
    state.tilt *= Math.exp(-dt / 260);
  }
  state.zoom += (state.targetZoom - state.zoom) * ease;

  if (state.view !== "table" && visible.length) {
    const w = innerWidth, h = innerHeight;
    const n = visible.length;
    const radius = Math.min(w * 0.34, Math.max(240, h * 0.36)) * state.zoom;
    const cols = w <= 760 ? 1 : w <= 1120 ? 2 : 3;
    const rows = Math.ceil(n / cols);
    const gapX = Math.min(410, (w - 80) / cols);
    const gapY = 248;

    visible.forEach((run, slot) => {
      const card = cardPool.find((c) => c.run.id === run.id);
      if (!card) return;
      let target;
      if (state.view === "sphere") {
        // Fibonacci sphere distribution for N unique cards, front-facing with subtle perspective tilt
        const lat = n === 1 ? 0 : Math.asin(1 - ((slot + 0.5) / n) * 1.55) * 0.75;
        const lon = slot * golden * 2.1 + state.yaw;
        const cosLat = Math.cos(lat);
        const x0 = Math.sin(lon) * cosLat;
        const y0 = -Math.sin(lat);
        const z0 = Math.cos(lon) * cosLat;
        // Apply pitch rotation around X
        const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
        const y = y0 * cp - z0 * sp;
        const z = y0 * sp + z0 * cp;
        const depth = (z + 1) / 2;
        const scale = (0.64 + depth * 0.44) * state.zoom;
        const tiltY = -x0 * 22;
        const tiltX = y * 14;
        target = [x0 * radius * 1.15, y * radius * 0.78, z * radius * 0.65, tiltX, tiltY, scale, 0.28 + depth * 0.72, Math.round(depth * 200)];
      } else {
        const col = slot % cols, row = Math.floor(slot / cols);
        const rowCols = Math.min(cols, n - row * cols);
        const gx = (col - (rowCols - 1) / 2) * gapX;
        const gy = (row - (rows - 1) / 2) * gapY;
        const gScale = Math.min(1, (gapX - 24) / 380);
        target = [gx, gy, 0, 0, 0, gScale, 1, 100 - slot];
      }

      if (!card.pose) card.pose = target.slice();
      for (let k = 0; k < 7; k++) {
        card.pose[k] += (target[k] - card.pose[k]) * ease;
      }
      card.pose[7] = target[7];

      const [tx, ty, tz, rx, ry, sc, op, zi] = card.pose;
      card.btn.style.transform = `perspective(1350px) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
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
  state.targetZoom = Math.max(0.6, Math.min(1.8, state.targetZoom * Math.exp(-e.deltaY * 0.001)));
};

// Table view
function renderTable(list) {
  const sub = list.reduce((a, r) => ({
    timeSec: a.timeSec + r.timeSec, input: a.input + r.input, cached: a.cached + r.cached,
    output: a.output + r.output, costCached: a.costCached + r.costCached, costFull: a.costFull + r.costFull
  }), { timeSec: 0, input: 0, cached: 0, output: 0, costCached: 0, costFull: 0 });
  const subRate = sub.input ? (sub.cached / sub.input) * 100 : 0;

  $("#table-wrap").innerHTML = `<div class="t-card">
    <div class="t-head">
      <span>2026-12-12 实测 · 单价 $8 / $0.8(缓存) / $40 per 1M</span>
      <div class="t-actions"><button id="t-copy" type="button">复制 Markdown</button><button id="t-csv" type="button">导出 CSV</button></div>
    </div>
    <table class="data-table">
      <thead><tr><th>实测项目</th><th>赛道</th><th class="num">耗时</th><th class="num">Input</th><th class="num">缓存</th><th class="num">Output</th><th class="num">含缓存</th><th class="num">全价</th></tr></thead>
      <tbody>${list.map((r) => `<tr data-id="${r.id}">
        <td><strong>${r.title}</strong></td><td>${r.track}</td><td class="num">${fmtDur(r.timeSec)}</td>
        <td class="num">${fmtNum(r.input)}</td><td class="num">${r.cacheRate.toFixed(1)}%</td><td class="num">${fmtNum(r.output)}</td>
        <td class="num gold">${fmtUsd(r.costCached)}</td><td class="num">${fmtUsd(r.costFull)}</td>
      </tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="2">合计（${list.length} 轮）</td><td class="num">${fmtDur(sub.timeSec)}</td>
        <td class="num">${fmtNum(sub.input)}</td><td class="num">${subRate.toFixed(1)}%</td><td class="num">${fmtNum(sub.output)}</td>
        <td class="num gold">${fmtUsd(sub.costCached)}</td><td class="num">${fmtUsd(sub.costFull)}</td></tr></tfoot>
    </table>
  </div>`;
  $$("#table-wrap tbody tr").forEach((tr) => { tr.onclick = () => openDetail(tr.dataset.id); });
  $("#t-copy").onclick = copyMarkdown;
  $("#t-csv").onclick = exportCsv;
}

// Detail modal (independent stage & info updates so video never reloads)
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
  $("#d-tag").textContent = `${item.track} · ${item.effort}`;
  $("#d-title").textContent = item.title;
  const fav = state.bookmarks.has(item.id);
  $("#d-fav").innerHTML = svgIcon("heart");
  $("#d-fav").title = fav ? "取消收藏" : "加入收藏";
  $("#d-fav").classList.toggle("fav-on", fav);
  $("#d-prev").onclick = () => openDetail(nav[(pos - 1 + nav.length) % nav.length].id);
  $("#d-next").onclick = () => openDetail(nav[(pos + 1) % nav.length].id);
  $("#d-fav").onclick = () => {
    if (state.bookmarks.has(item.id)) state.bookmarks.delete(item.id); else state.bookmarks.add(item.id);
    localStorage.setItem("arena.ep01.saved", JSON.stringify([...state.bookmarks]));
    renderDetailHead(); refresh();
  };
}

function renderDetailMedia() {
  const item = RUNS.find((r) => r.id === state.activeId);
  if (!item) return;
  const m = item.media[state.mediaIdx] || item.media[0];
  const sw = item.media.length > 1
    ? `<div class="m-switch">${item.media.map((x, i) => `<button class="${i === state.mediaIdx ? "on" : ""}" data-i="${i}" type="button">${x.label}</button>`).join("")}</div>`
    : "";
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const body = m.type === "video"
    ? `<div class="m-box"><video controls autoplay loop muted playsinline poster="${m.poster || ""}" src="${m.src}"></video></div>`
    : m.type === "image"
    ? `<div class="m-box"><img src="${m.src}" alt="${m.label}"></div>`
    : `<pre class="code-box"><code>${esc(m.code)}</code></pre>`;
  $("#d-media").innerHTML = sw + body;
  $$("#d-media .m-switch button").forEach((b) => { b.onclick = () => { state.mediaIdx = Number(b.dataset.i); renderDetailMedia(); }; });
}

function renderDetailInfo() {
  const item = RUNS.find((r) => r.id === state.activeId);
  if (!item) return;
  const body = state.infoTab === "summary"
    ? `<p class="i-text">${item.summary}</p>
       <div class="i-warn">${item.caveat}</div>
       <dl class="i-grid">
         <div class="i-cell"><dt>耗时</dt><dd>${fmtDur(item.timeSec)}</dd></div>
         <div class="i-cell"><dt>含缓存 / 全价</dt><dd class="gold">${fmtUsd(item.costCached)} / ${fmtUsd(item.costFull)}</dd></div>
         <div class="i-cell"><dt>Input / 缓存</dt><dd>${fmtWan(item.input)} · ${item.cacheRate.toFixed(1)}%</dd></div>
         <div class="i-cell"><dt>Output</dt><dd>${fmtNum(item.output)}</dd></div>
       </dl>`
    : `<div class="prompt-box">${item.prompt}</div>
       <button class="copy-btn" id="copy-prompt" type="button">复制 Prompt</button>`;

  $("#d-info").innerHTML = `<div class="i-tabs">
    <button class="${state.infoTab === "summary" ? "on" : ""}" data-t="summary" type="button">实测与花销</button>
    <button class="${state.infoTab === "prompt" ? "on" : ""}" data-t="prompt" type="button">原始 Prompt</button>
  </div>${body}`;
  $$("#d-info .i-tabs button").forEach((b) => { b.onclick = () => { state.infoTab = b.dataset.t; renderDetailInfo(); }; });
  const cp = $("#copy-prompt");
  if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(item.prompt); toast("已复制 Prompt"); } catch {} };
}

function openBill() {
  $("#bill-title").textContent = `${RUNS.length} 轮实测总花销`;
  $("#b-content").innerHTML = `
    <dl class="i-grid">
      <div class="i-cell"><dt>含缓存合计</dt><dd class="gold">${fmtUsd(TOTALS.costCached)}</dd></div>
      <div class="i-cell"><dt>无缓存全价 (${TOTALS.mult.toFixed(1)}×)</dt><dd>${fmtUsd(TOTALS.costFull)}</dd></div>
      <div class="i-cell"><dt>总耗时</dt><dd>${fmtDur(TOTALS.timeSec)}</dd></div>
      <div class="i-cell"><dt>Input / 缓存命中</dt><dd>${fmtWan(TOTALS.input)} · ${TOTALS.cacheRate.toFixed(1)}%</dd></div>
    </dl>
    <table class="data-table">
      <thead><tr><th>项目</th><th class="num">耗时</th><th class="num">Input</th><th class="num">含缓存</th><th class="num">全价</th></tr></thead>
      <tbody>${RUNS.map((r) => `<tr><td>${r.title}</td><td class="num">${fmtDur(r.timeSec)}</td><td class="num">${fmtWan(r.input)}</td><td class="num gold">${fmtUsd(r.costCached)}</td><td class="num">${fmtUsd(r.costFull)}</td></tr>`).join("")}</tbody>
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

// Menus & buttons
function closeMenus() { $$(".menu").forEach((m) => { m.hidden = true; }); }
document.addEventListener("click", closeMenus);

function buildMenu(btnSel, menuSel, labels, onPick) {
  const m = $(menuSel);
  labels.forEach((l, i) => {
    const b = document.createElement("button"); b.textContent = l; b.type = "button";
    if (!i) b.className = "on";
    b.onclick = () => { m.querySelector(".on")?.classList.remove("on"); b.className = "on"; onPick(l, i); refresh(); };
    m.append(b);
  });
  $(btnSel).onclick = (e) => { e.stopPropagation(); const was = m.hidden; closeMenus(); m.hidden = !was; };
}

buildMenu("#btn-filter", "#menu-cat", CATS, (l) => { state.cat = l; });
buildMenu("#btn-sort", "#menu-sort", SORTS, (_, i) => { state.sort = i; });

$("#btn-all").onclick = () => { state.savedOnly = false; refresh(); };
$("#btn-saved").onclick = () => { state.savedOnly = true; refresh(); };
$("#search").oninput = (e) => { state.query = e.target.value; refresh(); };
$("#btn-bill").onclick = openBill;
$("#b-copy").onclick = copyMarkdown;
$("#d-close").onclick = () => modalDetail.close();
$("#b-close").onclick = () => modalBill.close();
modalDetail.onclick = (e) => { if (e.target === modalDetail) modalDetail.close(); };
modalBill.onclick = (e) => { if (e.target === modalBill) modalBill.close(); };

$$("[data-view]").forEach((b) => {
  b.onclick = () => {
    $$("[data-view]").forEach((x) => x.classList.remove("on"));
    b.classList.add("on"); state.view = b.dataset.view; refresh();
  };
});
$("#btn-pause").onclick = (e) => {
  state.paused = !state.paused;
  e.currentTarget.title = state.paused ? "继续旋转" : "暂停旋转";
  e.currentTarget.innerHTML = svgIcon(state.paused ? "play" : "pause");
};
$("#btn-full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
$("#btn-minus").onclick = () => { state.targetZoom = Math.max(0.6, state.targetZoom / 1.15); };
$("#btn-plus").onclick = () => { state.targetZoom = Math.min(1.8, state.targetZoom * 1.15); };
$("#btn-reset").onclick = () => { state.yaw = 0.3; state.pitch = -0.14; state.spin = state.tilt = 0; state.targetZoom = 1; };

document.addEventListener("keydown", (e) => {
  if (modalDetail.open) {
    if (e.key === "ArrowLeft") $("#d-prev").click();
    if (e.key === "ArrowRight") $("#d-next").click();
    return;
  }
  if (e.key === "/" && document.activeElement !== $("#search")) { e.preventDefault(); $("#search").focus(); }
  if (e.key === "Escape") { $("#search").blur(); closeMenus(); }
});

refresh();
