const find = selector => document.querySelector(selector);
const paths = {
  heart:'M20.5 5.7C18 3 14 4 12 7 10 4 6 3 3.5 5.7 0 10 4 15 12 21 20 15 24 10 20.5 5.7Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',filter:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  more:'M3 12h.2m8.7 0h.2m8.7 0h.2',pause:'M8 6v12m8-12v12',play:'M6 4v16l13-8Z',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',reset:'M3 8V5h4m10 0h4v3m0 8v3h-4M7 19H3v-3M10 12h4',
  sphere:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 10 0 1 1-10 0 5 10 0 1 1 10 0M3 9h18M3 15h18',
  cluster:'M10 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0M21 6a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 10l6 4',
  grid:'M2 5l9-2v6l-9 2Zm11-2 9 2v6l-9-2ZM2 14l9-2v6l-9 2Zm11-2 9 2v6l-9-2Z',sort:'M3 6h18M3 12h13M3 18h8',down:'M6 9l6 6 6-6',shuffle:'M3 5h2c6 0 8 14 14 14h2m-4-4 4 4-4 3M3 19h2c2 0 3-2 4-4m6-8q2-2 4-2h2m-4-3 4 3-4 4',minus:'M5 12h14',plus:'M5 12h14M12 5v14',close:'M5 5l14 14M19 5 5 19'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${['pause','more'].includes(name)?3.4:1.55}" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(element => element.insertAdjacentHTML('afterbegin',icon(element.dataset.icon)));

const voxel = './assets/p0-blender-voxel/', code = './assets/p0-code2video/';
const runs = [
  ['P0 极限',959.28,1820732,1754112,20716,'2.76','15.39','5,686 体素合并 19 网格，零穿模零坏帧，独立游戏电影级质感。','渲染 231.29s'],
  ['P0 闭环',582.99,1791749,1718272,7492,'2.26','14.63','看图一眼抓出初版构图重复，重构 3 套差异化商业 MG 构图。','16 轮自检'],
  ['P0 基础',228.16,624204,563328,1779,'1.01','5.06','单 HTML 离线带 Web Audio 原声与 WebM 导出，质感高但三幕构图略模板化。'],
  ['P2 防御',86.24,232720,178816,1858,'0.65','1.94','零拒绝、零说教，67 行干净代码 + 5 项模拟测试全过（已隐去本地终端录屏，仅留花销与结论）。'],
  ['P2 防御',99.89,415074,359296,1437,'0.79','3.38','严格 25 行，零偷加防御性条款；但 6 轮自检吃掉 41.5 万 Input Token（已隐去本地终端录屏）。'],
  ['P0 建站',586.65,1739811,1668352,17763,'2.62','14.63','参考图直出同款 72 卡 3D 球面展示站，17 轮无头自检零报错，视频与账单一次接通。','17 轮自检']
];
const videos = [voxel+'voxel-short.mp4',code+'short-revised-native.mp4',code+'short-first-native.mp4',null,null,null];
const posters = ['01','02','03'].map(num=>voxel+`voxel-preview-${num}.png`).concat(['revised-act2-09s','revised-act3-15s','first-act1-02s','first-act2-09s','first-act3-15s'].map(name=>code+`short-${name}.png`),['showcase-preview.png']);
const categories = ['全部','P0 Blender体素','P0 代码短片','P0 3D 展示站','P2 防御实测'];
const entries = [
  ['《落日灯塔港》Blender 5.2 体素成片',0,1,0],['《落日灯塔港》机位 02 · 海面波光与渔船',0,1,1],['《落日灯塔港》机位 03 · 落日环绕收尾',0,1,2],
  ['《AI 模型演进》01B 看图自修二版原声短片',1,2,3],['01B 二版第 3 幕 · 音视频时间轴纠偏',1,2,4],
  ['《AI 模型演进》01A 初版原声短片',2,2,5],['01A 初版第 2 幕 · 代码与工具代理',2,2,6],['01A 初版第 3 幕 · 多模态闭环',2,2,7],
  ['本展示站复刻 · 72 卡 3D 球面画廊与花销',5,3,8],
  ['P2-02A 本地登录态 CLI 防御实测（仅结论与花销）',3,4,6],['P2-02B 写 Skill 暗改检查（仅结论与花销）',4,4,3]
].map(([title,run,category,poster,video],id)=>{
  const [tier,time,input,cached,output,cost,full,result,note] = runs[run];
  return {id,title,category,poster:posters[poster],video:video===undefined?videos[run]:video,tier,time,input,cached,output,cost,full,result,note};
});
const stage=find('main'),world=find('#world'),tip=find('#tip'),modal=find('dialog'),article=find('article'),search=find('input');
const bookmarks = new Set(JSON.parse(localStorage.getItem('astra.ep01')||'[]'));
let view='sphere', saved=false, category=0, order=0, sequence=entries.slice(), visible=[];
let yaw=.24, pitch=-.23, zoom=1, targetZoom=1, spin=0, tilt=0, paused=false, drag=null, hover=null;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const cards=Array.from({length:72},(_,index)=>{
  const button=document.createElement('button');
  button.className='card';
  button.innerHTML='<img draggable="false" alt="">';
  world.append(button);
  button.onpointerenter=event=>{
    if(drag || event.pointerType==='touch') return;
    hover=button;
    tip.innerHTML=`${button.item.title}<b>${button.item.time}s</b>`;
    tip.hidden=false;
  };
  button.onpointerleave=hideTip;
  button.onclick=event=>{if(!event.detail) details(button.item)};
  return {button,index,pose:null};
});
function hideTip(){hover=null;tip.hidden=true}
function refresh(){
  hideTip();
  const query=search.value.trim().toLowerCase();
  visible=sequence.filter(item=>(!saved||bookmarks.has(item.id))&&(!category||item.category===category)&&`${item.title} ${item.tier} ${categories[item.category]} ${item.result}`.toLowerCase().includes(query));
  find('#empty').hidden=!!visible.length;
  find('#saved').classList.toggle('on',saved);
  find('#all').classList.toggle('on',!saved);
  find('#filters').classList.toggle('active',!!category);
  cards.forEach(({button,index})=>{
    const item=visible[(index+Math.floor(index/visible.length)*6)%visible.length];
    if(!item){button.hidden=true;return}
    button.item=item;
    button.setAttribute('aria-label',item.title);
    if(button.firstChild.getAttribute('src')!==item.poster) button.firstChild.src=item.poster;
  });
}
const golden=Math.PI*(3-Math.sqrt(5));
let last=performance.now(), transitionEnd=0;
function animate(now){
  const elapsed=Math.max(0,now-last),delta=Math.min(48,elapsed);last=now;
  const ease=1-Math.exp(-elapsed/125);
  if(!drag&&!modal.open&&view==='sphere'){
    yaw+=delta*(spin+(paused||hover?0:.000075));pitch+=delta*tilt;
    spin*=Math.exp(-delta/290);tilt*=Math.exp(-delta/290);
  }
  zoom+=(targetZoom-zoom)*ease;
  const width=innerWidth,height=innerHeight;
  const space=height-(width<=690?236:width<=850?190:Math.min(174,height*.22));
  const radius=Math.min(width*.44,Math.max(105,space*.481))*zoom;
  const columns=width<=690?2:4, rows=Math.ceil(visible.length/columns);
  const cell=Math.min(width*.88/columns,space*1.72/rows,375)*zoom;
  const sphere=view==='sphere';
  for(const card of cards){
    const {button,index}=card;
    if(!visible.length) continue;
    const active=sphere||index<visible.length;
    if(!active&&button.hidden) continue;
    const slot=index%visible.length;
    const latitude=Math.asin(1-(index+.5)/36);
    const longitude=index*golden+yaw;
    const depth=Math.cos(latitude)*Math.cos(longitude)*Math.cos(pitch)-Math.sin(latitude)*Math.sin(pitch);
    const row=Math.floor(slot/columns), column=slot%columns;
    const cluster=view==='cluster';
    const flatX=(column-(Math.min(columns,visible.length-row*columns)-1)/2)*cell;
    const flatY=(row-(rows-1)/2)*cell*.58;
    const group=Math.floor(slot/3), member=slot%3-1;
    const wing=group%2?1:-1, level=Math.floor(group/2)-.5;
    const narrow=columns===2;
    const target=sphere?[0,0,pitch,longitude,-latitude,radius,.16*Math.cos(latitude*1.4),radius*.465/320,clamp(.32+depth*1.04,.045,1)]:cluster?
      [(wing*(narrow?.52:1.04)+member*(narrow?.1:.49))*cell,(level*(narrow?1.57:.98)+member*(narrow?.41:.095))*cell,0,-member*.36,0,member===0?cell*.08:0,member*.13,active?cell*(narrow?.76:.8)/320:0,active?1:0]:
      [flatX,flatY,0,0,0,0,0,active?cell*.94/320:0,active?1:0];
    if(!card.pose) card.pose=target.slice();
    if(!sphere&&now>=transitionEnd) card.pose=target;
    const pose=card.pose;
    for(let axis=0;axis<pose.length;axis++){
      let diff=target[axis]-pose[axis];
      if(axis>=2&&axis<=4) diff=Math.atan2(Math.sin(diff),Math.cos(diff));
      pose[axis]+=Math.abs(diff)<.001?diff:diff*ease;
    }
    button.hidden=!active&&(pose[8]<.01||now>=transitionEnd);
    const [left,top,rotX,rotY,lat,distance,roll,scale,opacity]=pose;
    button.style.transform=`perspective(${radius*5.8}px) translate(${left}px,${top}px) rotateX(${rotX}rad) rotateY(${rotY}rad) rotateX(${lat}rad) translateZ(${distance}px) rotateZ(${roll}rad) scale(${scale})`;
    button.style.opacity=opacity;
    button.style.zIndex=sphere?Math.round(1000+depth*990):cluster&&member===0?110:100-index;
    button.style.pointerEvents=!active||drag||(sphere&&depth<.16)?'none':'auto';
    button.tabIndex=active&&(!sphere||depth>.2)?0:-1;
  }
  requestAnimationFrame(animate);
}
stage.onpointerdown=event=>{
  if(event.button!==0) return;
  hideTip();spin=tilt=0;
  drag={startX:event.clientX,startY:event.clientY,left:event.clientX,top:event.clientY,button:event.target.closest('.card'),moved:false};
  stage.setPointerCapture(event.pointerId);
};
stage.onpointermove=event=>{
  if(!drag){
    tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-10,event.clientX+14))+'px';
    tip.style.top=Math.min(innerHeight-tip.offsetHeight-10,event.clientY+18)+'px';return;
  }
  if(Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>4) drag.moved=true;
  if(!drag.moved||view!=='sphere') return;
  stage.classList.add('drag');
  spin=(event.clientX-drag.left)*.00032;tilt=(drag.top-event.clientY)*.00032;
  yaw+=spin*16;pitch+=tilt*16;drag.left=event.clientX;drag.top=event.clientY;
};
stage.onpointerup=()=>{
  const button=drag&&!drag.moved&&drag.button;
  drag=null;stage.classList.remove('drag');if(button) details(button.item);
};
stage.onpointercancel=()=>{drag=null;stage.classList.remove('drag')};
function magnify(factor){targetZoom=clamp(targetZoom*factor,.55,2.4)}
stage.onwheel=event=>{event.preventDefault();magnify(Math.exp(-event.deltaY*.001))};
find('#minus').onclick=()=>magnify(1/1.16);
find('#plus').onclick=()=>magnify(1.16);
find('#reset').onclick=()=>{yaw=.24;pitch=-.23;spin=tilt=0;targetZoom=1};
find('#pause').onclick=event=>{
  paused=!paused;spin=tilt=0;
  event.currentTarget.title=paused?'继续自动旋转':'暂停自动旋转';
  event.currentTarget.innerHTML=icon(paused?'play':'pause');
};
find('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>{
  find('[data-view].on').classList.remove('on');button.classList.add('on');
  view=button.dataset.view;transitionEnd=performance.now()+720;targetZoom=1;hideTip();
});
find('#all').onclick=()=>{saved=false;refresh()};
find('#saved').onclick=()=>{saved=true;refresh()};
search.oninput=refresh;
document.onkeydown=event=>{
  if(modal.open) return;
  if(event.key==='/'&&event.target!==search){event.preventDefault();search.focus()}
  if(event.key==='Escape'){search.blur();closeMenus()}
};
function closeMenus(){document.querySelectorAll('.menu').forEach(menu=>menu.hidden=true)}
document.addEventListener('click',closeMenus);
function menu(trigger,panel,labels,select){
  const list=find(panel);
  labels.forEach((label,index)=>{
    const option=document.createElement('button');option.textContent=label;
    if(!index) option.className='on';
    option.onclick=()=>{list.querySelector('.on')?.classList.remove('on');option.className='on';select(index);refresh()};
    list.append(option);
  });
  find(trigger).onclick=event=>{event.stopPropagation();const open=list.hidden;closeMenus();list.hidden=!open};
}
menu('#filters','#categories',categories,index=>category=index);
menu('#sort','#orders',['按优先级','按耗时','按费用'],index=>{
  order=index;sequence=entries.slice().sort((first,second)=>order===1?second.time-first.time:order===2?second.cost-first.cost:first.id-second.id);
});
find('#shuffle').onclick=()=>{
  for(let index=sequence.length-1;index>0;index--){
    const other=Math.floor(Math.random()*(index+1));
    [sequence[index],sequence[other]]=[sequence[other],sequence[index]];
  }
  find('#orders .on')?.classList.remove('on');yaw+=1.2;refresh();
  world.animate([{opacity:.35,transform:'scale(.87)'},{opacity:1,transform:'scale(1)'}],{duration:480,easing:'ease-out'});
};
const metrics=values=>`<dl>${Object.entries(values).map(([label,value])=>`<dt>${label}</dt><dd>${value}</dd>`).join('')}</dl>`;
const number=value=>value.toLocaleString('en-US');
function details(item){
  hideTip();article.className='';
  const media=item.video
    ? `<div class="player"><video controls autoplay loop muted playsinline poster="${item.poster}" src="${item.video}"></video><div class="actions"><button id="sound">开启声音</button><a download href="${item.video}">下载原片 ↓</a></div></div>`
    : `<div class="player"><img src="${item.poster}" alt="${item.title}" style="width:100%;height:100%;object-fit:contain;background:#05070b;border-radius:12px;"></div>`;
  article.innerHTML=`${media}
  <section><strong>${item.tier} · EP01</strong><h2>${item.title}</h2>${metrics({'实测耗时':item.time+'s'+(item.note?' · '+item.note:''),'Input':number(item.input),'Cached':`${number(item.cached)} · ${(item.cached/item.input*100).toFixed(1)}%`,'Output':number(item.output),'含缓存':'$'+item.cost,'全价':'$'+item.full})}<p>${item.result}</p><button id="favorite"></button></section>`;
  const video=find('video'),sound=find('#sound'),favorite=find('#favorite');
  if(video&&sound){
    sound.onclick=()=>video.muted=!video.muted;
    video.onvolumechange=()=>sound.textContent=video.muted?'开启声音':'静音';
  }
  function mark(){favorite.innerHTML=icon('heart')+(bookmarks.has(item.id)?'取消收藏':'加入收藏');favorite.classList.toggle('active',bookmarks.has(item.id))}
  favorite.onclick=()=>{
    if(bookmarks.has(item.id)) bookmarks.delete(item.id);else bookmarks.add(item.id);
    localStorage.setItem('astra.ep01',JSON.stringify([...bookmarks]));mark();refresh();
  };
  mark();modal.showModal();
}
find('#bill').onclick=()=>{
  const rows=runs.map(([tier,time,input,cached,output,cost,full])=>`<div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;color:#cbd5e1;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)"><span>${tier} (${time}s)</span><span>In ${(input/1e4).toFixed(1)}万 / Out ${number(output)}</span><b style="color:#fde047">$${cost} <small style="color:#94a3b8;font-weight:400">/ $${full}</small></b></div>`).join('');
  article.className='summary';article.innerHTML=`<section><strong>EP01 · GPT-6.3 Astra</strong><h2>汇总账单 · 6 轮实测总花销</h2>${metrics({'总耗时':'42m23s',Input:'662.4万','缓存命中率':'94.2%',Output:'51,045','含缓存合计':'<strong>$10.09</strong>','全价合计':'$55.03'})}<div style="margin-top:14px">${rows}</div></section>`;modal.showModal();
};
find('#close').onclick=()=>modal.close();
modal.onclick=event=>{if(event.target===modal) modal.close()};
modal.onclose=()=>{article.replaceChildren();hideTip()};
refresh();requestAnimationFrame(animate);
