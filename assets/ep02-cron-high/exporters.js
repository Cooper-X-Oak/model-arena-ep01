(function(root) {
  'use strict';
  const {parse,formatter,pad}=root.Cron;
  const week=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  function compose(input) {
    let text=input.trim().toLowerCase().replace(/\s+/g,' ');
    let h=0,m=0,dow='*',day='*',timed=false;
    const time=text.match(/ at (\d{1,2}):(\d\d)(?: ?(am|pm))?$/);
    if(time) {
      timed=true;
      h=+time[1];m=+time[2];
      if(m>59 || h>23 || (time[3] && (h>12 || !h))) throw new Error('Enter a valid time, e.g. 23:30.');
      if(time[3]) h=h%12+(time[3]==='pm'?12:0);
      text=text.slice(0,time.index);
    }
    const scope=text.match(/(?:^(?:every )?| on )(weekdays?|weekends?)$/);
    if(scope) {
      dow=scope[1].startsWith('weekday')?'MON-FRI':'SAT,SUN';
      text=text.slice(0,scope.index).replace(/^every$/,'');
    }
    const interval=text.match(/^every (?:([1-9]\d*) )?(second|minute|hour)s?$/);
    const monthly=text.match(/^(?:the )?(first|second|third|fourth|fifth|last) (sunday|monday|tuesday|wednesday|thursday|friday|saturday|day) of (?:every|the|each) month$/);
    const weekly=text.match(/^(?:every |on )?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)s?$/);
    if(interval && !timed) {
      const n=+(interval[1]||1),unit=interval[2];
      const limit=unit==='hour'?24:60;
      if(n>limit || limit%n) throw new Error('Choose an interval that divides '+limit+' evenly.');
      const step=n===1?'*':'*/'+n;
      if(unit==='second') return step+' * * * * '+dow;
      if(unit==='minute') return step+' * * * '+dow;
      return '0 '+step+' * * '+dow;
    }
    if(monthly && dow==='*') {
      const nth=['','first','second','third','fourth','fifth'].indexOf(monthly[1]);
      if(monthly[2]==='day') day=nth<0?'L':nth;
      else dow=monthly[2].slice(0,3).toUpperCase()+(nth<0?'L':'#'+nth);
    } else if(weekly && dow==='*') dow=weekly[1].slice(0,3).toUpperCase();
    else if(!['daily','every day'].includes(text) && !(text==='' && dow!=='*'))
      throw new Error('Try “every 15 minutes on weekdays” or “last Friday of every month at 23:30”.');
    return [m,h,day,'*',dow].join(' ');
  }

  const list=f=>f.full?'*':f.values.map(pad).join(',');
  function calendar(c,zone) {
    const {dom,dow}=c;
    if(dom.special.some(s=>s.type==='near')) throw new Error('W needs a calendar guard. Use JSON to preserve nearest-weekday rules.');
    const dates=[];
    if(dom.wild && dow.wild) dates.push(['','-*']);
    if(!dom.wild) {
      if(dom.values.length) dates.push(['','-'+list(dom)]);
      if(dom.special.length) dates.push(['','~01']);
    }
    if(!dow.wild) {
      if(dow.values.length) dates.push([dow.values.map(n=>week[n]).join(',')+' ','-*']);
      for(const s of dow.special) {
        const first=(s.nth-1)*7+1;
        dates.push([week[s.day]+' ',s.nth?'-'+pad(first)+'..'+pad(Math.min(31,first+6)):'~07/1']);
      }
    }
    return dates.map(([prefix,date])=>'OnCalendar='+prefix+'*-'+list(c.mon)+date+' '+
      [c.hour,c.min,c.sec].map(list).join(':')+' '+zone).join('\n');
  }
  function render(job,type) {
    const {name,zone,cron}=job,c=parse(cron);
    formatter(zone);
    const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'scheduled-job';
    const cmd='/usr/local/bin/'+slug;
    if(type==='systemd') return '# '+slug+'.timer\n[Unit]\nDescription=Run '+slug+' on schedule\n\n[Timer]\n'+
      calendar(c,zone)+'\nAccuracySec=1s\nUnit='+slug+'.service\n\n[Install]\nWantedBy=timers.target\n\n# '+slug+
      '.service\n[Unit]\nDescription='+slug+'\n\n[Service]\nType=oneshot\nExecStart='+cmd;
    if(!['linux','github'].includes(type)) throw new Error('Unknown export target.');
    if(c.sec.values.length!==1 || c.sec.values[0]!==0) throw new Error('This target has minute precision. Use systemd or JSON for seconds.');
    if(c.dom.special.length || c.dow.special.length) throw new Error('This target cannot represent L, W or # directly. Export JSON to keep the rule.');
    if(!c.dom.wild && !c.dow.wild && (c.dom.raw.includes('*') || c.dow.raw.includes('*')))
      throw new Error('Day-field wildcard steps differ across cron implementations. Use explicit day lists.');
    const line=c.fields.slice(1).map((f,i)=>{
      if(f.wild) return '*';
      if(i===4 || /[A-Z]/.test(f.raw) || /(^|,)\d+\//.test(f.raw)) return f.values.join(',');
      return f.raw;
    }).join(' ');
    if(type==='linux') return 'CRON_TZ='+zone+'\n'+line+' '+cmd;
    const minutes=c.hour.values.flatMap(h=>c.min.values.map(m=>h*60+m));
    if(minutes.some((n,i)=>(minutes[i+1]??minutes[0]+1440)-n<5))
      throw new Error('GitHub Actions requires at least five minutes between runs.');
    return 'on:\n  schedule:\n    - cron: \''+line+'\'\n      timezone: "'+zone+'"';
  }

  function validateState(data) {
    function check(ok) { if(!ok) throw new Error('Invalid workbench state. Check the version, jobs and timezones.'); }
    const str=(s,n)=>typeof s==='string' && s.length<=n && s.trim().length && !/[\u0000-\u001f]/.test(s);
    check(data?.version===1 && Array.isArray(data.jobs) && data.jobs.length<=64 && Array.isArray(data.zones) && data.zones.length<=24);
    const ids=new Set();
    for(const j of data.jobs) {
      check(j && str(j.id,64) && !ids.has(j.id) && str(j.name,80) && str(j.cron,256) && str(j.tag,48) &&
        typeof j.enabled==='boolean' && Number.isInteger(j.duration) && j.duration>=1 && j.duration<=10080 && str(j.zone,80));
      ids.add(j.id);parse(j.cron);formatter(j.zone);
    }
    for(const z of data.zones) {check(str(z,80));formatter(z);}
    check(new Set(data.zones).size===data.zones.length && (ids.has(data.selected) || (!ids.size && data.selected===null)));
    return data;
  }
  function toHash(state) {
    const bytes=new TextEncoder().encode(JSON.stringify(validateState(state)));
    let binary='';
    for(const b of bytes) binary+=String.fromCharCode(b);
    return '#fleet='+btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function fromHash(hash) {
    if(!/^#fleet=[\w-]+$/.test(hash) || hash.length>200000) throw new Error('Invalid share link.');
    const data=atob(hash.slice(7).replace(/-/g,'+').replace(/_/g,'/'));
    return validateState(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(data,x=>x.charCodeAt(0)))));
  }
  root.Exports={render,compose,toHash,fromHash,validateState};
})(globalThis);
