(function (root) {
  'use strict';
  const {parse,occurrences,DAY,HOUR}=root.Cron;
  const WEEK=7*DAY;
  // Endpoints are half-open. Include runs still in progress at the left edge.
  function schedule(job,start,end) {
    const duration=job.duration*60000, times=[];
    if (!Number.isInteger(job.duration) || job.duration<1 || job.duration>10080)
      throw new RangeError('Duration must be 1–10,080 minutes.');
    for(const t of occurrences(job.cron,job.zone,start-duration+1,end)) times.push(t);
    return {job,duration,times};
  }

  // Two cursors per schedule merge sorted starts and finishes without
  // allocating a pair of event objects for each run of a per-second job.
  function sweep(rows,start,end,details) {
    const streams=rows.map(({job,times,duration})=>({job,times,duration,i:0,k:0,count:0}));
    const windows=[],slots=[];
    let runs=0,peak=0,pairMs=0,overlapMs=0,sharedMs=0,windowCount=0,peakAt=null;
    if(details) {
      for(let t=start;t<end;t+=HOUR) slots.push({time:t,starts:0,peak:0,busy:0});
      for(const {times} of rows) for(const t of times) if(t>=start) {
        slots[Math.floor((t-start)/HOUR)].starts++;runs++;
      }
    }
    let t=start;
    while(t<end) {
      let next=end,count=0;
      for(const s of streams) {
        const {times,duration}=s;
        while(s.i<times.length && times[s.i]<=t) s.i++;
        while(s.k<s.i && times[s.k]+duration<=t) s.k++;
        s.count=s.i-s.k;
        count+=s.count;
        if(s.i<times.length) next=Math.min(next,times[s.i]);
        if(s.k<s.i) next=Math.min(next,times[s.k]+duration);
      }
      if(count>peak){peak=count;peakAt=t;}
      if(count>1) {
        pairMs+=(next-t)*count*(count-1)/2;
        overlapMs+=next-t;
        if(details) {
          windowCount++;
          let shared=false;
          for(let i=0;i<streams.length && !shared;i++) {
            const s=streams[i];
            if(!s.count || !s.job.tag) continue;
            if(s.count>1) shared=true;
            for(let j=0;j<i;j++) if(streams[j].count && streams[j].job.tag===s.job.tag) shared=true;
          }
          if(shared) sharedMs+=next-t;
          if(windows.length<200) {
            const active=streams.filter(s=>s.count).map(s=>({id:s.job.id,count:s.count}));
            windows.push({start:t,end:next,count,shared,active});
          }
        }
      }
      if(details && count) {
        for(let j=Math.floor((t-start)/HOUR);j<slots.length && slots[j].time<next;j++) {
          const slot=slots[j];
          slot.peak=Math.max(slot.peak,count);
          slot.busy+=count*(Math.min(slot.time+HOUR,next)-Math.max(t,slot.time));
        }
      }
      t=next;
    }
    const busiest=slots.slice().sort((a,b)=>b.busy-a.busy || b.starts-a.starts).filter(s=>s.busy).slice(0,3);
    return {start,end,runs,peak,peakAt,pairMs,overlapMs,sharedMs,windows,windowCount,slots,busiest};
  }

  function shifted(job,delta) {
    const c=parse(job.cron), fields=c.fields.map(f=>f.raw);
    // Only express translations which remain a Cartesian product of cron fields.
    const minutes=c.min.values.map(m=>m+delta);
    const carry=Math.floor(minutes[0]/60);
    if(c.hour.full && (!c.dom.wild || !c.dow.wild || !c.mon.full) && minutes.some(m=>m<0 || m>=60))
      return null;
    if(!c.hour.full && minutes.some(m=>Math.floor(m/60)!==carry)) return null;
    if(carry && !c.hour.full) {
      const hours=c.hour.values.map(h=>h+carry);
      if(hours.some(h=>h<0 || h>23)) return null;
      fields[2]=hours.join(',');
    }
    fields[1]=minutes.map(m=>(m+60)%60).sort((a,b)=>a-b).join(',');
    if(fields[1]===c.min.values.join(',') && fields[2]===c.hour.raw) return null;
    return fields.slice(c.seconds?0:1).join(' ');
  }
  function audit(jobs,start=Date.now(),recommend=true) {
    const end=start+WEEK;
    const rows=jobs.filter(j=>j.enabled!==false).map(j=>schedule(j,start,end));
    const result=sweep(rows,start,end,true);
    result.suggestions=[];
    if(!recommend || result.peak<2 || rows.reduce((n,r)=>n+r.times.length,0)>20000) return result;
    for(const row of rows) {
      const {job,times}=row;
      if(!times.length || parse(job.cron).min.full) continue;
      // Moving a job absent at the first peak cannot lower the weekly peak.
      if(!times.some(t=>t<=result.peakAt && t+row.duration>result.peakAt)) continue;
      let best=null;
      const tried=new Set();
      for(let n=1;n<=59;n++) for(const delta of [n,-n]) {
        const cron=shifted(job,delta);
        if(!cron || tried.has(cron)) continue;
        tried.add(cron);
        const alt=schedule({...job,cron},start,end);
        if(alt.times.filter(t=>t>=start).length!==times.filter(t=>t>=start).length) continue;
        const score=sweep(rows.map(r=>r===row?alt:r),start,end,false);
        if(score.peak>=result.peak) continue;
        if(!best || score.peak<best.peak || (score.peak===best.peak && score.pairMs<best.pairMs))
          best={id:job.id,cron,delta,peak:score.peak,pairMs:score.pairMs};
        if(best?.peak===1) break;
      }
      if(best) result.suggestions.push(best);
    }
    result.suggestions.sort((a,b)=>a.peak-b.peak || a.pairMs-b.pairMs || Math.abs(a.delta)-Math.abs(b.delta));
    return result;
  }
  root.FleetAudit={audit,shifted};
})(globalThis);
