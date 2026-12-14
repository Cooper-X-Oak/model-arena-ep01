/* Instrument graphics. Every highlighted dial segment is backed by a run. */
(function (root) {
  'use strict';
  const paths = {
    sliders:'M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6m6 4v6',
    layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
    code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
    keyboard:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M8 15.5h8',
    moon:'M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',
    share:'M9 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8.6 10.5l6.8-4m-6.8 7 6.8 4',
    wand:'M3 18 15 6l3 3L6 21zM12 9l3 3M7 2v6M4 5h6M18 14v6m-3-3h6M20 2v3m-1.5-1.5h3',
    down:'m6 9 6 6 6-6', left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6', arrow:'M4 12h16m-6-6 6 6-6 6',
    copy:'M10 9h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM4 15H3V5a2 2 0 0 1 2-2h9v2',
    plus:'M5 12h14M12 5v14', x:'M6 6l12 12M6 18 18 6',
    check:'m5 12 5 5L20 7', valid:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-14 0 3 3 5-6',
    globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20Z',
    calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 10h18',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
    book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14',
    lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 10V7a5 5 0 0 1 10 0v3m-5 5v2',
    edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
    trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
    warning:'M12 3 1.5 21h21L12 3zM12 9v5m0 3v.1',
    refresh:'M20 10a8 8 0 1 0-1 7m1-13v6h-6',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
    terminal:'M4 6l6 6-6 6m9 0h7'
  };
  function icon(name) {
    return '<svg class="icon i-' + name + '" aria-hidden="true" viewBox="0 0 24 24"><path d="' + paths[name] + '"/></svg>';
  }
  const skyline = {
    'America/New_York':'M2 35h42M4 35V20h6v15m-3-11v2m0 4v1m6 4V15h2V9h2V6h3v3h2v6h2v20M18.5 2v4M16 18v13m5-13v13m7 4V22l4-6 4 6v13m-4-19v-4m-1 13v2m2 3v1m5 4V25h4v10',
    'Asia/Shanghai':'M2 35h42M4 35V23h5v12m6-9-3 9m8-9 3 9m-7-15 .6-8m2 0 .5 8M17.5 2v5m2.5 3a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 23a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0Zm6 12L29 9l6-3 1 29m-7-22 6-3m-6 8 6-3m4 20V18l4 2v15',
    'Europe/London':'M2 35h42M5 35V14h9v21M5 14l2-5h5l2 5M8 9 9.5 3 11 9M12 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM5 24h9m-6 3v5m3-5v5m3-10h5l2-4 2 4h5l2-4 2 4h4v13m0-13v-4l3-5 3 5v17M18 35v-7a1.5 1.5 0 0 1 3 0v7m3 0v-7a1.5 1.5 0 0 1 3 0v7m3 0v-7a1.5 1.5 0 0 1 3 0v7m6-13v9'
  };
  function city(zone) {
    const fallback = 'M37 20a15 15 0 1 1-30 0 15 15 0 1 1 30 0ZM22 5c-10 6-10 24 0 30 10-6 10-24 0-30ZM7 20h30M10 11q12 6 24 0M10 29q12-6 24 0M22 5v30';
    return '<svg aria-hidden="true" class="city" viewBox="0 0 46 40"><path d="' + (skyline[zone] || fallback) + '"/></svg>';
  }
  function dial({times, quarters:slices}, zone, selected) {
    const C = root.CronEngine;
    const phase = t => ((t + C.offsetAt(t,zone)) % C.DAY + C.DAY) % C.DAY / C.DAY;
    let svg = '<svg class="dial" viewBox="0 0 240 240" role="img" aria-label="24-hour dial, ' + times.length + ' runs on selected date">';
    for (let i = 0; i < 96; i++) {
      const angle = i * 3.75;
      svg += '<g transform="rotate(' + angle + ' 120 120)"><path d="M120 ' + (i%4 ? 9 : 5) + 'V14" class="' + (i%4 ? 'minor' : 'major') + '"/>' +
        '<path d="M120 19 A101 101 0 0 1 125.67 19.16 L124.77 35.14 A85 85 0 0 0 120 35Z" class="' + (slices[i] ? 'occupied' : 'idle') + '"/></g>';
      if (i % 12 === 0) {
        const a = angle * Math.PI / 180;
        svg += '<text x="' + (120 + Math.sin(a)*70) + '" y="' + (124 + -Math.cos(a)*70) + '">' + String(i/4).padStart(2,'0') + '</text>';
      }
    }
    if (selected != null) svg += '<g transform="rotate(' + (phase(selected)*360) + ' 120 120)"><path class="hand" d="M120 2V38"/><circle class="pin" cx="120" cy="27" r="5"/></g>';
    svg += '<text class="total' + (times.length > 999 ? ' large-total' : '') + '" x="120" y="125">' + times.length.toLocaleString('en-US') + '</text><text class="unit" x="120" y="142">' + (times.length === 1 ? 'RUN' : 'RUNS') + '</text></svg>';
    return svg;
  }
  root.Graphics = Object.freeze({icon, city, dial});
})(globalThis);
