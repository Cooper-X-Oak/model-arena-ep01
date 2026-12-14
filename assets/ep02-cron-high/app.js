(() => {
'use strict';
const $=s=>document.querySelector(s);
const {DAY,HOUR,pad}=Cron;
const paths={
  keyboard:'M2 5h20v14H2z M5 9h.1M9 9h.1M13 9h.1M17 9h.1M5 12h.1M9 12h.1M13 12h.1M17 12h.1M8 15h8',
  moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  share:'M9 15l6-6M10 7l3-3a5 5 0 0 1 7 7l-3 3M14 17l-3 3a5 5 0 0 1-7-7l3-3',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  plus:'M5 12h14M12 5v14', close:'M6 6l12 12M6 18 18 6',more:'M5 12h.1M12 12h.1M19 12h.1',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18M7 14h.1M12 14h.1M17 14h.1M7 17.5h.1M12 17.5h.1',
  db:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  billing:'M3 5h18v14H3zM3 10h18M6 15h4',analytics:'M4 20V10m6 10V4m6 16v-7m5 7H2',
  cache:'M14 2 4 14h7l-1 8 10-12h-7Z',shield:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5Z M8 12l3 3 5-6',
  eval:'M8 4h8v4l5 10q1 3-2 3H5q-3 0-2-3L8 8V4m-2 0h12M6 14h12',
  job:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
  edit:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM15 5l4 4',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 6v6l4 2',
  tag:'M3 3h9l10 10-9 9L3 12ZM8 8h.2',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',
  check:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M8 12l3 3 5-6',
  magic:'m4 20 11-11-2-2L2 18zM18 2v5m-2.5-2.5h5M18 13v6m-3-3h6M7 3v4M5 5h4',
  pulse:'M2 12h5l3-9 4 18 3-9h5',arrow:'M4 12h16m-6-6 6 6-6 6',down:'M6 9l6 6 6-6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  warning:'M12 3 2 21h20ZM12 10v4m0 3v.3',trash:'M3 6h18m-15 0 1 15h10l1-15m-9 0V3h6v3m-5 4v7m4-7v7'
};
function icon(key) {
  return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='more'?3.5:1.85)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(Object.hasOwn(paths,key)?paths[key]:paths.job)+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const presets=()=>({
  version:1,selected:'db',zones:['America/New_York','Asia/Shanghai','UTC','Europe/London'],
  jobs:[
    ['db','Database backup','0 */4 * * *',25,'database'],
    ['billing','Billing sync','0 0 * * *',40,'database'],
    ['analytics','Analytics ETL','10 0 * * *',30,'warehouse'],
    ['cache','Cache warmup','*/15 * * * *',2,'redis'],
    ['shield','SSL renewal','30 2 1 * *',5,'network'],
    ['eval','Nightly eval','0 22 * * *',45,'gpu']
  ].map(([id,name,cron,duration,tag])=>({id,name,cron,duration,tag,enabled:id!=='shield',zone:'America/New_York'}))
});
const storeKey='cron-workbench:1';
let state=presets(),theme='light',loadError=false;
try {
  theme=localStorage.getItem('cron-theme')==='dark'?'dark':'light';
  const saved=localStorage.getItem(storeKey);
  if(saved) state=Exports.validateState(JSON.parse(saved));
} catch {loadError=true;}
let shared=location.hash.startsWith('#fleet=');
if(shared) {
  try {state=Exports.fromHash(location.hash);}
  catch {loadError=true;}
}
const current=()=>state.jobs.find(j=>j.id===state.selected);
let fleetMode=false,now=Date.now(),audit,previewRuns=[],heatUntil=Infinity,toastTimer,invalid=false,editing=false;
function notify(msg) {
  const toast=$('#toast');
  toast.textContent=msg;
  toast.classList.add('show');
  toast.showPopover?.();
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.classList.remove('show');toast.hidePopover?.();},2600);
}
function save() {
  try {
    if(shared) history.replaceState(null,'',Exports.toHash(state));
    else localStorage.setItem(storeKey,JSON.stringify(state));
  } catch {notify('Session only. Share a link or save JSON to keep your changes.');}
}
function setTheme() {
  document.documentElement.dataset.theme=theme;
  $('#theme').innerHTML=icon(theme==='light'?'moon':'sun');
  try {localStorage.setItem('cron-theme',theme);} catch {}
}
function clock(t,seconds=false) {return new Date(t).toISOString().slice(11,seconds?19:16);}
function offsetLabel(t,z) {
  const m=Cron.offsetAt(t,z)/60000;
  return 'UTC'+(m<0?'−':'+')+pad(Math.floor(Math.abs(m)/60))+(m%60?':'+pad(Math.abs(m)%60):'');
}
function stamp(t) {return new Date(t).toISOString().slice(0,19).replace('T',' ');}
function relative(t) {
  const sec=Math.max(0,Math.ceil((t-Date.now())/1000)),m=Math.floor(sec/60),h=Math.floor(m/60);
  return h>=24 ? Math.floor(h/24)+'d '+h%24+'h' : h?h+'h '+m%60+'m':m?m+'m '+sec%60+'s':sec+'s';
}
const city=z=>z.split('/').at(-1).replaceAll('_',' ');
const empty=msg=>'<p class="empty">'+msg+'</p>';
function renderJobs() {
  $('#count').textContent=state.jobs.length;
  $('#jobs').innerHTML=state.jobs.map((j,i)=>'<div class="job '+(j===current()?'selected ':'')+(j.enabled?'':'paused')+'">'+
    '<button class="pick" data-action="select" data-index="'+i+'" aria-pressed="'+(j===current())+'"><span class="tile">'+icon(j.id)+'</span>'+
    '<span class="jobtext"><strong>'+esc(j.name)+'</strong><code>'+esc(j.cron)+'</code></span></button>'+
    '<button role="switch" class="switch" aria-label="Enable '+esc(j.name)+'" aria-checked="'+j.enabled+'" data-action="toggle" data-index="'+i+'"></button></div>').join('')||empty('No scheduled jobs.');
}
function renderSummary() {
  const {peak,slots,windowCount}=audit;
  const groups=Array.from({length:56},(_,i)=>slots.slice(3*i,3*i+3));
  const max=Math.max(...groups.map(g=>g.reduce((n,s)=>n+s.busy,0)),1);
  const bars=groups.map(group=>{
    const value=group.reduce((n,s)=>n+s.busy,0),p=Math.max(...group.map(s=>s.peak));
    return '<i title="'+stamp(group[0].time)+' UTC · Peak '+p+'" class="'+(p>1?'hot':'')+'" style="height:'+Math.max(4,100*value/max)+'%"></i>';
  }).join('');
  $('#summary').innerHTML='<div class="heading"><h2>'+icon('pulse')+'Fleet audit</h2><span class="badge">7 days</span></div>'+
    '<div class="peak"><strong>'+peak+'<small>×</small></strong><span>Peak concurrency</span></div>'+
    '<div class="bars" aria-label="Total execution time in three-hour intervals">'+bars+'</div><div class="scale"><span>Now</span><span>+7d</span></div>'+
    '<div class="status '+(windowCount?'warn':'')+'">'+icon(windowCount?'warning':'check')+(windowCount?windowCount.toLocaleString()+' overlap windows':'No overlaps')+'</div>'+
    '<button class="button review" data-action="audit">View audit '+icon('arrow')+'</button>';
}
function renderEditor() {
  invalid=false;editing=false;
  const j=current();
  if(!j) {
    $('#editor').innerHTML=empty('Add a job to design your first schedule.')+'<button data-action="add" class="button dark">Add job</button>';return;
  }
  $('#editor').innerHTML='<div class="jobhead"><div><h2>'+esc(j.name)+'<button data-action="edit" class="iconbtn" aria-label="Edit job" title="Edit or delete job">'+icon('edit')+'</button></h2>'+
    '<div class="meta">'+icon('clock')+j.duration+' min <b>·</b>'+icon('tag')+esc(j.tag)+(j.enabled?'':' · Paused')+'</div></div>'+
    '<button class="button zone" data-action="jobzone">'+icon('globe')+'<span>'+esc(j.zone)+'</span>'+icon('down')+'</button></div>'+
    '<div class="instrument"><div class="row"><div class="modes"><button data-action="five">5 fields</button><button data-action="six">6 fields</button></div>'+
    '<div class="actions"><button class="copy" data-action="raw">'+icon('edit')+'Edit</button><button class="copy" data-action="copycron">'+icon('copy')+'Copy</button></div></div>'+
    '<div class="expression"><div id="tokens"></div><input id="cron" title="Edit cron expression (/)" aria-label="Cron expression" aria-describedby="explanation" maxlength="256" spellcheck="false" autocomplete="off" value="'+esc(j.cron)+'"></div></div>'+
    '<div class="explain"><div id="explanation" role="status"></div><button data-action="compose" class="compose">'+icon('magic')+'Quick compose</button></div>';
  tokens(j.cron);
}
function tokens(value) {
  const parts=value.trim().split(/\s+/),six=parts.length===6;
  const labels=['Second','Minute','Hour','Day','Month','Weekday'].slice(six?0:1);
  $('#tokens').innerHTML=labels.map((name,i)=>'<div><code class="'+(parts[i]?.length>4?'long':'')+'">'+esc(parts[i]||'–')+'</code><span>'+name+'</span></div>').join('');
  $('.modes [data-action="five"]').setAttribute('aria-pressed',String(!six));
  $('.modes [data-action="six"]').setAttribute('aria-pressed',String(six));
  let c;
  try {
    c=Cron.parse(value);
    $('#explanation').innerHTML=icon('check')+'<span>'+esc(Cron.explain(c))+'</span>';
    invalid=false;
  } catch(e) {
    invalid=true;
    $('#explanation').innerHTML=icon('warning')+'<span>Column '+(e.position+1)+' · '+esc(e.message)+' '+esc(e.hint)+'</span>';
  }
  $('#cron').setAttribute('aria-invalid',String(invalid));
  $('.instrument').classList.toggle('invalid',invalid);
  return c;
}
function commitExpression(value) {
  if(!current() || !tokens(value)) return;
  current().cron=value.trim().replace(/\s+/g,' ');
  $('#cron').value=current().cron;
  editing=false;
  save();renderJobs();refresh();
}
function renderUpcoming() {
  const job=current(),limit=Number($('#limit').value);
  previewRuns=[];
  if(!job || invalid) {$('#upcoming').innerHTML=empty(invalid?'Correct the expression to preview runs.':'No job selected.');return;}
  previewRuns=Cron.next(job.cron,job.zone,now,limit);
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:job.zone,weekday:'short',month:'short',day:'numeric',year:'numeric'});
  const secs=Cron.parse(job.cron).seconds;
  $('#upcoming').innerHTML='<table><thead><tr><th>Date</th><th>'+esc(city(job.zone))+'</th><th>UTC</th><th>In</th></tr></thead><tbody>'+
    previewRuns.map(t=>{
      const local=Cron.civil(t,job.zone),shift=Math.floor(t/DAY)-Math.floor(+local/DAY);
      return '<tr><td>'+fmt.format(t)+'</td><td title="'+offsetLabel(t,job.zone)+'">'+clock(local,secs)+'</td>'+
        '<td title="'+stamp(t)+' UTC">'+clock(t,secs)+(shift?'<small>'+(shift>0?'+':'')+shift+'d</small>':'')+
        '</td><td data-time="'+t+'">'+relative(t)+'</td></tr>';
    }).join('')+'</tbody></table>';
}

function renderHeat() {
  heatUntil=Infinity;
  $('#scope button:first-child').setAttribute('aria-pressed',String(!fleetMode));
  $('#scope button:last-child').setAttribute('aria-pressed',String(fleetMode));
  const jobs=fleetMode ? state.jobs.filter(j=>j.enabled) : current() && !invalid ? [current()] : [];
  if(!state.zones.length || !jobs.length) {
    $('#heat').innerHTML=empty(!state.zones.length?'Add a timezone to compare local hours.':fleetMode?'No active jobs.':'No valid schedule selected.');return;
  }
  const start=Math.floor(now/1000)*1000+1000,end=start+DAY;
  const first=Math.min(...jobs.map(j=>Cron.next(j.cron,j.zone,now,1)[0]));
  heatUntil=first;
  const reference=fleetMode?'UTC':jobs[0].zone;
  const day=Math.floor(+Cron.civil(first,reference)/DAY);
  const times=jobs.map(j=>[...Cron.occurrences(j.cron,j.zone,start,end)]);
  const hours=Array.from({length:24},(_,i)=>i);
  const rows=state.zones.map((z,i)=>{
    const counts=hours.map(()=>0);
    const spans=[...Cron.segments(start,end,z)];
    for(const list of times) {
      let k=0;
      for(const t of list) {
        while(t>=spans[k][1]) k++;
        counts[Math.floor((t+spans[k][2])/HOUR)%24]++;
      }
    }
    const local=Cron.civil(first,z),shift=Math.floor(+local/DAY)-day;
    const cells=counts.map((n,h)=>'<i class="level'+Math.min(4,n)+'" title="'+pad(h)+':00 · '+n+' run'+(n===1?'':'s')+'"></i>').join('');
    return '<div class="zone-row"><div class="city" title="'+esc(z)+'"><strong>'+esc(city(z))+'</strong><small>'+offsetLabel(first,z)+'</small></div>'+
      '<div class="cells">'+cells+'</div><div class="next" title="'+stamp(+local)+' · '+esc(z)+'">'+clock(local)+
      (shift?'<small>'+(shift>0?'+':'')+shift+'d</small>':'')+'</div>'+
      '<button data-action="removezone" data-index="'+i+'" class="iconbtn" aria-label="Remove '+esc(z)+'">'+icon('close')+'</button></div>';
  });
  $('#heat').innerHTML='<div class="zone-row axis"><span>Timezone</span><div class="cells">'+hours.map(i=>'<span>'+(i%3?'':pad(i))+'</span>').join('')+'</div><span>Next run</span></div>'+
    rows.join('')+'<div class="legend"><span>Next 24h · Local hours</span><span>Runs / hr '+[0,1,2,3,4].map(i=>'<i class="level'+i+'"></i>'+(i===0?'0':i===4?'4+':i)).join('')+'</span></div>'+
    (rows.some(row=>row.includes('d</small>'))?'<div class="note">Day shifts relative to '+esc(city(reference))+'.</div>':'');
}
function refresh() {
  now=Date.now();
  audit=FleetAudit.audit(state.jobs,now,false);
  renderSummary();renderUpcoming();renderHeat();
}
function render() {renderJobs();renderEditor();refresh();}
function change() {save();render();}
function tick() {
  const instant=Date.now();
  $('#clock').textContent=clock(instant,true);
  if(!editing && !invalid && !dialog.open) {
    if(instant-audit.start>=60000 || instant<audit.start) refresh();
    else {
      now=instant;
      if(instant>=previewRuns[0]) renderUpcoming();
      if(instant>=heatUntil) renderHeat();
    }
  }
  document.querySelectorAll('[data-time]').forEach(el=>el.textContent=relative(+el.dataset.time));
}
const dialog=$('#dialog');
const input=(name,label,value,attrs='')=>'<label>'+label+'<input name="'+name+'" value="'+esc(value)+'" '+attrs+' required></label>';
const submit=label=>'<button class="button dark" type="submit">'+label+'</button>';
const zoneList=()=>'<datalist id="zones">'+[...new Set(['UTC','America/New_York','Asia/Shanghai','Europe/London',...(Intl.supportedValuesOf?.('timeZone')||[])])].map(z=>'<option value="'+esc(z)+'"></option>').join('')+'</datalist>';
function modal(title,body,handler) {
  dialog.innerHTML='<div class="heading"><h2 id="dialog-title">'+title+'</h2><button class="iconbtn" aria-label="Close" data-action="close">'+icon('close')+'</button></div>'+
    '<form><div class="formbody">'+body+'</div><div role="alert" id="error"></div></form>';
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    if(!handler) return;
    try {handler(Object.fromEntries(new FormData(e.target)));}
    catch(err) {$('#error').textContent=err instanceof Cron.CronError?'Column '+(err.position+1)+' · '+err.message+' '+err.hint:err.message;}
  };
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('[autofocus]')?.focus();
}
function jobForm(add=false) {
  if(add && state.jobs.length>=64) return notify('Fleet limit reached (64 jobs).');
  const j=add?{name:'',cron:'0 9 * * MON-FRI',duration:10,tag:'default',zone:'UTC',enabled:true,id:'j'+Date.now()}:current();
  modal(add?'Add job':'Edit job',input('name','Job name',j.name,'maxlength="80" autofocus')+
    input('cron','Cron expression',j.cron,'maxlength="256" spellcheck="false"')+input('zone','IANA timezone',j.zone,'list="zones"')+zoneList()+
    '<div class="pair">'+input('duration','Duration (min)',j.duration,'type="number" min="1" max="10080"')+input('tag','Resource tag',j.tag,'maxlength="48"')+'</div>'+
    '<div class="row">'+(add?'<span></span>':'<button type="button" class="danger" data-action="delete">'+icon('trash')+'Delete job</button>')+submit(add?'Add job':'Save changes')+'</div>',data=>{
      const item={...j,...data,duration:+data.duration};
      for(const key of ['name','tag','zone','cron']) item[key]=item[key].trim();
      const jobs=add?[...state.jobs,item]:state.jobs.map(old=>old===j?item:old);
      state=Exports.validateState({...state,jobs,selected:item.id});
      dialog.close();change();
    });
}
function zoneForm(add) {
  if(add && state.zones.length>=24) return notify('Matrix limit reached (24 zones).');
  modal(add?'Add timezone':'Schedule timezone',input('zone','IANA timezone',add?'':current().zone,'autofocus list="zones" placeholder="Asia/Tokyo"')+
    zoneList()+submit(add?'Add zone':'Set timezone'),({zone})=>{
      zone=zone.trim(); Cron.formatter(zone);
      if(add) {
        if(state.zones.includes(zone)) throw new Error('Already in the matrix.');
        state.zones.push(zone);
      } else current().zone=zone;
      dialog.close();change();
    });
  $('dialog input').select();
}
function composeForm() {
  const examples=['Every 15 minutes on weekdays','Last Friday of every month at 23:30','Every day at 08:00','Second Tuesday of every month at 09:30','Every 30 seconds'];
  modal('Quick compose',input('phrase','Describe a recurring schedule',examples[0],'autofocus')+
    '<div class="examples">'+examples.map(s=>'<button type="button" data-action="example">'+s+'</button>').join('')+'</div>'+
    '<div class="note">Use intervals in seconds, minutes or hours, or a calendar rule with a time. All times use '+esc(current().zone)+'.</div>'+
    '<div class="row"><code id="generated"></code>'+submit('Apply schedule')+'</div>',({phrase})=>{
      const value=Exports.compose(phrase);
      dialog.close();commitExpression(value);
    });
  const field=$('dialog input');
  field.select();
  field.oninput=()=>{try {$('#generated').textContent=Exports.compose(field.value);} catch {$('#generated').textContent='…';}};
  field.oninput();
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area=document.createElement('textarea');
    area.value=value;area.style.cssText='position:fixed;top:0;left:0;opacity:0';
    (dialog.open?dialog:document.body).append(area);area.select();
    let ok=false;
    try {ok=document.execCommand('copy');} catch {}
    area.remove();
    if(!ok) {
      modal('Copy manually','<textarea readonly autofocus>'+esc(value)+'</textarea>');$('dialog textarea').select();return;
    }
  }
  notify('Copied to clipboard');
}
function exportForm(target) {
  const options={linux:'Linux crontab',github:'GitHub Actions',systemd:'systemd',json:'Fleet JSON',url:'Share link'};
  const notes={
    linux:'For Cronie with CRON_TZ support. Replace the command path before installing.',
    github:'Workflow schedule fragment. GitHub can delay runs and handles skipped DST hours differently.',
    systemd:'Split at the two filenames and replace ExecStart. An active service is not started twice.',
    json:'Includes every job, toggle and matrix timezone. Restore under Job fleet → Fleet options.',
    url:'Includes all jobs and zones. Anyone with the link can read them. A file link requires the same local path.'
  };
  let value='',error='';
  try {
    value=target==='json'?JSON.stringify(state,null,2):target==='url'?location.href.split('#')[0]+Exports.toHash(state):
      Exports.render(current(),target);
  } catch(err) {error=err.message;}
  modal(target==='url'?'Share fleet':'Export schedule','<div class="examples">'+Object.entries(options).map(([k,v])=>
    '<button type="button" data-action="format" data-target="'+k+'" aria-pressed="'+(k===target)+'" '+(!current() && !['url','json'].includes(k)?'disabled':'')+'>'+v+'</button>').join('')+'</div>'+
    (error?'<p class="danger">'+esc(error)+'</p>':'<textarea id="output" readonly rows="9" aria-label="Export content">'+esc(value)+'</textarea>'+
    '<div class="note">'+esc(notes[target])+'</div><button class="button dark" type="button" data-action="copyout">'+icon('copy')+(target==='url'?'Copy link':'Copy to clipboard')+'</button>'));
}


let reviewed;
function review() {
  reviewed=FleetAudit.audit(state.jobs,Date.now(),true);
  const a=reviewed,name=id=>esc(state.jobs.find(j=>j.id===id).name);
  const range=(t,end)=>stamp(t)+' – '+(stamp(t).slice(0,10)===stamp(end).slice(0,10)?clock(end,true):stamp(end));
  modal('Fleet audit · 7 days','<div class="note">'+stamp(a.start)+' UTC · Enabled jobs · All resources</div>'+
    '<div class="metrics"><div>Peak<strong>'+a.peak+'×</strong></div><div>Starts<strong>'+a.runs.toLocaleString()+'</strong></div><div>Shared tag<strong>'+Math.round(a.sharedMs/60000)+' min</strong></div></div>'+
    '<h3>Stagger recommendations</h3>'+
    (a.suggestions.map((s,i)=>'<div class="suggestion"><div><strong>'+name(s.id)+' · '+(s.delta>0?'+':'')+s.delta+' min</strong>'+
      '<code>'+esc(s.cron)+'</code>Peak '+a.peak+'× → '+s.peak+'×</div><button class="button dark" data-action="apply" type="button" data-index="'+i+'">Apply</button></div>').join('')||
      '<div class="note">'+(!a.windowCount?'No conflicts found.':a.runs>20000?'Large fleet. Automatic staggering is disabled.':'No single minute shift lowered the peak. Try changing an hour or reducing duration.')+'</div>')+
    '<h3>Busiest hours · UTC</h3><div class="details">'+(a.busiest.map(s=>'<p>'+range(s.time,s.time+HOUR)+'<br>'+s.starts+' starts · '+(s.busy/60000).toFixed(1)+' job-minutes · peak '+s.peak+'×</p>').join('')||'No activity.')+'</div>'+
    '<h3>Overlap windows ('+a.windowCount.toLocaleString()+') · UTC</h3><div class="details">'+
    (a.windows.map(w=>'<p><strong>'+range(w.start,w.end)+' · '+w.count+'×</strong><br>'+
      w.active.map(j=>name(j.id)+(j.count>1?' × '+j.count:'')).join(' + ')+(w.shared?' <b>· Shared tag</b>':'')+'</p>').join('')||'No overlaps.')+
    (a.windowCount>a.windows.length?'Showing the first 200 windows.':'')+'</div>');
}
function manage() {
  modal('Fleet options','<label>Restore from JSON<textarea name="json" required rows="6" placeholder="Paste exported fleet JSON"></textarea></label>'+
    '<div class="note">Restoring replaces all current jobs and comparison zones.</div><div class="row"><button type="button" data-action="reset">Restore presets</button>'+submit('Import JSON')+'</div>',({json})=>{
      state=Exports.validateState(JSON.parse(json));
      dialog.close();change();
    });
}
function help() {
  modal('Keyboard shortcuts','<div class="details">'+Object.entries({'/':'Edit cron expression',Enter:'Save expression',Esc:'Cancel editing or close dialog',N:'Add job',Q:'Quick compose',A:'Fleet audit',E:'Export',T:'Toggle theme','?':'Keyboard shortcuts'}).map(([key,desc])=>'<p class="row">'+desc+'<kbd>'+key+'</kbd></p>').join('')+'</div>'+
    '<h3>Cron syntax</h3><div class="note">[second] minute hour day month weekday. Use * for all, commas for lists, - for ranges and / for steps. Try L, 15W, FRIL or FRI#2. Restricted day and weekday fields match either condition. DST gaps are skipped and repeated times run twice.</div>');
}
function action(key,el) {
  const i=Number(el?.dataset.index),j=current();
  switch(key) {
    case 'keys':help();break;
    case 'theme':theme=theme==='dark'?'light':'dark';setTheme();break;
    case 'select': state.selected=state.jobs[i].id;fleetMode=false;change();break;
    case 'toggle': state.jobs[i].enabled=!state.jobs[i].enabled;change();$('#jobs [data-action="toggle"][data-index="'+i+'"]').focus({preventScroll:true});break;
    case 'edit':jobForm();break;
    case 'add':jobForm(true);break;
    case 'manage':manage();break;
    case 'reset':
      modal('Restore presets?','<p>Replace this fleet with the six sample jobs and four default zones?</p>'+submit('Restore presets'),()=>{
        state=presets();dialog.close();change();
      });break;
    case 'delete':
      modal('Delete job?','<p>Remove '+esc(j.name)+' from the fleet?</p>'+submit('Delete job'),()=>{
        state.jobs=state.jobs.filter(x=>x!==j);state.selected=state.jobs[0]?.id??null;dialog.close();change();
      });break;
    case 'single':case 'all':fleetMode=key==='all';renderHeat();break;
    case 'zone':case 'jobzone':zoneForm(key==='zone');break;
    case 'removezone':state.zones.splice(i,1);save();renderHeat();break;
    case 'five':case 'six': {
      const c=Cron.parse(j.cron);
      if(c.seconds!==(key==='six')) commitExpression(c.seconds?j.cron.trim().split(/\s+/).slice(1).join(' '):'0 '+j.cron);
      break;
    }
    case 'raw':$('#cron').focus();break;
    case 'copycron':copy($('#cron').value);break;
    case 'compose':if(j) composeForm();break;
    case 'example':$('dialog input').value=el.textContent;$('dialog input').oninput();break;
    case 'audit':review();break;
    case 'apply': {
      const s=reviewed.suggestions[i];
      state.jobs.find(job=>job.id===s.id).cron=s.cron;
      dialog.close();change();notify('Applied offset · Peak '+reviewed.peak+'× → '+audit.peak+'×');break;
    }
    case 'export':case 'share':
      if(invalid) {notify('Fix the cron expression or press Esc to revert.');$('#cron').focus();break;}
      exportForm(key==='share'?'url':j?'linux':'json');break;
    case 'format':exportForm(el.dataset.target);break;
    case 'copyout':copy($('#output').value);break;
    case 'close':dialog.close();break;
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]');
  if(el) action(el.dataset.action,el);
});
document.addEventListener('focusin',e=>{
  if(e.target.id==='cron') {
    editing=true;
    if(!invalid) e.target.select();
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='cron') {
    tokens(e.target.value);
    if(invalid){renderUpcoming();renderHeat();}
    else {
      const j=current(),original=j.cron;
      try {j.cron=e.target.value;renderUpcoming();renderHeat();}
      finally {j.cron=original;}
    }
  }
});
document.addEventListener('focusout',e=>{
  if(e.target.id==='cron') {
    editing=false;
    if(!invalid && current() && e.target.value!==current().cron) commitExpression(e.target.value);
  }
});
document.addEventListener('keydown',e=>{
  if(dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.target.id==='cron') {
    if(e.key==='Escape') {e.target.value=current().cron;tokens(e.target.value);e.target.blur();refresh();}
    if(e.key==='Enter' && !invalid) e.target.blur();
    return;
  }
  if(e.target.matches('input,textarea,select') || e.repeat) return;
  if(e.key==='/') {e.preventDefault();$('#cron')?.focus();return;}
  const key=({'?':'keys',n:'add',q:'compose',a:'audit',e:'export',t:'theme'})[e.key.toLowerCase()];
  if(key) {e.preventDefault();action(key);}
});
$('#limit').onchange=renderUpcoming;
window.addEventListener('hashchange',()=>{
  if(!location.hash) {location.reload();return;}
  try {state=Exports.fromHash(location.hash);shared=true;dialog.close();render();}
  catch {notify('Could not load this share link.');}
});
setTheme();render();tick();setInterval(tick,1000);
if(loadError) notify('Could not restore saved state. Showing the last valid fleet.');
})();
