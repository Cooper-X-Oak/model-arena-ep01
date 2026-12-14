(function (root) {
  'use strict';
  const C = root.CronEngine, A = root.ConflictAuditor;
  const shortDay = day => C.days[day].slice(0,3);
  const pad = v => String(v).padStart(2,'0');
  const phraseHint = 'Try “every 15 minutes on weekdays” or “last Friday of every month at 23:30”.';

  // Small deterministic grammar. Reject unconsumed words rather than guess.
  function compose(source) {
    let input = source.toLowerCase().replace(/\s+/g,' ').trim().replace(/\.$/,'');
    let dom = '*', dow = '*', minute = '0', hour = '0', second;
    const time = input.match(/ at (\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*(am|pm)?$/);
    if (time) {
      let h = +time[1];
      if (time[4]) {
        if (h < 1 || h > 12) throw new Error('Use hours 1–12 with AM or PM.');
        h = h % 12 + (time[4] === 'pm' ? 12 : 0);
      }
      hour = String(h);
      minute = String(+(time[2] || 0));
      if (time[3]) second = String(+time[3]);
      input = input.slice(0, time.index);
    }
    function weekday(word) {
      const n = C.days.findIndex(day => [day.toLowerCase(), shortDay(C.days.indexOf(day)).toLowerCase()].includes(word.replace(/s$/, '')));
      if (n < 0) throw new Error('Unknown weekday. Use a name such as Friday.');
      return n;
    }
    const monthly = input.match(/^(?:on )?(?:the )?(first|second|third|fourth|fifth|last) (\w+)(?: of (?:each|every|the) month| monthly)?$/);
    const number = input.match(/^(?:on )?(?:the )?(\d{1,2})(?:st|nd|rd|th)? of (?:each|every|the) month$/);
    if (monthly) {
      if (monthly[2] === 'day' && monthly[1] === 'last') dom = 'L';
      else if (monthly[2] === 'weekday' && monthly[1] === 'last') dom = 'LW';
      else {
        const n = ['first','second','third','fourth','fifth'].indexOf(monthly[1])+1;
        if (monthly[2] === 'day') dom = String(n);
        else dow = shortDay(weekday(monthly[2])).toUpperCase() + (n ? '#' + n : 'L');
      }
    } else if (number) dom = number[1];
    else {
      const constraint = input.match(/(?:^| on | every )(?:(?:every|on) )?(weekdays?|weekends?|(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*)$/);
      if (constraint) {
        const word = constraint[1];
        dow = word.startsWith('weekday') ? 'MON-FRI' : word.startsWith('weekend') ? 'SAT,SUN' : shortDay(weekday(word)).toUpperCase();
        input = input.slice(0,constraint.index).trim();
      }
      if (input === 'hourly') input = 'every hour';
      const period = input.match(/^every (?:(\d+) )?(seconds?|minutes?|hours?)(?: (?:between|from) (\d{1,2})(?::00)? (?:and|to) (\d{1,2})(?::00)?)?$/);
      if (period && !time) {
        const interval = period[1] === undefined || +period[1] === 1 ? '*' : '*/' + period[1];
        hour = period[3] ? period[3] + '-' + period[4] : '*';
        if (period[2].startsWith('second')) { second = interval; minute = '*'; }
        else if (period[2].startsWith('minute')) minute = interval;
        else hour = period[3] ? hour + (interval === '*' ? '' : interval.slice(1)) : interval;
      } else if (input === 'monthly' || input === 'every month') dom = '1';
      else if (input === 'weekly' || input === 'every week') dow = 'MON';
      else if (input !== 'daily' && input !== 'every day' && (input || dow === '*')) throw new Error(phraseHint);
    }
    return C.parse([second, minute, hour, dom, '*', dow].filter(v => v !== undefined).join(' ')).expression;
  }

  function portable(c, github) {
    if (c.second.values.length !== 1 || c.second.values[0] !== 0) throw new Error('This target schedules whole minutes only. Use systemd for seconds.');
    if (c.dom.special.length || c.dow.special.length) throw new Error('This target cannot represent L, W or # directly. Use a calendar guard in your job, or try systemd.');
    if (github) {
      const times = c.hour.values.flatMap(h => c.minute.values.map(m => h * 60 + m));
      if (times.some((t,i) => (times[i+1] ?? times[0] + 1440) - t < 5)) throw new Error('GitHub Actions requires at least five minutes between scheduled runs.');
    }
    return [c.minute, c.hour, c.dom, c.month, c.dow].map(f => {
      // Expand nonportable range names, Sunday 7, and ambiguous step forms.
      if (f.any) return '*';
      if (f === c.dow && /7|[A-Z]/.test(f.raw) || f === c.month && /[A-Z]/.test(f.raw)
          || /(^|,)\d+\//.test(f.raw) || (f === c.dom || f === c.dow) && f.raw.includes('*')) return f.values.join(',');
      return f.raw;
    }).join(' ');
  }

  function calendars(c, zone) {
    const unit = field => field.any ? '*' : field.values.map(pad).join(',');
    const date = '*-' + unit(c.month);
    const clock = ' ' + [c.hour,c.minute,c.second].map(unit).join(':') + ' ' + zone;
    const lines = [];
    if (c.dom.any && c.dow.any) lines.push(date + '-*');
    if (!c.dom.any && c.dom.values.length) lines.push(date + '-' + unit(c.dom));
    if (!c.dow.any && c.dow.values.length) lines.push(c.dow.values.map(shortDay).join(',') + ' ' + date + '-*');
    for (const t of c.dom.special) {
      if (t.type !== 'L') throw new Error('Nearest-weekday rules need an explicit calendar guard. Export JSON to keep the full rule.');
      lines.push(date + '~01');
    }
    for (const t of c.dow.special) {
      const range = t.type === 'L' ? '~07/1' : '-' + pad(t.n * 7 - 6) + '..' + pad(Math.min(t.n * 7,31));
      lines.push(shortDay(t.day) + ' ' + date + range);
    }
    return [...new Set(lines)].map(s => 'OnCalendar=' + s + clock).join('\n');
  }
  function generate(target, expression, zone, command = '/usr/local/bin/run-job') {
    const c = C.parse(expression);
    C.zoneName(zone);
    if (typeof command !== 'string' || !command.trim() || /[\u0000-\u001f]/.test(command)) throw new Error('Enter a single command on one line.');
    if (target === 'linux') {
      if (command.includes('%')) throw new Error('Cron treats % specially. Put the command in a script and enter its path.');
      return 'CRON_TZ=' + zone + '\n' + portable(c,false) + ' ' + command;
    }
    if (target === 'github') {
      return "on:\n  schedule:\n    - cron: '" + portable(c,true) + "'\n      timezone: '" + zone + "'";
    }
    if (target === 'systemd') {
      if (!command.startsWith('/') || /[%\\]$/.test(command)) throw new Error('Use an absolute executable path, e.g. /usr/local/bin/run-job.');
      return '# scheduled-job.timer\n[Unit]\nDescription=Scheduled job timer\n\n[Timer]\n' + calendars(c,zone) +
        '\nAccuracySec=1s\nUnit=scheduled-job.service\n\n[Install]\nWantedBy=timers.target\n\n' +
        '# scheduled-job.service\n[Unit]\nDescription=Scheduled job\n\n[Service]\nType=oneshot\nExecStart=' + command;
    }
    throw new Error('Unknown export target.');
  }

  function validateState(state) {
    if (!state || state.version !== 1 || !Array.isArray(state.jobs) || state.jobs.length > 64 || !Array.isArray(state.zones)
        || state.zones.length > 16 || !['light','dark'].includes(state.theme)) throw new Error('Unsupported workbench data.');
    C.parse(state.expression);
    C.zoneName(state.zone);
    if (new Set(state.zones.map(C.zoneName)).size !== state.zones.length) throw new Error('Duplicate time zones.');
    const ids = new Set();
    const jobs = state.jobs.map(job => {
      A.validate(job);
      if (ids.has(job.id)) throw new Error('Duplicate job ID.');
      ids.add(job.id);
      const {id,name,expression,zone,duration,resource,enabled} = job;
      return {id,name,expression,zone,duration,resource,enabled};
    });
    return {version:1,expression:state.expression,zone:state.zone,zones:state.zones.slice(),theme:state.theme,jobs};
  }
  function json(state) { return JSON.stringify(validateState(state),null,2); }
  function encode(state) {
    const bytes = new TextEncoder().encode(JSON.stringify(validateState(state)));
    let data = '';
    for (const byte of bytes) data += String.fromCharCode(byte);
    return '#workbench=' + btoa(data).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decode(hash) {
    if (hash.length > 150000 || !/^#workbench=[\w-]+$/.test(hash)) throw new Error('Invalid share link.');
    const data = atob(hash.slice(11).replace(/-/g,'+').replace(/_/g,'/'));
    return validateState(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(data,c => c.charCodeAt(0)))));
  }
  root.Exporters = Object.freeze({compose, generate, validateState, json, encode, decode});
})(globalThis);
