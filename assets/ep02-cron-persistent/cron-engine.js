/* Local calendar arithmetic is performed on a UTC-shaped coordinate.
   Only Intl maps real instants to local dates. The inverse uses disjoint
   intervals of constant offset, preserving gaps and both sides of folds. */
(function (root) {
  'use strict';
  const DAY = 86400000, HOUR = 3600000;
  const months = 'January February March April May June July August September October November December'.split(' ');
  const days = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
  const specs = [
    ['second', 0, 59], ['minute', 0, 59], ['hour', 0, 23], ['day of month', 1, 31],
    ['month', 1, 12, months], ['day of week', 0, 7, days]
  ];
  const pad = n => String(n).padStart(2, '0');
  class CronError extends SyntaxError {
    constructor(message, position, field, hint, length = 1) {
      super(message);
      Object.assign(this, {name: 'CronError', position, column: position + 1, field, hint, length});
    }
  }

  function parseField(raw, index, offset) {
    const [name, lo, hi, names] = specs[index];
    const values = new Set(), special = [];
    const hint = 'Use ' + lo + '–' + hi + (names ? ' or ' + names.map(n => n.slice(0, 3).toUpperCase()).join(', ') : '') +
      (index === 3 ? ', L or 15W' : index === 5 ? ', 5L or FRI#2' : '') + '.';
    function fail(msg, pos, help = hint, length) {
      throw new CronError(msg, offset + pos, name, help, length);
    }
    const normalize = v => index === 5 && v === 7 ? 0 : v;
    function value(s, at) {
      if (!s) fail('Missing ' + name + ' value', at);
      if (names) {
        const i = names.findIndex(n => n.slice(0, 3).toUpperCase() === s);
        if (i >= 0) return i + lo;
      }
      const bad = s.search(/[^0-9]/);
      if (bad >= 0) fail('Invalid ' + name + ' value “' + s + '”', at + bad, hint, bad ? 1 : s.length);
      const n = Number(s);
      if (n < lo || n > hi) fail('Out of range for ' + name + ' (“' + s + '”)', at, hint, s.length);
      return n;
    }
    let pos = 0;
    for (const token of raw.split(',')) {
      const start = pos;
      pos += token.length + 1;
      if (!token) fail('Empty list item', start, 'Add a value or remove the extra comma.');
      if (index === 3 && (token === 'L' || token === 'LW')) {
        special.push({type: token});
        continue;
      }
      if (index === 3 && token.endsWith('W')) {
        special.push({type: 'W', day: value(token.slice(0, -1), start)});
        continue;
      }
      if (index === 5 && token.endsWith('L')) {
        special.push({type: 'L', day: normalize(value(token.slice(0, -1), start))});
        continue;
      }
      if (index === 5 && token.includes('#')) {
        const i = token.indexOf('#'), day = normalize(value(token.slice(0, i), start));
        const n = token.slice(i + 1);
        if (!/^[1-5]$/.test(n)) fail('Invalid weekday occurrence', start + i + 1, 'Use #1 through #5, e.g. FRI#2.');
        special.push({type: '#', day, n: +n});
        continue;
      }
      const parts = token.split('/'), base = parts[0];
      if (parts.length > 2) fail('Extra slash', start + token.lastIndexOf('/'), 'Use one step per range, e.g. 5-45/10.');
      let step = 1;
      if (parts.length === 2) {
        const stepPos = start + base.length + 1;
        if (!/^\d+$/.test(parts[1]) || +parts[1] < 1 || +parts[1] > hi - lo + 1) {
          fail('Invalid step for ' + name, stepPos, 'Use a whole step from 1 to ' + (hi - lo + 1) + '.', parts[1].length || 1);
        }
        step = +parts[1];
      }
      let a = lo, b = hi;
      if (base !== '*') {
        const range = base.split('-');
        if (range.length > 2) fail('Extra range separator', start + base.lastIndexOf('-'));
        a = value(range[0], start);
        if (range.length === 2) {
          b = value(range[1], start + range[0].length + 1);
          if (index === 5 && range[1] === 'SUN' && a > 0) b = 7;
          if (b < a) fail('Range ends before it starts', start + range[0].length + 1, 'Use an ascending range or two comma-separated ranges.');
        } else if (parts.length === 1) b = a;
      } else if (index === 5) b = 6; // Sunday occurs once in a wildcard week.
      for (let v = a; v <= b; v += step) values.add(normalize(v));
    }
    return {raw, name, offset, values: [...values].sort((a, b) => a - b), special, any: raw === '*'};
  }

  function parse(expression) {
    if (typeof expression !== 'string') throw new TypeError('Expected a cron expression.');
    if (expression.length > 512) throw new CronError('Expression too long', 512, 'expression', 'Use at most 512 characters.');
    const tokens = [...expression.matchAll(/\S+/g)];
    if (tokens.length !== 5 && tokens.length !== 6) {
      throw new CronError('Expected 5 or 6 fields, found ' + tokens.length, tokens[6]?.index ?? expression.length, 'expression',
        'Use minute hour day month weekday, with optional seconds first.');
    }
    const hasSeconds = tokens.length === 6;
    const fields = tokens.map((m, i) => parseField(m[0].toUpperCase(), i + (hasSeconds ? 0 : 1), m.index));
    const [second, minute, hour, dom, month, dow] = hasSeconds ? fields : [parseField('0', 0, -1), ...fields];
    return {expression: fields.map(f => f.raw).join(' '), hasSeconds, fields, second, minute, hour, dom, month, dow};
  }
  const compiled = x => typeof x === 'string' ? parse(x) : x;
  const list = items => items.length < 3 ? items.join(' and ') : items.slice(0, -1).join(', ') + ' and ' + items.at(-1);
  const ordinal = n => n + ((n >= 11 && n <= 13) ? 'th' : ['th','st','nd','rd'][n % 10] || 'th');
  function describeSet(f, labels) {
    if (f.raw.includes('-') && !/[,/]/.test(f.raw) && f.values.length > 1) {
      const [a,b] = f.raw.split('-');
      const label = s => /^\d+$/.test(s) ? labels[labels === days ? +s % 7 : +s - 1] : labels.find(n => n.slice(0,3).toUpperCase() === s);
      return label(a) + ' through ' + label(b);
    }
    return list(f.values.map(n => labels[labels === days ? n : n - 1]));
  }
  function explain(input) {
    const {second:s, minute:m, hour:h, dom:d, month:mo, dow:w} = compiled(input);
    const single = f => f.values.length === 1;
    const evenly = f => /^\*\/\d+$/.test(f.raw) && +f.raw.slice(2) > 1;
    function compact(field) {
      const v = field.values;
      if (v.length > 4 && v.every((x,i) => !i || x - v[i-1] === v[1]-v[0])) {
        return pad(v[0]) + ' through ' + pad(v.at(-1)) + (v[1]-v[0] > 1 ? ' in steps of ' + (v[1]-v[0]) : '');
      }
      return list(v.map(pad));
    }
    function interval(f, unit) {
      if (f.any || f.raw === '*/1') return 'Every ' + unit;
      if (f.raw.startsWith('*/') && !f.raw.includes(',')) return 'Every ' + f.raw.slice(2) + ' ' + unit + 's';
      return 'At ' + unit + (single(f) ? ' ' : 's ') + compact(f);
    }
    let text;
    if (single(s) && single(m) && evenly(h)) {
      text = 'Every ' + Number(h.raw.slice(2)) + ' hours starting at 00:' + pad(m.values[0]) + (s.values[0] ? ':' + pad(s.values[0]) : '');
    } else if (single(s) && single(m) && !h.any && h.values.length <= 6) {
      text = 'At ' + list(h.values.map(v => pad(v) + ':' + pad(m.values[0]) + (s.values[0] ? ':' + pad(s.values[0]) : '')));
    } else {
      if (!single(s) || s.values[0] !== 0) {
        text = interval(s, 'second') + (m.any ? '' : ' during minute' + (single(m) ? ' ' : 's ') + compact(m) + (h.any ? ' of every hour' : ''));
      } else if (single(m) && !m.values[0] && h.any) text = 'Every hour';
      else text = interval(m, 'minute');
      if (!h.any) {
        const hrs = h.values;
        text += hrs.length > 1 && hrs.at(-1) - hrs[0] + 1 === hrs.length
          ? ' from ' + pad(hrs[0]) + ':00 to ' + pad(hrs.at(-1)) + ':59'
          : ' during ' + list(hrs.map(x => pad(x) + ':00–' + pad(x) + ':59'));
      } else if (single(m) && m.values[0] && !s.values[0] && single(s)) text += ' of every hour';
    }
    const restrictions = [];
    if (!d.any) {
      const items = d.values.map(n => 'the ' + ordinal(n));
      for (const x of d.special) items.push(x.type === 'L' ? 'the last day' : x.type === 'LW' ? 'the last weekday' : 'the weekday nearest the ' + ordinal(x.day));
      restrictions.push(list(items));
    }
    if (!w.any) {
      const items = w.values.length ? [w.values.join() === '1,2,3,4,5' ? 'weekdays' : describeSet(w, days)] : [];
      for (const x of w.special) items.push('the ' + (x.type === 'L' ? 'last' : ['','first','second','third','fourth','fifth'][x.n]) + ' ' + days[x.day]);
      restrictions.push(list(items));
    }
    if (restrictions.length) text += ' on ' + restrictions.join(' or ');
    if (!mo.any) text += ' in ' + describeSet(mo, months);
    else if (!d.any || w.special.length) text += ' of every month';
    else if (!restrictions.length && !h.any) text += ' every day';
    return text + '.';
  }

  function matchesDate(cron, stamp) {
    const dt = new Date(stamp), date = dt.getUTCDate(), dow = dt.getUTCDay();
    if (!cron.month.values.includes(dt.getUTCMonth() + 1)) return false;
    const {dom, dow:w} = cron;
    if (dom.any && w.any) return true;
    if (!dom.any && dom.values.includes(date) || !w.any && w.values.includes(dow)) return true;
    if (!dom.special.length && !w.special.length) return false;
    const last = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate();
    for (const t of dom.special) {
      if (t.type === 'L') { if (date === last) return true; continue; }
      const target = t.type === 'LW' ? last : t.day;
      if (target > last) continue;
      const weekday = (dow + target - date + 35) % 7;
      const delta = weekday === 6 ? (target === 1 ? 2 : -1) : weekday === 0 ? (target === last ? -2 : 1) : 0;
      if (date === target + delta) return true;
    }
    return w.special.some(t => t.day === dow && (t.type === 'L' ? date + 7 > last : Math.ceil(date / 7) === t.n));
  }

  const formatters = new Map(), offsets = new Map();
  function formatter(zone) {
    if (!formatters.has(zone)) {
      if (typeof zone !== 'string' || !/^[A-Za-z][A-Za-z0-9_+./-]{0,90}$/.test(zone)) throw new RangeError('Use an IANA time zone, e.g. Europe/London.');
      const fmt = new Intl.DateTimeFormat('en-GB', {timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23'});
      if (formatters.size > 96) formatters.clear();
      formatters.set(zone, fmt);
    }
    return formatters.get(zone);
  }
  function zoneName(zone) { return formatter(zone).resolvedOptions().timeZone; }
  function offsetAt(stamp, zone) {
    if (zone === 'UTC') return 0;
    stamp = Math.floor(+stamp / 1000) * 1000;
    const key = zone + '/' + stamp;
    if (offsets.has(key)) return offsets.get(key);
    const parts = {};
    for (const {type, value} of formatter(zone).formatToParts(stamp)) if (type !== 'literal') parts[type] = +value;
    const offset = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - stamp;
    if (offsets.size > 24000) offsets.clear();
    offsets.set(key, offset);
    return offset;
  }
  function local(stamp, zone) {
    const offset = offsetAt(stamp, zone), date = new Date(+stamp + offset);
    const iso = date.toISOString(), mins = Math.abs(offset) / 60000;
    return {date:iso.slice(0,10), time:iso.slice(11,19), hour:date.getUTCHours(), weekday:date.getUTCDay(), offset,
      label:'UTC' + (offset < 0 ? '−' : '+') + pad(Math.floor(mins / 60)) + ':' + pad(Math.floor(mins % 60))};
  }
  // All IANA transitions are separated by more than this six-hour probe.
  // Refine each change to one second, independent of its direction or size.
  function* periods(day, zone) {
    let start = day, offset = offsetAt(day, zone);
    for (let end = day + HOUR * 6; end <= day + DAY; end += HOUR * 6) {
      const next = offsetAt(end, zone);
      if (offset === next) continue;
      let a = end - HOUR * 6, b = end;
      while (b - a > 1000) {
        const mid = a + Math.floor((b - a) / 2000) * 1000;
        if (offsetAt(mid, zone) === offset) a = mid;
        else b = mid;
      }
      if (b > start) yield [start, b, offset];
      start = b;
      offset = next;
    }
    if (start < day + DAY) yield [start, day + DAY, offset];
  }
  // UTC days need probing only near matching local dates. This keeps
  // leap-day searches sparse even in zones with complex DST histories.
  function* occurrences(input, zone, start, end) {
    const cron = compiled(input);
    zoneName(zone);
    start = +start; end = +end;
    if (!Number.isFinite(start) || !Number.isFinite(end)) throw new RangeError('Invalid time range');
    const floorDay = t => Math.floor(t / DAY) * DAY;
    let lastProbed = floorDay(start) - DAY;
    for (let civil = lastProbed; civil < end + DAY; civil += DAY) {
      if (!matchesDate(cron, civil)) continue;
      for (let utc = Math.max(lastProbed + DAY, civil - DAY); utc <= civil + DAY && utc < end; utc += DAY) {
        lastProbed = utc;
        for (const [a,b,offset] of periods(utc, zone)) {
          const lower = Math.max(a, start) + offset, upper = Math.min(b, end) + offset;
          for (let day = floorDay(lower); day < upper; day += DAY) {
            if (!matchesDate(cron, day)) continue;
            for (const h of cron.hour.values) {
              const hour = day + h * HOUR;
              if (hour >= upper) break;
              if (hour + HOUR <= lower) continue;
              for (const m of cron.minute.values) {
                const minute = hour + m * 60000;
                if (minute >= upper) break;
                if (minute + 60000 <= lower) continue;
                for (const sec of cron.second.values) {
                  const t = minute + sec * 1000;
                  if (t >= upper) break;
                  if (t >= lower) yield t - offset;
                }
              }
            }
          }
        }
      }
    }
  }
  function next(input, zone = 'UTC', after = Date.now(), count = 5) {
    if (!Number.isInteger(count) || count < 0 || count > 100000) throw new RangeError('Count must be 0–100000.');
    if (!count) return [];
    const result = [];
    // One Gregorian cycle suffices to identify impossible dates. Extend
    // the horizon on demand for long lists of sparse valid dates.
    let start = +after + 1;
    if (!Number.isFinite(start)) throw new RangeError('Invalid reference date.');
    const cron = compiled(input);
    while (start < 253402300800000) {
      const end = Math.min(start + DAY * 146097, 253402300800000);
      const before = result.length;
      for (const t of occurrences(cron, zone, start, end)) {
        result.push(t);
        if (result.length === count) return result;
      }
      if (before === result.length) break;
      start = end;
    }
    return result;
  }
  function density(input, zone, date, zones) {
    const day = Date.parse(date + 'T00:00:00Z');
    const times = [], quarters = new Uint16Array(96);
    const bounds = z => [day - DAY, day, day + DAY].flatMap(d => [...periods(d,z)]);
    for (const [a,b,offset] of bounds(zone)) {
      const start = Math.max(a, day - offset), end = Math.min(b, day + DAY - offset);
      if (start < end) for (const t of occurrences(input, zone, start, end)) {
        times.push(t);
        quarters[Math.floor((t + offset - day) / 900000)]++;
      }
    }
    const rows = zones.map(z => {
      const cells = Array.from({length:24}, () => ({count:0, shifts:new Set(), first:null}));
      const segments = bounds(z);
      let index = 0;
      for (const t of times) {
        while (segments[index][1] <= t) index++;
        const coord = t + segments[index][2];
        const cell = cells[((Math.floor(coord / HOUR) % 24) + 24) % 24];
        cell.count++;
        cell.first ??= t;
        cell.shifts.add(Math.floor(coord / DAY) - day / DAY);
      }
      return {zone:z, cells};
    });
    return {times, rows, quarters};
  }
  root.CronEngine = Object.freeze({CronError, parse, explain, occurrences, next, offsetAt, zoneName, local, density, months, days, DAY});
})(globalThis);
