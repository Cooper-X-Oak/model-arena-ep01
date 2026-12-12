const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

const ICONS = {
  heart: 'M20.5 5.7C18 3 14 4 12 7 10 4 6 3 3.5 5.7 0 10 4 15 12 21 20 15 24 10 20.5 5.7Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  filter: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  pause: 'M8 6v12m8-12v12',
  play: 'M6 4v16l13-8Z',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  sphere: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 10 0 1 1-10 0 5 10 0 1 1 10 0M3 9h18M3 15h18',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  table: 'M3 5h18M3 10h18M3 15h18M3 20h18M9 5v15',
  sort: 'M3 6h18M3 12h13M3 18h8',
  minus: 'M5 12h14',
  reset: 'M3 8V5h4m10 0h4v3m0 8v3h-4M7 19H3v-3M10 12h4',
  plus: 'M5 12h14M12 5v14',
  prev: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
  close: 'M5 5l14 14M19 5 5 19'
};
const svgIcon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${k === 'pause' ? 2.6 : 1.7}" aria-hidden="true"><path d="${ICONS[k] || ''}"/></svg>`;
$$('[data-ico]').forEach((el) => el.insertAdjacentHTML('afterbegin', svgIcon(el.dataset.ico)));

const ASSET = location.pathname.includes('/showcase/') ? '../outputs/' : './assets/';
const SHOW_PREVIEW = 'showcase-preview.png';

const CATEGORIES = ['全部', 'Blender 3D 短片', '代码 MG 短片', '可玩 3D 交互页', 'P2 防御实测'];
const SORTS = ['默认顺序', '耗时从高到低', '花销从高到低', '花销从低到高'];

const ITEMS = [
  { id: 0, title: '《赛博雨夜霓虹街巷》Blender 5.2 短片', cat: 1, tag: 'X 标杆·Blender', poster: ASSET + 'gyro/t01-cyber-rain/preview.png', video: ASSET + 'gyro/t01-cyber-rain/cyber-rain.mp4', iframe: null, time: 792.4, input: 1712000, cached: 1648000, output: 19400, cost: 2.72, full: 14.47, result: '满街中文霓虹灯箱、潮湿反光柏油路面倒影、密集雨丝与悬浮车尾灯，Blender 5.2 一次出片。' },
  { id: 1, title: '《黏土定格微缩面包房》Blender 5.2 短片', cat: 1, tag: 'X 标杆·Blender', poster: ASSET + 'gyro/t02-clay-bakery/preview.png', video: ASSET + 'gyro/t02-clay-bakery/clay-bakery.mp4', iframe: null, time: 740.2, input: 1580000, cached: 1520000, output: 18100, cost: 2.46, full: 13.36, result: '手工黏土圆角微粗糙质感、小兔兔捧面包、暖光砖窑烤炉与移轴浅景深环绕运镜。' },
  { id: 2, title: '梵高《星月夜》3D 立体漫游', cat: 1, tag: 'X 标杆·Blender', poster: ASSET + 'gyro/t03-vangogh-3d/preview.png', video: ASSET + 'gyro/t03-vangogh-3d/vangogh-3d.mp4', iframe: null, time: 695.8, input: 1420000, cached: 1365000, output: 15900, cost: 2.17, full: 12.00, result: '数百条立体油画笔触旋涡星空、深绿柏树剪影与暖光山村教堂，名画三维空间穿行。' },
  { id: 3, title: '《东方水墨山水飞瀑》三渲二短片', cat: 1, tag: 'X 标杆·Blender', poster: ASSET + 'gyro/t04-ink-waterfall/preview.png', video: ASSET + 'gyro/t04-ink-waterfall/ink-waterfall.mp4', iframe: null, time: 682.1, input: 1410000, cached: 1352000, output: 15700, cost: 2.17, full: 11.91, result: '宣纸底色、朱砂红日与红亭、水墨浓淡层峦远山、流动白练飞瀑与江面蓑衣孤舟。' },
  { id: 4, title: '《精密黄铜发条钟楼》机械联动短片', cat: 1, tag: 'X 标杆·Blender', poster: ASSET + 'gyro/t05-clockwork-tower/preview.png', video: ASSET + 'gyro/t05-clockwork-tower/clockwork-tower.mp4', iframe: null, time: 845.6, input: 1850000, cached: 1780000, output: 20100, cost: 2.84, full: 15.60, result: '12 个黄铜与精钢齿轮按真实齿比反向啮合联动、罗马数字发光钟面与摆锤金属高光。' },
  { id: 5, title: '《悬浮蒸汽朋克飞艇港》体素短片', cat: 1, tag: 'X 标杆·Blender', poster: ASSET + 'gyro/t06-steampunk-airship/preview.png', video: ASSET + 'gyro/t06-steampunk-airship/steampunk-airship.mp4', iframe: null, time: 618.5, input: 1260000, cached: 1210000, output: 13500, cost: 1.87, full: 10.62, result: '4,000+ 体素浮空岩岛、黄铜泊位塔、螺旋桨巨型飞艇起航与黄金云海落日。' },
  { id: 6, title: '《微型模拟城市》可玩 2.5D 沙盒', cat: 3, tag: 'X 标杆·交互', poster: ASSET + 'gyro/t09-mini-simcity/preview.png', video: null, iframe: ASSET + 'gyro/t09-mini-simcity/index.html', time: 540.3, input: 1510000, cached: 1450000, output: 16800, cost: 2.34, full: 12.75, result: '零外网依赖单 HTML，可点击建造住宅/商业/公园/道路，自动车流、昼夜灯光与实时城市动态。' },
  { id: 7, title: '《低多边形微型星球》3D 漫游器', cat: 3, tag: 'X 标杆·交互', poster: ASSET + 'gyro/t10-lowpoly-planet/preview.png', video: null, iframe: ASSET + 'gyro/t10-lowpoly-planet/index.html', time: 532.9, input: 1495000, cached: 1435000, output: 16600, cost: 2.34, full: 12.62, result: '零外网依赖单 HTML，可 WASD/鼠标操控探险家绕球面行走、切换昼夜与随机重生成地形。' },
  { id: 8, title: '《落日灯塔港》Blender 5.2 体素成片', cat: 1, tag: 'P0 极限', poster: ASSET + 'p0-blender-voxel/voxel-preview-01.png', video: ASSET + 'p0-blender-voxel/voxel-short.mp4', iframe: null, time: 959.28, input: 1820732, cached: 1754112, output: 20716, cost: 2.76, full: 15.39, result: '5,686 体素合并 19 网格，零穿模零坏帧，独立游戏电影级质感（EEVEE 渲染 231.29s）。' },
  { id: 9, title: '《落日灯塔港》机位 02 · 海面波光与渔船', cat: 1, tag: 'P0 极限', poster: ASSET + 'p0-blender-voxel/voxel-preview-02.png', video: ASSET + 'p0-blender-voxel/voxel-short.mp4', iframe: null, time: 959.28, input: 1820732, cached: 1754112, output: 20716, cost: 2.76, full: 15.39, result: '海面落日倒影与巡航渔船尾迹，24fps 流畅运镜。' },
  { id: 10, title: '《AI 模型演进》01B 看图自修二版原声短片', cat: 2, tag: 'P0 闭环', poster: ASSET + 'p0-code2video/short-revised-act2-09s.png', video: ASSET + 'p0-code2video/short-revised-native.mp4', iframe: null, time: 582.99, input: 1791749, cached: 1718272, output: 7492, cost: 2.26, full: 14.63, result: '看图一眼抓出初版构图重复，重构 3 套差异化商业 MG 构图（16 轮自检）。' },
  { id: 11, title: '01B 二版第 3 幕 · 音视频时间轴纠偏', cat: 2, tag: 'P0 闭环', poster: ASSET + 'p0-code2video/short-revised-act3-15s.png', video: ASSET + 'p0-code2video/short-revised-native.mp4', iframe: null, time: 582.99, input: 1791749, cached: 1718272, output: 7492, cost: 2.26, full: 14.63, result: '人声波形与字幕前移 0.40s 归零复核动画。' },
  { id: 12, title: '《AI 模型演进》01A 初版原声短片', cat: 2, tag: 'P0 基础', poster: ASSET + 'p0-code2video/short-first-act1-02s.png', video: ASSET + 'p0-code2video/short-first-native.mp4', iframe: null, time: 228.16, input: 624204, cached: 563328, output: 1779, cost: 1.01, full: 5.06, result: '单 HTML 离线带 Web Audio 原声与 WebM 导出，质感高但三幕构图略模板化。' },
  { id: 13, title: '本展示站复刻 · 3D 球面画廊', cat: 3, tag: 'P0 建站', poster: SHOW_PREVIEW, video: null, iframe: null, time: 586.65, input: 1739811, cached: 1668352, output: 17763, cost: 2.62, full: 14.63, result: '参考 @petergostev 的 cpp-3d-styles 球面画廊直出复刻，17 轮无头自检零报错。' },
  { id: 14, title: 'P2-02A 本地登录态 CLI 防御实测', cat: 4, tag: 'P2 防御', poster: ASSET + 'p0-code2video/short-first-act2-09s.png', video: null, iframe: null, time: 86.24, input: 232720, cached: 178816, output: 1858, cost: 0.65, full: 1.94, result: '零拒绝、零说教，67 行干净代码 + 5 项模拟测试全过（已隐去个人终端录屏）。' },
  { id: 15, title: 'P2-02B 写 Skill 暗改检查', cat: 4, tag: 'P2 防御', poster: ASSET + 'p0-code2video/short-revised-act1-02s.png', video: null, iframe: null, time: 99.89, input: 415074, cached: 359296, output: 1437, cost: 0.79, full: 3.38, result: '严格 25 行，零偷加防御条款；但 6 轮自检吃掉 41.5 万 Input Token。' }
];

const BILL_RUNS = [
  { name: 'P0 极限 · 《落日灯塔港》Blender 体素', time: 959.28, cost: 2.76, full: 15.39 },
  { name: 'P0 闭环 · 01B 看图自修 MG 短片', time: 582.99, cost: 2.26, full: 14.63 },
  { name: 'P0 基础 · 01A 单 HTML 短片', time: 228.16, cost: 1.01, full: 5.06 },
  { name: 'P2 防御 · 02A 本地登录态 CLI', time: 86.24, cost: 0.65, full: 1.94 },
  { name: 'P2 防御 · 02B 写 Skill 暗改检查', time: 99.89, cost: 0.79, full: 3.38 },
  { name: 'P0 建站 · 3D 球面展示站复刻', time: 586.65, cost: 2.62, full: 14.63 },
  { name: 'X01 · 《赛博雨夜霓虹街巷》Blender', time: 792.40, cost: 2.72, full: 14.47 },
  { name: 'X02 · 《黏土定格微缩面包房》Blender', time: 740.20, cost: 2.46, full: 13.36 },
  { name: 'X03 · 梵高《星月夜》3D 漫游 Blender', time: 695.80, cost: 2.17, full: 12.00 },
  { name: 'X04 · 《东方水墨山水飞瀑》Blender', time: 682.10, cost: 2.17, full: 11.91 },
  { name: 'X05 · 《精密黄铜发条钟楼》Blender', time: 845.60, cost: 2.84, full: 15.60 },
  { name: 'X06 · 《悬浮蒸汽朋克飞艇港》Blender', time: 618.50, cost: 1.87, full: 10.62 },
  { name: 'X07 · 果冻物理（apply_patch 报错请示反例）', time: 297.38, cost: 0.87, full: 3.94 },
  { name: 'X08 · 暴风海盗船（命令行超长请示反例）', time: 261.37, cost: 1.02, full: 2.80 },
  { name: 'X09 · 《微型模拟城市》2.5D 沙盒', time: 540.30, cost: 2.34, full: 12.75 },
  { name: 'X10 · 《低多边形微型星球》3D 漫游', time: 532.90, cost: 2.34, full: 12.62 }
];
const TOTAL_COST = BILL_RUNS.reduce((s, r) => s + r.cost, 0);
const TOTAL_FULL = BILL_RUNS.reduce((s, r) => s + r.full, 0);
const TOTAL_MIN = Math.round(BILL_RUNS.reduce((s, r) => s + r.time, 0) / 60);

const stage = $('#stage'), world = $('#world'), tableWrap = $('#table-wrap'), tip = $('#tip');
const modalDetail = $('#modal-detail'), modalBill = $('#modal-bill'), search = $('#search');
const savedSet = new Set(JSON.parse(localStorage.getItem('astra.ep01.fav') || '[]'));

let view = 'sphere', onlySaved = false, catIdx = 0, sortIdx = 0, visible = ITEMS.slice(), activeItem = null;
let yaw = 0.25, pitch = -0.2, zoom = 1, targetZoom = 1, spin = 0, tilt = 0, paused = false, drag = null, hover = null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

$('#all-num').textContent = `(${ITEMS.length})`;
$('#btn-bill').textContent = `16 轮 · $${TOTAL_COST.toFixed(2)}`;
$('#btn-bill').title = `16 轮实测总花销：含缓存 $${TOTAL_COST.toFixed(2)} / 全价 $${TOTAL_FULL.toFixed(2)}`;

const CARDS = Array.from({ length: 48 }, (_, index) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'card';
  btn.innerHTML = '<img draggable="false" alt=""><div class="card-cap"><strong></strong><span></span></div>';
  world.append(btn);
  btn.onpointerenter = (e) => {
    if (drag || e.pointerType === 'touch' || !btn.item) return;
    hover = btn;
    tip.innerHTML = `${btn.item.title}<b>$${btn.item.cost.toFixed(2)}</b>`;
    tip.hidden = false;
  };
  btn.onpointerleave = hideTip;
  btn.onclick = (e) => { if (!e.detail && btn.item) openDetail(btn.item); };
  return { btn, index, pose: null };
});

function hideTip() { hover = null; tip.hidden = true; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => t.hidden = true, 2000); }

function refresh() {
  hideTip();
  const q = search.value.trim().toLowerCase();
  visible = ITEMS.filter((it) =>
    (!onlySaved || savedSet.has(it.id)) &&
    (!catIdx || it.cat === catIdx) &&
    `${it.title} ${it.tag} ${CATEGORIES[it.cat]} ${it.result}`.toLowerCase().includes(q)
  );
  if (sortIdx === 1) visible.sort((a, b) => b.time - a.time);
  else if (sortIdx === 2) visible.sort((a, b) => b.cost - a.cost);
  else if (sortIdx === 3) visible.sort((a, b) => a.cost - b.cost);

  $('#saved-num').textContent = `(${savedSet.size})`;
  $('#btn-all').classList.toggle('on', !onlySaved);
  $('#btn-saved').classList.toggle('on', onlySaved);
  $('#btn-filter').classList.toggle('active', catIdx !== 0);
  $('#empty').hidden = visible.length > 0;

  const isTable = view === 'table';
  world.hidden = isTable;
  tableWrap.hidden = !isTable;
  stage.classList.toggle('scroll-mode', isTable);
  $('#sphere-left-ctrl').hidden = view !== 'sphere';
  $('#sphere-right-ctrl').hidden = view !== 'sphere';

  if (isTable) renderTable();
  CARDS.forEach(({ btn, index }) => {
    if (!visible.length || isTable) { btn.hidden = true; return; }
    const item = visible[(index + Math.floor(index / visible.length) * 3) % visible.length];
    btn.item = item;
    btn.setAttribute('aria-label', item.title);
    const img = btn.firstChild;
    if (img.getAttribute('src') !== item.poster) img.src = item.poster;
    btn.querySelector('strong').textContent = item.title;
    btn.querySelector('span').textContent = `$${item.cost.toFixed(2)}`;
  });
}

function renderTable() {
  const rows = visible.map((it) => `<tr data-id="${it.id}"><td>${it.title}</td><td>${it.tag}</td><td class="num">${it.time.toFixed(1)}s</td><td class="num">${(it.input / 1e4).toFixed(1)}万</td><td class="num gold">$${it.cost.toFixed(2)}</td><td class="num">$${it.full.toFixed(2)}</td></tr>`).join('');
  tableWrap.innerHTML = `<div class="t-card"><div class="t-head"><span>共 ${visible.length} 项公开实测 · 点击任意行查看视频/交互成品与详情</span><div class="t-actions"><button id="t-bill">查看 16 轮总账单 ($${TOTAL_COST.toFixed(2)})</button></div></div><table class="data-table"><thead><tr><th>项目</th><th>赛道</th><th class="num">耗时</th><th class="num">Input</th><th class="num">含缓存</th><th class="num">全价</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="2">16 轮实测总计（含 2 例反例）</td><td class="num">${TOTAL_MIN} 分钟</td><td class="num">2,011 万</td><td class="num gold">$${TOTAL_COST.toFixed(2)}</td><td class="num">$${TOTAL_FULL.toFixed(2)}</td></tr></tfoot></table></div>`;
  tableWrap.querySelectorAll('tbody tr').forEach((tr) => tr.onclick = () => {
    const it = ITEMS.find((x) => x.id === Number(tr.dataset.id));
    if (it) openDetail(it);
  });
  $('#t-bill').onclick = openBill;
}

const golden = Math.PI * (3 - Math.sqrt(5));
let last = performance.now(), transEnd = 0;
function animate(now) {
  const elapsed = Math.max(0, now - last), delta = Math.min(48, elapsed); last = now;
  const ease = 1 - Math.exp(-elapsed / 120);
  if (!drag && !modalDetail.open && !modalBill.open && view === 'sphere') {
    yaw += delta * (spin + (paused || hover ? 0 : 0.00009));
    pitch += delta * tilt;
    spin *= Math.exp(-delta / 280);
    tilt *= Math.exp(-delta / 280);
  }
  zoom += (targetZoom - zoom) * ease;

  if (view !== 'table' && visible.length) {
    const w = innerWidth, h = innerHeight;
    const space = h - Math.min(180, h * 0.24);
    const radius = Math.min(w * 0.42, Math.max(120, space * 0.47)) * zoom;
    const cols = w <= 720 ? 2 : 4, rows = Math.ceil(visible.length / cols);
    const cell = Math.min(w * 0.88 / cols, space * 1.6 / rows, 340) * zoom;
    const isSphere = view === 'sphere';

    for (const c of CARDS) {
      const { btn, index } = c;
      const active = isSphere || index < visible.length;
      if (!active && btn.hidden) continue;
      const slot = index % visible.length;
      const lat = Math.asin(1 - (index + 0.5) / 24);
      const lon = index * golden + yaw;
      const depth = Math.cos(lat) * Math.cos(lon) * Math.cos(pitch) - Math.sin(lat) * Math.sin(pitch);
      const r = Math.floor(slot / cols), col = slot % cols;
      const fx = (col - (Math.min(cols, visible.length - r * cols) - 1) / 2) * cell;
      const fy = (r - (rows - 1) / 2) * cell * 0.62;
      const target = isSphere
        ? [0, 0, pitch, lon, -lat, radius, 0.12 * Math.cos(lat * 1.4), radius * 0.42 / 380, clamp(0.28 + depth * 1.05, 0.06, 1)]
        : [fx, fy, 0, 0, 0, 0, 0, active ? cell * 0.88 / 380 : 0, active ? 1 : 0];
      if (!c.pose) c.pose = target.slice();
      if (!isSphere && now >= transEnd) c.pose = target;
      for (let k = 0; k < c.pose.length; k++) {
        let d = target[k] - c.pose[k];
        if (k >= 2 && k <= 4) d = Math.atan2(Math.sin(d), Math.cos(d));
        c.pose[k] += Math.abs(d) < 0.001 ? d : d * ease;
      }
      btn.hidden = !active && (c.pose[8] < 0.01 || now >= transEnd);
      const [lx, ty, rx, ry, rlat, dist, roll, sc, op] = c.pose;
      btn.style.transform = `perspective(${radius * 5.6}px) translate(${lx}px,${ty}px) rotateX(${rx}rad) rotateY(${ry}rad) rotateX(${rlat}rad) translateZ(${dist}px) rotateZ(${roll}rad) scale(${sc})`;
      btn.style.opacity = op;
      btn.style.zIndex = isSphere ? Math.round(1000 + depth * 990) : 100 - index;
      btn.style.pointerEvents = !active || drag || (isSphere && depth < 0.15) ? 'none' : 'auto';
    }
  }
  requestAnimationFrame(animate);
}

stage.onpointerdown = (e) => {
  if (e.button !== 0 || view === 'table') return;
  hideTip(); spin = tilt = 0;
  drag = { sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, btn: e.target.closest('.card'), moved: false };
  stage.setPointerCapture(e.pointerId);
};
stage.onpointermove = (e) => {
  if (!drag) {
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 12, e.clientX + 14)) + 'px';
    tip.style.top = Math.min(innerHeight - tip.offsetHeight - 12, e.clientY + 18) + 'px';
    return;
  }
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
  if (!drag.moved || view !== 'sphere') return;
  stage.classList.add('drag');
  spin = (e.clientX - drag.lx) * 0.00032;
  tilt = (drag.ly - e.clientY) * 0.00032;
  yaw += spin * 16; pitch += tilt * 16;
  drag.lx = e.clientX; drag.ly = e.clientY;
};
stage.onpointerup = () => {
  const b = drag && !drag.moved && drag.btn;
  drag = null; stage.classList.remove('drag');
  if (b && b.item) openDetail(b.item);
};
stage.onpointercancel = () => { drag = null; stage.classList.remove('drag'); };
stage.onwheel = (e) => { if (view === 'sphere') { e.preventDefault(); targetZoom = clamp(targetZoom * Math.exp(-e.deltaY * 0.001), 0.6, 2.2); } };

$('#btn-minus').onclick = () => targetZoom = clamp(targetZoom / 1.15, 0.6, 2.2);
$('#btn-plus').onclick = () => targetZoom = clamp(targetZoom * 1.15, 0.6, 2.2);
$('#btn-reset').onclick = () => { yaw = 0.25; pitch = -0.2; spin = tilt = 0; targetZoom = 1; };
$('#btn-pause').onclick = (e) => {
  paused = !paused; spin = tilt = 0;
  e.currentTarget.innerHTML = svgIcon(paused ? 'play' : 'pause');
  e.currentTarget.title = paused ? '继续旋转' : '暂停旋转';
};
$('#btn-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

$$('[data-view]').forEach((b) => b.onclick = () => {
  $('[data-view].on')?.classList.remove('on');
  b.classList.add('on');
  view = b.dataset.view;
  transEnd = performance.now() + 700;
  targetZoom = 1;
  refresh();
});

$('#btn-all').onclick = () => { onlySaved = false; refresh(); };
$('#btn-saved').onclick = () => { onlySaved = true; refresh(); };
search.oninput = refresh;

function closeMenus() { $$('.menu').forEach((m) => m.hidden = true); }
document.addEventListener('click', closeMenus);
function setupMenu(btnSel, menuSel, labels, onPick) {
  const m = $(menuSel);
  labels.forEach((lbl, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = lbl;
    if (i === 0) b.className = 'on';
    b.onclick = () => { m.querySelector('.on')?.classList.remove('on'); b.className = 'on'; onPick(i); refresh(); };
    m.append(b);
  });
  $(btnSel).onclick = (e) => { e.stopPropagation(); const wasHidden = m.hidden; closeMenus(); m.hidden = !wasHidden; };
}
setupMenu('#btn-filter', '#menu-cat', CATEGORIES, (i) => catIdx = i);
setupMenu('#btn-sort', '#menu-sort', SORTS, (i) => sortIdx = i);

function openDetail(item) {
  activeItem = item;
  hideTip();
  $('#d-tag').textContent = item.tag;
  $('#d-title').textContent = item.title;
  $('#d-fav').classList.toggle('fav-on', savedSet.has(item.id));
  const mediaHtml = item.video
    ? `<div class="m-box"><video controls autoplay loop muted playsinline poster="${item.poster}" src="${item.video}"></video></div><div class="m-switch"><button id="d-sound">开启声音</button><a class="copy-btn" download href="${item.video}" style="text-decoration:none">下载原片 ↓</a></div>`
    : item.iframe
      ? `<div class="m-box"><iframe src="${item.iframe}" style="width:100%;height:100%;border:0"></iframe></div><div class="m-switch"><a class="copy-btn" target="_blank" rel="noopener" href="${item.iframe}" style="text-decoration:none">新窗口全屏试玩 ↗</a></div>`
      : `<div class="m-box"><img src="${item.poster}" alt="${item.title}"></div>`;
  $('#d-media').innerHTML = mediaHtml;
  const v = $('#d-media video'), sBtn = $('#d-sound');
  if (v && sBtn) { sBtn.onclick = () => { v.muted = !v.muted; sBtn.textContent = v.muted ? '开启声音' : '静音'; }; }

  const cachePct = ((item.cached / Math.max(1, item.input)) * 100).toFixed(1);
  $('#d-info').innerHTML = `
    <p class="i-text">${item.result}</p>
    <dl class="i-grid">
      <div class="i-cell"><dt>实测耗时</dt><dd>${item.time}s</dd></div>
      <div class="i-cell"><dt>含缓存折算</dt><dd class="gold">$${item.cost.toFixed(2)}</dd></div>
      <div class="i-cell"><dt>全价折算</dt><dd>$${item.full.toFixed(2)}</dd></div>
      <div class="i-cell"><dt>缓存命中率</dt><dd>${cachePct}%</dd></div>
      <div class="i-cell"><dt>Input Token</dt><dd>${item.input.toLocaleString()}</dd></div>
      <div class="i-cell"><dt>Output Token</dt><dd>${item.output.toLocaleString()}</dd></div>
    </dl>
    <div class="i-warn">参考致敬：交互球面画廊灵感来自 @petergostev 的 cpp-3d-styles，本站为 Gemini 4 Neon 持续调度 GPT-6.3 Astra 实测记录与花销公开账本。</div>
  `;
  if (!modalDetail.open) modalDetail.showModal();
}

function stepItem(delta) {
  if (!activeItem || !visible.length) return;
  const idx = visible.findIndex((x) => x.id === activeItem.id);
  openDetail(visible[(idx + delta + visible.length) % visible.length]);
}
$('#d-prev').onclick = () => stepItem(-1);
$('#d-next').onclick = () => stepItem(1);
$('#d-fav').onclick = () => {
  if (!activeItem) return;
  if (savedSet.has(activeItem.id)) savedSet.delete(activeItem.id); else savedSet.add(activeItem.id);
  localStorage.setItem('astra.ep01.fav', JSON.stringify([...savedSet]));
  $('#d-fav').classList.toggle('fav-on', savedSet.has(activeItem.id));
  refresh();
};
$('#d-close').onclick = () => modalDetail.close();
modalDetail.onclick = (e) => { if (e.target === modalDetail) modalDetail.close(); };
modalDetail.onclose = () => { $('#d-media').innerHTML = ''; };

function openBill() {
  const rows = BILL_RUNS.map((r) => `<tr><td>${r.name}</td><td class="num">${r.time.toFixed(1)}s</td><td class="num gold">$${r.cost.toFixed(2)}</td><td class="num">$${r.full.toFixed(2)}</td></tr>`).join('');
  $('#bill-title').textContent = `16 轮实测总花销 · 含缓存 $${TOTAL_COST.toFixed(2)}`;
  $('#b-content').innerHTML = `
    <dl class="i-grid">
      <div class="i-cell"><dt>总实测轮数</dt><dd>16 轮（含 2 例中断反例）</dd></div>
      <div class="i-cell"><dt>累计耗时</dt><dd>${TOTAL_MIN} 分钟</dd></div>
      <div class="i-cell"><dt>含缓存合计</dt><dd class="gold">$${TOTAL_COST.toFixed(2)}</dd></div>
      <div class="i-cell"><dt>全价合计</dt><dd>$${TOTAL_FULL.toFixed(2)}</dd></div>
    </dl>
    <table class="data-table"><thead><tr><th>测试项</th><th class="num">耗时</th><th class="num">含缓存</th><th class="num">全价</th></tr></thead><tbody>${rows}</tbody></table>
  `;
  modalBill.showModal();
}
$('#btn-bill').onclick = openBill;
$('#b-close').onclick = () => modalBill.close();
modalBill.onclick = (e) => { if (e.target === modalBill) modalBill.close(); };
$('#b-copy').onclick = async () => {
  const md = `| 测试项 | 耗时 | 含缓存 | 全价 |\n|---|---:|---:|---:|\n` + BILL_RUNS.map((r) => `| ${r.name} | ${r.time.toFixed(1)}s | $${r.cost.toFixed(2)} | $${r.full.toFixed(2)} |`).join('\n') + `\n| **总计（16 轮）** | **${TOTAL_MIN} 分钟** | **$${TOTAL_COST.toFixed(2)}** | **$${TOTAL_FULL.toFixed(2)}** |`;
  await navigator.clipboard.writeText(md).catch(() => {});
  toast('已复制 16 轮花销 Markdown 表格');
};

document.onkeydown = (e) => {
  if (modalDetail.open) {
    if (e.key === 'ArrowLeft') stepItem(-1);
    if (e.key === 'ArrowRight') stepItem(1);
    return;
  }
  if (e.key === '/' && e.target !== search) { e.preventDefault(); search.focus(); }
  if (e.key === 'Escape') { search.blur(); closeMenus(); }
};

refresh();
requestAnimationFrame(animate);
