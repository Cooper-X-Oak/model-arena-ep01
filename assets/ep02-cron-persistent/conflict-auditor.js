/* Half-open execution windows [start, end). A profile stores only changes
   in concurrency, so simultaneous starts and finishes cancel exactly. */
(function (root) {
  'use strict';
  const C = root.CronEngine;
  const WEEK = 7 * 86400;
  const presets = [
    ['Database backup', '0 2 * * *', 'UTC', 45, 'database'],
    ['Billing sync', '0 2 * * *', 'UTC', 20, 'database'],
    ['Analytics ETL', '0 2 * * MON-FRI', 'UTC', 35, 'warehouse'],
    ['Cache warmup', '*/30 7-20 * * *', 'America/New_York', 6, 'cache'],
    ['TLS renewal', '15 4 * * SUN', 'Europe/London', 10, 'edge'],
    ['Nightly eval', '30 2 * * *', 'UTC', 40, 'gpu']
  ].map(([name,expression,zone,duration,resource],i) => ({id:'job-' + (i+1), name, expression, zone, duration, resource, enabled:true}));

  function validate(job) {
    if (!job || typeof job.id !== 'string' || !/^[\w-]{1,64}$/.test(job.id)) throw new Error('Invalid job ID.');
    for (const [field, limit] of [['name',80],['resource',48]]) {
      if (typeof job[field] !== 'string' || !job[field].trim() || /[\u0000-\u001f]/.test(job[field]) || job[field].length > limit)
        throw new Error('Check job ' + field + ' (1–' + limit + ' characters).');
    }
    if (typeof job.enabled !== 'boolean') throw new Error('Invalid job status.');
    if (!Number.isInteger(job.duration) || job.duration < 1 || job.duration > 10080) throw new Error('Duration must be 1–10,080 whole minutes.');
    C.zoneName(job.zone);
    return C.parse(job.expression);
  }

  function profile(job, cron, from, slots) {
    const duration = job.duration * 60;
    let runs = 0, carried = 0;
    // Dense second schedules use bounded storage. Sparse jobs avoid a scan
    // of all 604800 seconds on every candidate evaluation.
    const dense = cron.second.values.length * cron.minute.values.length * cron.hour.values.length > 600;
    const diff = dense ? new Int32Array(WEEK + 1) : new Map();
    for (const t of C.occurrences(cron, job.zone, from - duration * 1000 + 1, from + WEEK * 1000)) {
      const x = (t - from) / 1000, start = Math.max(0, x), end = Math.min(WEEK, x + duration);
      if (dense) { diff[start]++; diff[end]--; }
      else {
        diff.set(start, (diff.get(start) || 0) + 1);
        diff.set(end, (diff.get(end) || 0) - 1);
      }
      if (x < 0) carried++;
      else {
        runs++;
        if (slots) {
          const slot = Math.floor(t / 900000) * 900000;
          slots.set(slot, (slots.get(slot) || 0) + 1);
        }
      }
    }
    const events = [];
    if (dense) {
      for (let t = 0; t < diff.length; t++) if (diff[t]) events.push(t, diff[t]);
    } else {
      for (const t of [...diff.keys()].sort((a,b) => a-b)) if (diff.get(t)) events.push(t, diff.get(t));
    }
    return {job, cron, events, runs, carried};
  }

  function sweep(profiles, from, detail) {
    const n = profiles.length, cursors = new Int32Array(n), counts = new Int32Array(n);
    const windows = [], byTag = new Map();
    const tags = profiles.map(p => p.job.resource.trim().toLowerCase());
    let peak = 0, peakAt = null, active = 0, pairs = 0, sameTag = 0, resourcePairs = 0;
    let time = 0, overlapSeconds = 0, windowCount = 0;
    while (time < WEEK) {
      let next = WEEK;
      for (let i = 0; i < n; i++) {
        const events = profiles[i].events, p = cursors[i];
        if (events[p] === time) {
          const delta = events[p+1], tag = tags[i], before = byTag.get(tag) || 0;
          sameTag += delta * (2 * before + delta - 1) / 2;
          byTag.set(tag, before + delta);
          counts[i] += delta;
          active += delta;
          cursors[i] += 2;
        }
        const t = events[cursors[i]];
        if (t < next) next = t;
      }
      if (active > peak) { peak = active; peakAt = from + time * 1000; }
      if (active > 1) {
        const span = next - time;
        overlapSeconds += span;
        pairs += span * active * (active - 1) / 2;
        resourcePairs += span * sameTag;
        windowCount++;
        if (detail && windows.length < 100) {
          const jobs = [];
          counts.forEach((count,i) => {
            if (count > 0) jobs.push({id:profiles[i].job.id, name:profiles[i].job.name, count});
          });
          windows.push({start:from + time * 1000, end:from + next * 1000, concurrency:active, jobs, shared:sameTag > 0});
        }
      }
      time = next;
    }
    return {peak, peakAt, pairs, resourcePairs, windowCount, windows, overlapSeconds};
  }

  // A shift is expressible as one cron only if the resulting clock values
  // still form a Cartesian product. Never move a restricted date across midnight.
  function shifted(input, delta) {
    const c = typeof input === 'string' ? C.parse(input) : input;
    const hours = new Set(), minutes = new Set();
    for (const h of c.hour.values) for (const m of c.minute.values) {
      const time = h * 60 + m + delta;
      if ((time < 0 || time >= 1440) && !(c.month.any && c.dom.any && c.dow.any)) return null;
      const clock = (time % 1440 + 1440) % 1440;
      hours.add(Math.floor(clock / 60));
      minutes.add(clock % 60);
    }
    if (hours.size * minutes.size !== c.hour.values.length * c.minute.values.length) return null;
    function serialize(set, original) {
      const vals = [...set].sort((a,b) => a-b);
      if (vals.join() === original.values.join()) return original.raw;
      return vals.join(',');
    }
    const tokens = c.fields.map(f => f.raw);
    tokens[c.hasSeconds ? 1 : 0] = serialize(minutes,c.minute);
    tokens[c.hasSeconds ? 2 : 1] = serialize(hours,c.hour);
    const expr = tokens.join(' ');
    return expr === c.expression || expr.length > 512 ? null : expr;
  }

  function recommend(profiles, original, from) {
    const choices = [], offsets = new Set([1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 75, 90, 120, 180]);
    for (const p of profiles) if (p.job.duration < 1440) offsets.add(p.job.duration);
    const deltas = [...offsets].sort((a,b) => a-b).flatMap(x => [x, -x]);
    // Bound the interactive search, but never subsample the actual audit.
    const changes = profiles.reduce((n,p)=>n+p.events.length/2,0);
    let budget = Math.min(600, Math.floor(24000000 / Math.max(1,changes * profiles.length)));
    for (const [i, p] of profiles.entries()) {
      if (!p.runs || p.runs > 2500 || !budget || p.cron.minute.values.length === 60 && p.cron.hour.values.length === 24) continue;
      let best;
      const tried = new Set();
      for (const delta of deltas) {
        const expression = shifted(p.cron, delta);
        if (!expression || tried.has(expression)) continue;
        tried.add(expression);
        if (budget <= 0) break;
        budget--;
        const changed = profile(p.job, C.parse(expression), from);
        if (changed.runs !== p.runs) continue;
        const copy = profiles.slice();
        copy[i] = changed;
        const result = sweep(copy, from, false);
        if (result.peak > original.peak || result.pairs > original.pairs || result.resourcePairs > original.resourcePairs) continue;
        if (result.peak === original.peak && result.pairs === original.pairs && result.resourcePairs === original.resourcePairs) continue;
        const candidate = {id:p.job.id, name:p.job.name, delta, expression, before:p.job.expression, peak:result.peak, pairs:result.pairs, resourcePairs:result.resourcePairs, overlapSeconds:result.overlapSeconds};
        if (!best || rank(candidate,best) < 0) best = candidate;
        if (best && best.peak === 1) break;
      }
      if (best) choices.push(best);
    }
    return choices.sort(rank);
  }
  function rank(a,b) { return a.peak - b.peak || a.resourcePairs - b.resourcePairs || a.pairs - b.pairs || Math.abs(a.delta) - Math.abs(b.delta); }

  function audit(jobs, start = Date.now(), options = {}) {
    if (!Array.isArray(jobs) || new Set(jobs.map(j => j.id)).size !== jobs.length) throw new Error('Expected unique job IDs.');
    const from = Math.ceil(+start / 1000) * 1000;
    if (!Number.isFinite(from)) throw new Error('Invalid start time.');
    const slots = new Map(), cache = new Map();
    const profiles = jobs.filter(j => j.enabled).map(job => {
      const cron = validate(job);
      const key = JSON.stringify([cron.expression,job.zone,job.duration]);
      let entry = cache.get(key);
      if (!entry) {
        const bins = new Map();
        entry = {bins, data:profile(job,cron,from,bins)};
        cache.set(key,entry);
      }
      for (const [time,count] of entry.bins) slots.set(time,(slots.get(time) || 0) + count);
      return {...entry.data,job};
    });
    const result = sweep(profiles, from, true);
    const busiest = [...slots].sort((a,b) => b[1] - a[1] || a[0] - b[0]).slice(0,5).map(([time,runs]) => ({time,runs}));
    const runs = profiles.reduce((n,p) => n+p.runs,0);
    const carried = profiles.reduce((n,p) => n+p.carried,0);
    const recommendations = result.peak > 1 && options.recommend !== false ? recommend(profiles, result, from) : [];
    return {...result, from, to:from + WEEK * 1000, busiest, runs, carried, recommendations};
  }

  root.ConflictAuditor = Object.freeze({audit, validate, shifted, presets});
})(globalThis);
