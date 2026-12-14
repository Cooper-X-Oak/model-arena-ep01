/* Calendar arithmetic uses UTC as a coordinate system for civil time.
   The actual mapping to instants always comes from the runtime's IANA data. */
(function (root) {
  'use strict';
  const DAY = 86400000, HOUR = 3600000;
  const months = 'January February March April May June July August September October November December'.split(' ');
  const days = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
  const pad = n => String(n).padStart(2, '0');
  const definitions = [
    ['Second',0,59], ['Minute',0,59], ['Hour',0,23], ['Day of month',1,31],
    ['Month',1,12,months], ['Weekday',0,7,days]
  ];

  class CronError extends Error {
    constructor(message, position, hint, field) {
      super(message);
      Object.assign(this,{name:'CronError',position,hint,field});
    }
  }
  function parseField(token, index) {
    const [label,min,max,names] = definitions[index];
    const raw = token[0].toUpperCase(), set = new Set(), special = [];
    const hint = 'Use ' + min + '–' + max + (names ? (index===4 ? ' or JAN–DEC' : ' or SUN–SAT') : '') +
      (index===3 ? ', L or 15W' : index===5 ? ', 5L or FRI#2' : '') + '.';
    function fail(pos,message,help=hint) {
      throw new CronError(label + ': ' + message,token.index+pos,help,index);
    }
    function value(str,pos) {
      if (!str) fail(pos,'missing value.');
      if (names && /^[A-Z]{3}$/.test(str)) {
        const n = names.findIndex(s=>s.slice(0,3).toUpperCase()===str);
        if (n>=0) return n+min;
      }
      const bad = str.search(/\D/);
      if (bad>=0) fail(pos+bad,'unexpected “'+ str[bad] +'”.');
      if (+str<min || +str>max) fail(pos,str+' is out of range.');
      return +str;
    }
    let start=0;
    for (const part of raw.split(',')) {
      const pos=start;
      start += part.length+1;
      if (!part) fail(pos,'empty list item.','Add a value or remove the extra comma.');
      if (index===3 && part==='L') { special.push({type:'last'}); continue; }
      if (index===3 && part.endsWith('W')) {
        special.push({type:'near',day:value(part.slice(0,-1),pos)});
        continue;
      }
      if (index===5 && (part.endsWith('L') || part.includes('#'))) {
        const cut=part.includes('#') ? part.indexOf('#') : part.length-1;
        const day=value(part.slice(0,cut),pos)%7;
        if (part[cut]==='L') special.push({type:'lastDow',day});
        else {
          const nth=part.slice(cut+1);
          if (!/^[1-5]$/.test(nth)) fail(pos+cut+1,'invalid occurrence.','Use 1–5 after #, e.g. FRI#2.');
          special.push({type:'nth',day,nth:+nth});
        }
        continue;
      }
      const [range,stepText,...more]=part.split('/');
      if (more.length) fail(pos+part.indexOf('/',part.indexOf('/')+1),'extra slash.');
      const step=stepText===undefined ? 1 : Number(stepText);
      if (stepText!==undefined && (!/^\d+$/.test(stepText) || !Number.isSafeInteger(step) || step<1))
        fail(pos+range.length+1,'invalid step.','Use a positive whole number, e.g. */5.');
      let lo=min, hi=max;
      if (range!=='*') {
        const dash=range.indexOf('-');
        lo=value(dash<0 ? range : range.slice(0,dash),pos);
        if (dash>=0) hi=value(range.slice(dash+1),pos+dash+1);
        else if (stepText===undefined) hi=lo;
        if (index===5 && lo>0 && dash>=0 && range.slice(dash+1)==='SUN') hi=7;
        if (hi<lo) fail(pos+dash+1,'descending range.','Use an ascending range or split it with a comma.');
      }
      for (let n=lo;n<=hi;n+=step) set.add(index===5 ? n%7 : n);
    }
    const values=[...set].sort((a,b)=>a-b);
    return {raw,values,set,special,wild:raw==='*',full:set.size===(index===5 ? 7 : max-min+1)};
  }

  function parse(source) {
    if (typeof source!=='string') throw new TypeError('Expected a cron string.');
    const tokens=[...source.matchAll(/\S+/g)];
    if (![5,6].includes(tokens.length))
      throw new CronError('Expected 5 or 6 fields, found '+tokens.length+'.',tokens[6]?.index ?? source.length,
        'Use minute hour day month weekday, with optional seconds first.');
    const seconds=tokens.length===6;
    if (!seconds) tokens.unshift(Object.assign(['0'],{index:0}));
    const fields=tokens.map(parseField);
    const [sec,min,hour,dom,mon,dow]=fields;
    if (dow.wild && !dom.wild && !dom.special.some(s=>s.type==='last')) {
      const lowest=Math.min(...dom.values,...dom.special.map(s=>s.day));
      if (mon.values.every(m=>lowest>new Date(Date.UTC(2000,m,0)).getUTCDate()))
        throw new CronError('No such day in the selected months.',tokens[3].index,'Check the length of the month.',3);
    }
    return {source,seconds,fields,sec,min,hour,dom,mon,dow};
  }
  const parsed = c => typeof c==='string' ? parse(c) : c;
  function matchesDate(c,date) {
    const month=date.getUTCMonth()+1;
    if (!c.mon.set.has(month)) return false;
    const n=date.getUTCDate(), w=date.getUTCDay();
    const last=new Date(Date.UTC(date.getUTCFullYear(),month,0)).getUTCDate();
    const dm=c.dom.set.has(n) || c.dom.special.some(s=>{
      if (s.type==='last') return n===last;
      if (s.day>last) return false;
      const weekday=(w+s.day-n+35)%7;
      const offset=weekday===6 ? (s.day===1 ? 2 : -1) : weekday===0 ? (s.day===last ? -2 : 1) : 0;
      return n===s.day+offset;
    });
    const dw=c.dow.set.has(w) || c.dow.special.some(s=>s.day===w &&
      (s.type==='nth' ? Math.ceil(n/7)===s.nth : n+7>last));
    return c.dom.wild ? dw : c.dow.wild ? dm : dm || dw;
  }
  const formatters=new Map(), offsets=new Map();
  function formatter(zone) {
    if (!zone || typeof zone!=='string' || /^[+-]/.test(zone)) throw new RangeError('Enter an IANA timezone.');
    if (!formatters.has(zone)) {
      if (formatters.size>128) formatters.clear();
      formatters.set(zone,new Intl.DateTimeFormat('en-CA',{timeZone:zone,hourCycle:'h23',
        year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}));
    }
    return formatters.get(zone);
  }
  function offsetAt(ms,zone) {
    if(zone==='UTC') return 0;
    const t=Math.floor(ms/1000)*1000,key=zone+':'+t;
    if (offsets.has(key)) return offsets.get(key);
    const p={};
    for (const {type,value} of formatter(zone).formatToParts(t)) if(type!=='literal') p[type]=+value;
    const offset=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-t;
    if (offsets.size>50000) offsets.clear();
    offsets.set(key,offset);
    return offset;
  }
  function civil(ms,zone) {return new Date(+ms+offsetAt(+ms,zone));}

  // Split the real time axis at every offset change. Each resulting segment
  // has a one-to-one local clock, even for half-hour folds and skipped dates.
  function* segments(start,end,zone) {
    let a=start,off=offsetAt(a,zone);
    while (a<end) {
      const b=Math.min(end,(Math.floor(a/(6*HOUR))+1)*6*HOUR);
      const after=offsetAt(b,zone);
      if (after!==off) {
        let l=a,r=b;
        while (r-l>1000) {
          const mid=Math.floor((l+r)/2000)*1000;
          if (offsetAt(mid,zone)===off) l=mid;
          else r=mid;
        }
        yield [a,r,off];
        a=r; off=offsetAt(a,zone);
      } else {
        yield [a,b,off];
        a=b;
      }
    }
  }
  // Inclusive start, exclusive end. Values are Unix milliseconds.
  function* occurrences(expr,zone,start,end) {
    const c=parsed(expr);
    formatter(zone);
    start=Math.ceil(+start/1000)*1000;
    end=Math.ceil(+end/1000)*1000;
    if (!Number.isFinite(start+end)) throw new RangeError('Invalid date.');
    for (let day=Math.floor(start/DAY)*DAY;day<end;day+=DAY) {
      // A timezone can put this UTC date on either neighboring calendar day.
      if (![day,day-DAY,day+DAY].some(d=>matchesDate(c,new Date(d)))) continue;
      for (const [a,b,off] of segments(Math.max(day,start),Math.min(day+DAY,end),zone)) {
        for(let local=Math.floor((a+off)/DAY)*DAY;local<b+off;local+=DAY) {
          if (!matchesDate(c,new Date(local))) continue;
          for(const h of c.hour.values) {
            const hour=local+h*HOUR-off;
            if(hour>=b || hour+HOUR<=a) continue;
            for(const m of c.min.values) {
              const minute=hour+m*60000;
              if (minute>=b || minute+60000<=a) continue;
              for(const s of c.sec.values) {
                const t=minute+s*1000;
                if (t>=a && t<b) yield t;
              }
            }
          }
        }
      }
    }
  }
  function next(expr,zone,after=Date.now(),count=5) {
    if(!Number.isSafeInteger(count) || count<0) throw new RangeError('Invalid run count.');
    if(!count) return [];
    const list=[],c=parsed(expr);
    let start=+after+1;
    while(list.length<count) {
      // A fifth weekday in February can be decades apart. One full
      // Gregorian cycle covers all possible month/weekday combinations.
      const end=start+146097*DAY;
      const before=list.length;
      for(const t of occurrences(c,zone,start,end)) {
        list.push(t);
        if(list.length===count) return list;
      }
      if(before===list.length) throw new RangeError('No matching date in a Gregorian calendar cycle.');
      start=end;
    }
    return list;
  }
  const join = items => items.length<=1 ? items.join('') : items.slice(0,-1).join(', ')+' and '+items.at(-1);
  function explain(expr) {
    const c=parsed(expr),{sec,min,hour,dom,mon,dow}=c;
    const step=f=>/^\*\/\d+$/.test(f.raw) && f.values.length>1 ? Number(f.raw.slice(2)) : 0;
    const describe=(f,unit)=>f.full ? 'every '+unit : step(f) ? 'every '+step(f)+' '+unit+'s' :
      unit+(f.values.length===1?' ':'s ')+join(f.values.map(pad));
    let text;
    if(sec.full && min.full && hour.full) text='Every second';
    else if(step(sec) && min.full && hour.full) text='Every '+step(sec)+' seconds';
    else if(sec.values.length===1 && min.values.length===1 && !hour.full && !step(hour))
      text='At '+join(hour.values.map(h=>pad(h)+':'+pad(min.values[0])+(c.seconds?':'+pad(sec.values[0]):'')));
    else {
      if (min.values.length===1 && hour.full) text='Every hour at minute '+pad(min.values[0]);
      else if (min.values.length===1 && step(hour)) text='Every '+step(hour)+' hours'+
        (min.values[0]?' at minute '+pad(min.values[0]):'');
      else text=describe(min,'minute')+(hour.full ? '' : ', '+describe(hour,'hour'));
      if (c.seconds && sec.raw!=='0') text+=', '+describe(sec,'second');
    }
    if(step(sec) && 60%step(sec)) text+=' (restarting each minute)';
    if(step(min) && 60%step(min)) text+=' (restarting each hour)';
    if(step(hour) && 24%step(hour)) text+=' (restarting each day)';
    const a=dom.wild?'':join([...(dom.values.length?['day '+join(dom.values)]:[]),
      ...dom.special.map(s=>s.type==='last'?'the last day of the month':'the weekday nearest day '+s.day)]);
    const b=dow.wild?'':dow.values.join()==='1,2,3,4,5' && !dow.special.length?'weekdays':
      join([...dow.values.map(d=>days[d]+'s'),...dow.special.map(s=>'the '+
        (s.nth?['','first','second','third','fourth','fifth'][s.nth]:'last')+' '+days[s.day]+' of the month')]);
    if(a||b) text+=' on '+[a,b].filter(Boolean).join(' or ');
    else if(hour.values.length===1 && min.values.length===1) text+=' every day';
    if(!mon.full) text+=' in '+join(mon.values.map(n=>months[n-1]));
    return text[0].toUpperCase()+text.slice(1)+'.';
  }
  root.Cron={parse,explain,occurrences,next,offsetAt,civil,formatter,segments,CronError,DAY,HOUR,pad};
})(globalThis);
