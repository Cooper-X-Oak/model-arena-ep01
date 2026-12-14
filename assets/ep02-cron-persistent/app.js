(function () {
  'use strict';
  const C = CronEngine, A = ConflictAuditor, E = Exporters;
  const {icon,city,dial} = Graphics;
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad = x => String(x).padStart(2,'0');
  const plural = (n,word) => n.toLocaleString('en-US') + ' ' + word + (n === 1 ? '' : 's');
  const cityName = z => z.split('/').at(-1).replaceAll('_',' ');
  const compactOffset = z => z === 'UTC+00:00' ? 'UTC+0' : z.replace(/UTC([+−])0?/,'UTC$1').replace(/:00$/,'');
  const baseZones = ['America/New_York','Asia/Shanghai','UTC','Europe/London'];
  const zones = [...new Set([...baseZones,...(Intl.supportedValuesOf?.('timeZone') || [])])];
  const storeKey = 'cron-workbench:1';
  const initial = () => ({version:1,expression:'*/15 9-17 * * MON-FRI',zone:baseZones[0],zones:baseZones.slice(),theme:'light',jobs:A.presets.map(j => ({...j}))});
  let state = initial(), page = 'composer', valid = true, cron, upcoming = [], date, selected, density, reference;
  let lastAudit, auditStart, autoDate = true, previewTimer, toastTimer, dialogName, target = 'linux', command = '/usr/local/bin/run-job';
  let usingLink = location.hash.startsWith('#workbench='), storageOK = true;
  const expression = $('#expression'), dialog = $('#dialog');
  const formatDay = (iso, year = false) => new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:year?'numeric':undefined,timeZone:'UTC'});
  const isoDate = ms => new Date(ms).toISOString().slice(0,10);
  const utc = ms => new Date(ms).toISOString().slice(0,19).replace('T',' ');
  function relative(ms) {
    if (ms < 0) return 'Passed';
    const n = Math.ceil(ms / 60000);
    if (ms < 60000) return 'in ' + Math.ceil(ms / 1000) + 's';
    if (n < 60) return 'in ' + n + 'm';
    if (n < 1440) return 'in ' + Math.floor(n/60) + 'h' + (n%60 ? ' ' + n%60 + 'm' : '');
    if (n < 43200) return 'in ' + Math.floor(n/1440) + 'd' + (Math.floor(n/60)%24 ? ' ' + Math.floor(n/60)%24 + 'h' : '');
    return 'in ' + Math.floor(n/1440) + 'd';
  }
  function span(seconds) {
    const hours = Math.floor(seconds/3600), minutes = Math.floor(seconds/60)%60, s = seconds%60;
    return [hours && hours+'h',minutes && minutes+'m',s && s+'s'].filter(Boolean).join(' ') || '0m';
  }
  function notice(message) {
    $('#notice').hidden = !message;
    $('#notice').textContent = message;
  }
  function toast(message) {
    const status = $('#toast');
    clearTimeout(toastTimer);
    if (dialog.open) dialog.append(status);
    else document.body.append(status);
    status.textContent = message;
    status.hidden = false;
    toastTimer = setTimeout(() => status.hidden = true, 2600);
  }
  function restore() {
    let saved;
    try { saved = localStorage.getItem(storeKey); }
    catch { storageOK = false; }
    if (saved) {
      try { state = E.validateState(JSON.parse(saved)); }
      catch { notice('Saved data could not be read. Loaded examples instead.'); }
    }
    if (usingLink) {
      try { state = E.decode(location.hash); }
      catch { usingLink = false; notice('This link is damaged or unsupported. Your local workspace is unchanged.'); }
    }
  }
  function status() {
    $('#fleet-count').textContent = state.jobs.length;
    $('#local-status').innerHTML = icon('lock') + (usingLink ? 'Shared session · Changes stay in this link' : storageOK ? 'Saved locally in this browser' : 'Session only · Storage unavailable');
    document.documentElement.dataset.theme = state.theme;
    $('#theme').innerHTML = icon(state.theme === 'dark' ? 'sun' : 'moon');
  }
  function persist() {
    try {
      if (usingLink) history.replaceState(null,'',E.encode(state));
      else localStorage.setItem(storeKey, JSON.stringify(state));
    } catch { storageOK = false; if (usingLink) notice('Could not update this URL. Use Share to copy your changes.'); }
    status();
  }
  const shareURL = () => location.href.split('#')[0] + E.encode(state);
  function modal(name,title,html) {
    dialogName = name;
    $('#dialog-title').textContent = title;
    $('#dialog-body').innerHTML = html;
    dialog.classList.toggle('wide', ['runs','syntax'].includes(name));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const focus = dialog.querySelector('[autofocus]') || dialog.querySelector('input:not([type=checkbox]), textarea');
    if (focus) { focus.focus(); if (focus.select) focus.select(); }
  }
  function setError(error, el = $('#form-error')) {
    if (el) el.textContent = error instanceof C.CronError ? `Column ${error.column} · ${error.message}. ${error.hint}` : error.message || String(error);
    else toast(error.message || String(error));
  }
  async function copy(text, message = 'Copied to clipboard') {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const box = document.createElement('textarea');
      (dialog.open ? dialog : document.body).append(box);
      box.value = text;
      box.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      box.remove();
      if (!ok) {
        modal('manual','Copy manually',`<p>Clipboard access is unavailable. Press Ctrl/Cmd+C to copy.</p><textarea readonly rows="6">${esc(text)}</textarea>`);
        return;
      }
    }
    toast(message);
  }
  function download(text,name) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  function navigate(next) {
    page = next;
    for (const b of $$('[data-page]')) {
      const active = b.dataset.page === next;
      $('#'+b.dataset.page).hidden = !active;
      if (active) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    }
    if (page === 'fleet') { auditStart = Date.now(); renderFleet(); }
    if (page === 'exports') renderExport();
    if (page === 'composer') renderSchedule(true);
    window.scrollTo(0,0);
  }
  function useExpression(value, zone = state.zone) {
    expression.value = value;
    state.zone = zone;
    if (dialog.open) dialog.close();
    if (page !== 'composer') navigate('composer');
    parseEditor();
  }
  function parseEditor(deferPreview = false) {
    clearTimeout(previewTimer);
    try { cron = C.parse(expression.value); valid = true; }
    catch (err) {
      valid = false;
      cron = null;
      $('#fields').innerHTML = `<button class="link" data-action="error-pos" data-start="${err.position}" data-end="${err.position+err.length}">Column ${err.column} · ${esc(err.field)} ${icon('arrow')}</button><button class="subtle" data-action="syntax">Syntax guide</button>`;
      $('#description').innerHTML = icon('warning') + `<span>${esc(err.message)}. ${esc(err.hint)}</span>`;
    }
    expression.setAttribute('aria-invalid',String(!valid));
    $('.editor').classList.toggle('invalid',!valid);
    $('#save').disabled = $('#copy-cron').disabled = !valid;
    if ($('#source-zone span')?.textContent !== state.zone) {
      $('#source-zone').innerHTML = icon('globe') + `<span>${esc(state.zone)}</span>` + icon('down');
    }
    if (valid) {
      state.expression = cron.expression;
      const labels = ['Second','Minute','Hour','Day','Month','Weekday'];
      $('#fields').innerHTML = cron.fields.map((f,i) =>
        `<button data-action="field" data-start="${f.offset}" data-end="${f.offset+f.raw.length}" title="Select ${f.name} · ${esc(f.raw)}"><span>${labels[i+(cron.hasSeconds?0:1)]}</span><code>${esc(f.raw)}</code></button>`).join('');
      $('#description').innerHTML = icon('valid') + '<span>' + esc(C.explain(cron)) + '</span>';
      persist();
    }
    if (deferPreview) previewTimer = setTimeout(() => renderSchedule(true),100);
    else renderSchedule(true);
  }
  function renderSchedule(reset) {
    reference = Date.now();
    upcoming = valid ? C.next(cron,state.zone,reference,5) : [];
    if (reset || autoDate) {
      selected = upcoming[0];
      date = C.local(selected ?? reference,state.zone).date;
      autoDate = true;
    }
    refreshDay();
  }
  function refreshDay() {
    density = valid ? C.density(cron,state.zone,date,state.zones) : {times:[],rows:[]};
    if (!density.times.includes(selected)) selected = density.times.find(t => t > reference) ?? density.times[0];
    renderUpcoming();
    renderMatrix();
  }
  function renderUpcoming() {
    $('#view-runs').disabled = !upcoming.length;
    if (!upcoming.length) {
      $('#upcoming').innerHTML = `<div class="empty">${icon('clock')}<strong>${valid?'No matching dates':'Waiting for a valid expression'}</strong>${valid?'Check the day and month combination.':'Fix the highlighted field to preview runs.'}</div>`;
      return;
    }
    const first = C.local(upcoming[0],state.zone);
    const offsetChanges = upcoming.some(t=>C.offsetAt(t,state.zone)!==first.offset);
    const rows = upcoming.map((t,i) => {
      const loc = C.local(t,state.zone);
      const sameDate = loc.date === date;
      const label = offsetChanges && sameDate ? compactOffset(loc.label) :
        !sameDate ? formatDay(loc.date) : relative(t-reference);
      return `<button data-action="pick" data-t="${t}" aria-pressed="${selected===t}" class="run" title="${esc(formatDay(loc.date,true)+' '+loc.time+' '+loc.label)}">
        <span class="rank">${pad(i+1)}</span><strong>${loc.time}</strong><span ${sameDate && !offsetChanges?'data-remaining="'+t+'"':''}>${label}</span></button>`;
    }).join('');
    $('#upcoming').innerHTML = `<div class="instrument">${dial(density,state.zone,selected)}<span>${formatDay(date)}</span></div>
      <div class="run-list"><div class="run-header"><span>${esc(cityName(state.zone))}</span><span>${offsetChanges?'DST shift':compactOffset(first.label)}</span></div>${rows}</div>`;
  }
  function pick(t) {
    const d = C.local(t,state.zone).date;
    selected = t;
    autoDate = t === upcoming[0];
    if (date !== d) { date = d; refreshDay(); }
    else { renderUpcoming(); renderMatrix(); }
  }
  function changeDate(value) {
    if (!value || value < '1900-01-01' || value > '9999-12-29') { $('#matrix-date').value = date; return; }
    date = value;
    autoDate = false;
    refreshDay();
  }
  function shiftLabel(n) { return n ? (n > 0 ? '+' : '−') + Math.abs(n) + 'd' : ''; }
  function renderMatrix() {
    $('#day-label').textContent = formatDay(date);
    $('#matrix-date').value = date;
    $('#matrix-info').innerHTML = valid ? `${icon('clock')}<span><strong>${plural(density.times.length,'run')}</strong> on ${formatDay(date)} in ${esc(cityName(state.zone))}</span>` +
      (!autoDate && upcoming.length ? '<button class="link" data-action="pick" data-t="'+upcoming[0]+'">Next run</button>' : '') : '';
    if (!valid || !state.zones.length) {
      $('#matrix').innerHTML = `<div class="empty">${icon('globe')}${valid?'Add a time zone to compare local run times.':'Enter a valid schedule to compare time zones.'}</div>`;
      return;
    }
    const hours = Array.from({length:24},(_,i) => `<span>${pad(i)}</span>`).join('');
    const max = Math.max(1,...density.rows.flatMap(r => r.cells.map(c => c.count)));
    const matrix = density.rows.map(({zone,cells},i) => {
      const loc = C.local(selected ?? Date.parse(date+'T12:00Z'),zone);
      const shift = (Date.parse(loc.date)-Date.parse(date)) / C.DAY;
      const bars = cells.map((cell,h) => {
        const active = selected != null && loc.hour === h;
        const shifted = [...cell.shifts].some(n=>n!==0);
        const info = [...cell.shifts].map(n=>shiftLabel(n) || 'same day').join(', ');
        const tip = `${cityName(zone)} · ${pad(h)}:00–${pad(h)}:59 · ${plural(cell.count,'run')}${info?' · '+info:''}`;
        const level = Math.ceil(cell.count / max * 4);
        return `<button class="cell d${level}${shifted?' shifted':''}${active?' current':''}" data-tip="${esc(tip)}" aria-label="${esc(tip)}" ${cell.count?'data-action="pick" data-t="'+cell.first+'"':'aria-disabled="true" tabindex="-1"'}></button>`;
      }).join('');
      return `<div class="matrix-row">
        <div class="location" title="${esc(zone)}">${city(zone)}<div><strong>${esc(cityName(zone))}</strong><small>${loc.label}</small></div></div>
        <div class="bars">${bars}</div>
        <div class="local-time" title="${selected!=null?esc(formatDay(loc.date,true)+' '+loc.time):'No runs'}">${selected!=null?loc.time.slice(0,cron.hasSeconds?8:5):'—'}${selected!=null && shift?`<small>${shiftLabel(shift)}</small>`:''}</div>
        <button data-action="remove-zone" data-index="${i}" class="icon-btn remove" aria-label="Remove ${esc(zone)}" title="Remove ${esc(zone)}">${icon('x')}</button>
      </div>`;
    }).join('');
    $('#matrix').innerHTML = `<div class="matrix-row ruler"><span>Location</span><div class="bars">${hours}</div><span>Run time</span></div>${matrix}`;
    if (selected != null) $$('#matrix .current').forEach((el,i) => {
      const localTime = selected + C.offsetAt(selected, state.zones[i]);
      const phase = ((localTime % 3600000) + 3600000) % 3600000;
      el.style.setProperty('--minute', (phase / 36000) + '%');
    });
  }

  function renderFleet() {
    const jobs = state.jobs;
    const result = lastAudit = A.audit(jobs, auditStart);
    const {peak, peakAt, overlapSeconds, runs, recommendations, windowCount, windows, busiest} = result;
    const rows = jobs.map((j,i) => `<div class="job-row${j.enabled?'':' disabled'}">
      <button class="toggle" role="switch" aria-checked="${j.enabled}" aria-label="Enable ${esc(j.name)}" data-action="toggle" data-index="${i}"></button>
      <div class="job-name"><strong>${esc(j.name)}</strong><small>${esc(j.zone)}</small></div>
      <button class="expr-link" title="Open in composer" data-action="load-job" data-index="${i}"><code>${esc(j.expression)}</code></button>
      <span class="duration">${j.duration} min</span><span class="tag">${esc(j.resource)}</span>
      <div class="inline"><button data-action="edit" class="icon-btn" title="Edit job" aria-label="Edit ${esc(j.name)}" data-index="${i}">${icon('edit')}</button>
      <button data-action="delete" class="icon-btn danger" title="Delete job" aria-label="Delete ${esc(j.name)}" data-index="${i}">${icon('trash')}</button></div>
    </div>`).join('');
    const stats = [[runs.toLocaleString('en-US'),'Scheduled starts'],[peak,'Peak concurrency'],[windowCount.toLocaleString('en-US'),'Overlap windows'],[span(overlapSeconds),'Time overlapping']];
    const suggestions = recommendations.slice(0,3).map((r,i) => `<div class="recommendation">
      <div><strong>${esc(r.name)} <span class="blue">${r.delta>0?'+':''}${r.delta} min</span></strong>
      <code>${esc(r.expression)}</code>
      <small>Peak ${peak} → ${r.peak} · Pair overlap ${span(result.pairs)} → ${span(r.pairs)}</small></div>
      <button class="btn small" data-action="apply" data-index="${i}">Apply</button></div>`).join('');
    const collisions = windows.map(w => `<div class="window"><div><strong>${esc(w.jobs.map(j=>j.name+(j.count>1?' ×'+j.count:'')).join(' + '))}</strong>
      <small>${utc(w.start).slice(5)} – ${utc(w.end).slice(0,10)===utc(w.start).slice(0,10)?utc(w.end).slice(11):utc(w.end).slice(5)} UTC ${w.shared?' · Same resource':''}</small></div>
      <b>${w.concurrency}×</b></div>`).join('');
    $('#fleet').innerHTML = `<div class="page-heading"><div><h2>Job fleet</h2><p>${jobs.filter(j=>j.enabled).length} of ${jobs.length} jobs enabled · 7-day simulation</p></div>
      <button class="btn primary" data-action="add-job">${icon('plus')}Add job</button></div>
      <div class="fleet-grid"><article class="panel jobs"><div class="heading"><h3>Schedules</h3><button class="link" data-action="presets">${icon('layers')}Presets</button></div>
        ${rows || '<div class="empty">Your fleet is empty. Add a job or choose a preset.</div>'}
      </article>
      <article class="panel summary"><div class="heading"><h3>Concurrency</h3><button class="icon-btn" data-action="recompute" title="Run again from now" aria-label="Refresh simulation">${icon('refresh')}</button></div>
        <div class="stats">${stats.map(([n,label])=>`<div><strong>${n}</strong><span>${label}</span></div>`).join('')}</div>
        <p>From ${utc(result.from)} UTC${result.carried?' · '+result.carried+' already running':''}</p>
        ${peakAt?`<p>First peak at ${utc(peakAt)} UTC</p>`:''}
        <h4>Busiest 15-minute slots · UTC</h4>
        ${busiest.map(x=>`<div class="busy"><span>${utc(x.time).slice(5,16)}</span><meter min="0" max="${busiest[0].runs}" value="${x.runs}"></meter><b>${plural(x.runs,'start')}</b></div>`).join('') || '<p>No starts in this window.</p>'}
      </article>
      <article class="panel overlaps"><div class="heading"><h3>Overlap windows</h3><span class="muted">${windowCount>100?'First 100 of ':''}${windowCount}</span></div>
        <div class="scroll">${collisions || '<div class="empty">No overlapping runs in the next 7 days.</div>'}</div>
      </article>
      <article class="panel suggestions"><h3>Stagger suggestions</h3>
        ${suggestions ? '<p>Each change is simulated independently. Pair overlap sums the time shared by each pair of runs.</p>'+suggestions : `<p>${peak>1?'No safe improvement found in the offset search. Try a different hour, shorter durations or fewer simultaneous jobs.':'No changes needed in this window.'}</p>`}
      </article></div>`;
  }
  const targets = {linux:'Linux crontab',github:'GitHub Actions',systemd:'systemd',json:'JSON',url:'Share link'};
  const help = {
    linux:'User crontab for Cronie with CRON_TZ. Verify daemon support and the executable path. The time zone directive also affects following lines.',
    github:'Paste this trigger into a workflow on the default branch. GitHub can delay events and advances skipped spring times to the next valid time.',
    systemd:'Save both units under the indicated file names. ExecStart uses systemd argument syntax. A running service is not restarted when its timer fires.',
    json:'Includes the expression, display zones, theme and every job. Import a saved workspace with the button below.',
    url:'The fragment includes your complete fleet. Anyone with the link can read it. File links require the same local path. For other machines, use JSON or a shared static host.'
  };
  function renderExport() {
    const workspace = target === 'json' || target === 'url';
    $('#exports').innerHTML = `<div class="page-heading"><div><h2>Export</h2><p>${workspace?'Entire workspace':'Current composer schedule'}</p></div>
      <button class="btn" data-action="import">${icon('upload')}Import JSON</button></div>
      <article class="panel export-panel">
        <div class="targets">${Object.entries(targets).map(([key,label])=>`<button class="${key===target?'active':''}" data-action="target" data-key="${key}">${label}</button>`).join('')}</div>
        <div class="export-body"><div><h3>${targets[target]}</h3><p>${help[target]}</p>
        <div class="schedule-tag"><code>${esc(state.expression)}</code><span>${esc(state.zone)}</span></div>
        ${valid?'':'<p class="error">Showing the last valid schedule. Your incomplete draft is excluded.</p>'}
        ${['linux','systemd'].includes(target)?`<label>Command<input id="command" value="${esc(command)}" spellcheck="false" maxlength="600"></label>`:''}
        <button class="link" data-page-link="composer" data-action="return">${icon('left')}Edit schedule</button></div>
        <div class="export-code"><div class="heading"><strong>Preview</strong><div class="inline"><button id="download" class="btn small" data-action="download">${icon('download')}Save</button><button id="copy-export" class="btn primary small" data-action="copy-export">${icon('copy')}Copy</button></div></div><pre id="output"></pre></div>
      </div></article>`;
    updateExport();
  }
  function updateExport() {
    const output = $('#output');
    try {
      output.textContent = target === 'json' ? E.json(state) : target === 'url' ? shareURL() : E.generate(target,state.expression,state.zone,command);
      output.classList.remove('error');
      $('#copy-export').disabled = $('#download').disabled = false;
    } catch (err) {
      output.textContent = err.message;
      output.classList.add('error');
      $('#copy-export').disabled = $('#download').disabled = true;
    }
  }
  function saveExport() {
    const text = $('#output').textContent;
    if (target === 'systemd') {
      const [timer,service] = text.split('\n\n# scheduled-job.service\n');
      download(timer+'\n','scheduled-job.timer');
      download(service+'\n','scheduled-job.service');
    } else download(text+'\n', {linux:'crontab.txt',github:'schedule.yml',json:'workbench.json',url:'workbench-link.txt'}[target]);
  }

  const presets = [
    ['Weekday hours','*/15 9-17 * * MON-FRI'],['Every 30 seconds','*/30 * * * * *'],
    ['Month close','0 18 L * *'],['Second Friday','0 9 * * FRI#2'],
    ...A.presets.map(j => [j.name,j.expression,j.zone])
  ];
  const samples = ['Every 15 minutes on weekdays','Last Friday of every month at 23:30','Every 30 seconds','Second Monday at 09:00','Daily at 06:30'];
  const errorSlot = '<div id="form-error" class="error" role="alert"></div>';
  const formEnd = (label,cls = 'primary') => `${errorSlot}<div class="actions"><button type="button" class="btn" data-action="close">Cancel</button><button type="submit" class="btn ${cls}">${label}</button></div></form>`;
  function openQuick() {
    modal('quick','Quick compose',`<form id="quick-form"><label>Describe a schedule in English<input name="phrase" id="phrase" placeholder="Every 15 minutes on weekdays" autocomplete="off" required maxlength="180"></label>
      <div class="examples">${samples.map((s,i)=>`<button type="button" class="example" data-action="sample" data-index="${i}">${s}</button>`).join('')}</div>
      <p>Use intervals, weekdays, a numbered day of the month, or an ordinal weekday with a time.</p>${formEnd('Use schedule')}`);
  }
  function openPresets() {
    modal('presets','Schedule presets',`<div class="choices">${presets.map(([name,expr,zone],i)=>
      `<button data-action="preset" data-index="${i}"><span><strong>${name}</strong>${zone?`<small>${zone}</small>`:''}</span><code>${expr}</code></button>`).join('')}</div>`);
  }
  function openZone(mode) {
    modal(mode,mode==='source-zone'?'Schedule time zone':'Add a time zone',`<form id="zone-form">
      <label>IANA time zone<input name="zone" id="zone-search" autocomplete="off" placeholder="Search by city or zone" value="${mode==='source-zone'?esc(state.zone):''}"></label>
      <div id="zone-choices" class="choices"></div>${formEnd(mode==='source-zone'?'Set time zone':'Add zone')}`);
    zoneChoices('');
  }
  function zoneChoices(filter) {
    const choices = zones.filter(z => z.replaceAll('_',' ').toLowerCase().includes(filter.trim().replaceAll('_',' ').toLowerCase())
      && !(dialogName === 'add-zone' && state.zones.includes(z)));
    $('#zone-choices').innerHTML = choices.slice(0,60).map(z => `<button type="button" data-action="choose-zone" data-zone="${esc(z)}"><span>${esc(z)}</span><small>${C.local(Date.now(),z).label}</small></button>`).join('') || '<p>Enter a full IANA identifier to check another zone.</p>';
  }
  function setZone(value) {
    const match = zones.find(z=>cityName(z).toLowerCase()===value.toLowerCase());
    const zone = match || value;
    const canonical = C.zoneName(zone);
    if (dialogName === 'source-zone') {
      state.zone = zone;
      parseEditor();
    } else {
      if (state.zones.length >= 16) throw new Error('Remove a zone first. The matrix supports up to 16 zones.');
      if (state.zones.some(z=>C.zoneName(z)===canonical)) throw new Error('That time zone is already in the matrix.');
      state.zones.push(zone);
      refreshDay();
    }
    persist();
    dialog.close();
  }
  function openJob(index, preset) {
    const job = state.jobs[index] || preset || {name:'',expression:valid?state.expression:'0 * * * *',zone:state.zone,duration:15,resource:'default',enabled:true};
    modal('job',index>=0?'Edit job':'Add to fleet',`<form id="job-form" data-index="${index}">
      <label>Job name<input name="name" maxlength="80" required value="${esc(job.name)}" placeholder="Database backup"></label>
      <label>Cron expression<input class="mono" name="expression" required maxlength="512" spellcheck="false" value="${esc(job.expression)}"></label>
      <label>Time zone<input name="zone" list="zone-list" required value="${esc(job.zone)}"></label>
      <div class="two"><label>Duration (minutes)<input type="number" min="1" max="10080" required name="duration" value="${job.duration}"></label>
      <label>Resource tag<input name="resource" required maxlength="48" value="${esc(job.resource)}"></label></div>
      <label class="check"><input type="checkbox" name="enabled" ${job.enabled?'checked':''}> Enabled in simulation</label>
      ${formEnd(index>=0?'Save changes':'Add job')}`);
  }
  function showRuns() {
    modal('runs','Upcoming runs',`<div class="between"><span class="muted">${esc(state.zone)}</span><select aria-label="Number of runs" id="run-count">${[10,25,50,100,250].map(n=>`<option value="${n}">Next ${n}</option>`).join('')}<option value="custom">Custom…</option></select></div><div id="custom-count" hidden><label>Number of runs (1–500)<input id="requested-count" type="number" min="1" max="500" step="1" value="10" required></label></div><div id="more-runs" class="choices"></div><p>Skipped clock times are omitted. Repeated local times appear twice with different UTC offsets.</p>`);
    fillRuns(10);
  }
  function fillRuns(n) {
    $('#more-runs').innerHTML = C.next(cron,state.zone,Date.now(),n).map(t => {
      const l = C.local(t,state.zone);
      return `<button data-action="pick" data-t="${t}"><span>${formatDay(l.date,true)}</span><code>${l.time} <small>${l.label}</small></code></button>`;
    }).join('');
  }
  function guide() {
    const fields = [['Seconds (optional)','0–59','*/10'],['Minutes','0–59','5-50/15'],['Hours','0–23','9,14'],['Day of month','1–31, L, LW, nW','15W'],['Month','1–12, JAN–DEC','MAR-JUN'],['Weekday','0–7, SUN–SAT','FRI#2']];
    modal('syntax','Cron syntax',`<p>Five fields start with minutes. Add seconds at the beginning for six fields. Sunday is 0 or 7.</p>
      ${fields.map(([f,range,s])=>`<div class="guide"><strong>${f}</strong><span>${range}</span><code>${s}</code></div>`).join('')}
      <p><code>*</code> selects every value, commas combine choices, a dash defines an inclusive range, and <code>/</code> sets a step within a field.</p>
      <p><code>L</code> is the last day. <code>LW</code> is the last weekday. <code>15W</code> is the weekday nearest the 15th within that month. <code>5L</code> is the last Friday. <code>FRI#2</code> is the second Friday.</p>
      <p>When both day fields are restricted, matching either one triggers a run. The clock skips nonexistent times and includes both occurrences of a repeated time.</p>`);
  }
  function shortcuts() {
    const list = [['Focus expression','/'],['Quick compose','Q'],['Open job fleet','F'],['Export','E'],['Toggle theme','T'],['Show shortcuts','?'],['Close dialog','Esc']];
    modal('keys','Keyboard shortcuts',list.map(([name,key])=>`<div class="key-row">${name}<kbd>${key}</kbd></div>`).join(''));
  }

  function fleetChanged(message) {
    persist();
    if (dialog.open) dialog.close();
    if (page === 'fleet') renderFleet();
    else navigate('fleet');
    if (message) toast(message);
  }
  function applyOffset(i) {
    const r = lastAudit.recommendations[i], job = state.jobs.find(j => j.id === r.id);
    if (!job || job.expression !== r.before) throw new Error('Refresh the simulation first.');
    job.expression = r.expression;
    const before = lastAudit.peak;
    fleetChanged(`${job.name} shifted ${r.delta>0?'+':''}${r.delta} min · Peak ${before} → ${r.peak}`);
  }
  function onSubmit(form) {
    const values = Object.fromEntries(new FormData(form));
    const i = Number(form.dataset.index);
    switch (form.id) {
      case 'zone-form': setZone(values.zone.trim()); break;
      case 'quick-form': useExpression(E.compose(values.phrase)); break;
      case 'job-form': {
        if (i < 0 && state.jobs.length >= 64) throw new Error('The fleet supports 64 jobs. Remove a job first.');
        const job = {id:state.jobs[i]?.id || 'j-'+crypto.getRandomValues(new Uint32Array(3)).join('-'),
          name:values.name.trim(),expression:C.parse(values.expression).expression,zone:values.zone.trim(),
          duration:+values.duration,resource:values.resource.trim(),enabled:!!values.enabled};
        A.validate(job);
        if (i < 0) state.jobs.push(job); else state.jobs[i] = job;
        fleetChanged(i < 0 ? 'Job added to fleet' : 'Changes saved');
        break;
      }
      case 'delete-form': state.jobs.splice(i,1); fleetChanged('Job removed'); break;
      case 'import-form': {
        const restored = E.validateState(JSON.parse(values.data));
        state = restored;
        persist();
        useExpression(state.expression);
        toast('Workspace imported');
        break;
      }
    }
  }
  function action(button) {
    const {action:name, index, start, end, t, key} = button.dataset;
    const i = +index;
    switch (name) {
      case 'field': case 'error-pos':
        expression.focus(); expression.setSelectionRange(+start,+end); break;
      case 'copy-cron': copy(state.expression,'Expression copied'); break;
      case 'quick': openQuick(); break;
      case 'sample': $('#phrase').value = samples[i]; $('#phrase').focus(); break;
      case 'presets': openPresets(); break;
      case 'preset': {
        const [name,expr,zone] = presets[i];
        if (page === 'fleet') openJob(-1,{name,expression:expr,zone:zone||state.zone,duration:A.presets[i-4]?.duration||15,resource:A.presets[i-4]?.resource||'default',enabled:true});
        else useExpression(expr,zone||state.zone);
        break;
      }
      case 'source-zone': case 'add-zone': openZone(name); break;
      case 'choose-zone': setZone(button.dataset.zone); break;
      case 'remove-zone': state.zones.splice(i,1); persist(); refreshDay(); break;
      case 'runs': showRuns(); break;
      case 'pick': if (dialog.open) dialog.close(); pick(+t); break;
      case 'prev': case 'next': changeDate(isoDate(Date.parse(date)+(name==='next'?1:-1)*C.DAY)); break;
      case 'save': case 'add-job': openJob(-1); break;
      case 'edit': openJob(i); break;
      case 'load-job': useExpression(state.jobs[i].expression,state.jobs[i].zone); break;
      case 'delete':
        modal('delete','Delete job',`<form id="delete-form" data-index="${i}"><p>Remove <strong>${esc(state.jobs[i].name)}</strong> from the fleet?</p>${formEnd('Delete job','destructive')}`);
        break;
      case 'toggle':
        state.jobs[i].enabled = !state.jobs[i].enabled;
        fleetChanged();
        $$('[data-action="toggle"]')[i].focus({preventScroll:true});
        break;
      case 'apply': applyOffset(i); break;
      case 'recompute': auditStart = Date.now(); renderFleet(); toast('Simulation refreshed'); break;
      case 'target': target=key; renderExport(); break;
      case 'return': navigate('composer'); break;
      case 'download': saveExport(); break;
      case 'copy-export': copy($('#output').textContent); break;
      case 'import':
        modal('import','Import JSON',`<form id="import-form"><label>Workspace JSON<textarea name="data" rows="7" maxlength="150000" required placeholder="Paste your exported JSON"></textarea></label><p>This will replace the current expression, fleet, time zones and theme.</p>${formEnd('Replace workspace')}</form>`);
        break;
      case 'share':
        modal('share','Share workspace',`<p>This link contains the ${valid?'current':'last valid'} schedule, all ${plural(state.jobs.length,'job')}, time zones and theme. Anyone with the link can read the data.</p><label>Workspace URL<textarea id="share-link" rows="3" readonly>${esc(shareURL())}</textarea></label>
          <p>${location.protocol==='file:'?'This local link needs the same file path. Export JSON to share across computers.':'The recipient needs access to this static page. The data stays in the URL fragment.'}</p>
          <div class="actions"><button class="btn" data-action="json-file">${icon('download')}Save JSON</button><button class="btn primary" data-action="copy-link">${icon('copy')}Copy link</button></div>`);
        break;
      case 'json-file': download(E.json(state),'workbench.json'); break;
      case 'copy-link': copy($('#share-link').value,'Workspace link copied'); break;
      case 'syntax': guide(); break;
      case 'keys': shortcuts(); break;
      case 'theme':
        state.theme = state.theme==='light'?'dark':'light';
        persist();
        if (page === 'exports') updateExport();
        break;
      case 'close': dialog.close(); break;
    }
  }
  document.addEventListener('click', event => {
    $('#tooltip').hidden = true;
    const b = event.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.page) navigate(b.dataset.page);
    else if (b.dataset.action) {
      try { action(b); } catch (err) { setError(err); }
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  document.addEventListener('submit',event => {
    event.preventDefault();
    try { onSubmit(event.target); } catch (err) { setError(err); }
  });
  document.addEventListener('input',event => {
    if (event.target === expression) parseEditor(true);
    if (event.target.id === 'zone-search') zoneChoices(event.target.value);
    if (event.target.id === 'command') { command = event.target.value; updateExport(); }
    if (event.target.id === 'requested-count') {
      if (event.target.validity.valid) fillRuns(+event.target.value);
      else $('#more-runs').textContent = 'Enter a whole number from 1 to 500.';
    }
  });
  // Do not recreate buttons on input blur. A pending click must keep its target.
  $('#matrix-date').addEventListener('change',e => changeDate(e.target.value));
  $('#matrix-date').addEventListener('click',e => { try { e.target.showPicker?.(); } catch {} });
  document.addEventListener('change',e => {
    if (e.target.id !== 'run-count') return;
    const custom = e.target.value === 'custom';
    $('#custom-count').hidden = !custom;
    if (custom) {
      $('#requested-count').select();
      $('#requested-count').dispatchEvent(new Event('input',{bubbles:true}));
    } else fillRuns(+e.target.value);
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || dialog.open || e.target.closest('textarea,input,select,[contenteditable]')) return;
    const keys = {
      '/':()=>{ if (page !== 'composer') navigate('composer'); expression.focus(); expression.select(); },
      q:openQuick, f:()=>navigate('fleet'), e:()=>navigate('exports'), t:()=>$('#theme').click(), '?':shortcuts
    };
    const key = e.key.toLowerCase();
    if (Object.hasOwn(keys,key)) { e.preventDefault(); keys[key](); }
  });
  function showTip(event) {
    const cell = event.target.closest('[data-tip]');
    if (!cell || event.pointerType === 'touch') return;
    const tip = $('#tooltip'), rect = cell.getBoundingClientRect();
    tip.textContent = cell.dataset.tip;
    tip.hidden = false;
    tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6,rect.left+rect.width/2-tip.offsetWidth/2))+'px';
    tip.style.top = Math.max(6,rect.top - tip.offsetHeight - 8)+'px';
  }
  for (const type of ['pointerover','focusin']) $('#matrix').addEventListener(type,showTip);
  for (const type of ['pointerout','focusout']) $('#matrix').addEventListener(type,()=>$('#tooltip').hidden=true);
  window.addEventListener('scroll',()=>$('#tooltip').hidden=true,{passive:true});
  window.addEventListener('hashchange',()=>{
    if (dialog.open) dialog.close();
    usingLink = location.hash.startsWith('#workbench=');
    state = initial();
    notice('');
    restore();
    expression.value = state.expression;
    parseEditor();
    status();
    navigate('composer');
  });
  function tick() {
    if (document.hidden || page!=='composer' || dialog.open || !valid || !upcoming.length) return;
    const now = Date.now();
    if (now >= upcoming[0]) {
      reference = now;
      upcoming = C.next(cron,state.zone,now,5);
      if (!autoDate) { renderUpcoming(); return; }
      selected = upcoming[0];
      const nextDate = C.local(selected ?? now,state.zone).date;
      if (date !== nextDate) {
        date = nextDate;
        refreshDay();
      } else {
        renderUpcoming();
        renderMatrix();
      }
    } else {
      for (const el of $$('[data-remaining]')) el.textContent = relative(+el.dataset.remaining-now);
    }
  }
  for (const el of $$('[data-i]')) el.outerHTML = icon(el.dataset.i);
  $('#zone-list').innerHTML = zones.map(zone=>`<option value="${esc(zone)}"></option>`).join('');
  restore();
  status();
  expression.value = state.expression;
  parseEditor();
  setInterval(tick,1000);
  document.addEventListener('visibilitychange',tick);
})();
