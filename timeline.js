// ============================================================
// POST 2: PROJECT TIMELINE (GANTT)
// ------------------------------------------------------------
// HOW TO UPDATE:
//  A) Quick way: turn on "Edit mode" on the page, click a bar, change
//     progress or dates. Saved in this browser only.
//  B) Permanent way (everyone sees it): edit DEFAULT_TASKS below.
//     Each task is { id, name, phase, start, end, pct }.
//     Dates are "YYYY-MM-DD", pct is 0 to 100.
//     Tip: "Copy data" in Edit mode gives you the up-to-date list to paste here.
//  Add a new colour by adding a phase to PHASES.
// ============================================================
(function () {
  var STORE_KEY = 'ppp-gantt-v1';

  var PHASES = [
    { name: 'Research',        color: '#f0605d' },
    { name: 'Decisions',       color: '#e07a95' },
    { name: 'Design & Orders', color: '#7fc4e6' },
    { name: 'Code',            color: '#4a3a44' },
    { name: 'Write-ups',       color: '#f2b84b' }
  ];

  // The planned schedule (from the Google Sheet). Bars are placed by these dates.
  var DEFAULT_TASKS = [
    { id: 't1',  name: 'Relooking at Initial Driving Questions',        phase: 'Research',        start: '2026-11-16', end: '2026-11-18', pct: 0 },
    { id: 't2',  name: 'Initial Math Research: Inverse Kinematics',     phase: 'Research',        start: '2026-11-16', end: '2026-11-24', pct: 0 },
    { id: 't3',  name: 'Initial Research: Strings & Elastics for Hands', phase: 'Research',       start: '2026-11-17', end: '2026-11-25', pct: 0 },
    { id: 't4',  name: 'Initial Research: Motor Choices for all hinges', phase: 'Research',       start: '2026-11-17', end: '2026-11-23', pct: 0 },

    { id: 't5',  name: 'Decision: What motors power the arm',           phase: 'Decisions',       start: '2026-11-24', end: '2026-11-26', pct: 0 },
    { id: 't6',  name: 'Decision: How to pull strings & which elastics', phase: 'Decisions',      start: '2026-11-26', end: '2026-11-28', pct: 0 },

    { id: 't7',  name: 'First CAD Prototype of End Effector',           phase: 'Design & Orders', start: '2026-11-27', end: '2026-12-04', pct: 0 },
    { id: 't8',  name: 'Motors Ordered',                                phase: 'Design & Orders', start: '2026-11-27', end: '2026-11-27', pct: 0 },
    { id: 't9',  name: 'Fasteners, TPU, PLA, PETG Ordered',             phase: 'Design & Orders', start: '2026-11-30', end: '2026-11-30', pct: 0 },
    { id: 't10', name: 'Wires and Chips Ordered',                       phase: 'Design & Orders', start: '2026-12-01', end: '2026-12-01', pct: 0 },

    { id: 't11', name: 'Code for End Effector: Complete',               phase: 'Code',            start: '2026-12-02', end: '2026-12-08', pct: 0 },
    { id: 't12', name: 'Code for End Effector: Tested',                 phase: 'Code',            start: '2026-12-08', end: '2026-12-11', pct: 0 },
    { id: 't13', name: 'Code for Hand: Started',                        phase: 'Code',            start: '2026-12-11', end: '2026-12-18', pct: 0 },

    { id: 't14', name: 'Write-up: Torque and Tension',                  phase: 'Write-ups',       start: '2026-12-07', end: '2026-12-11', pct: 0 },
    { id: 't15', name: 'Write-up: Code and Applications of Code',       phase: 'Write-ups',       start: '2026-12-09', end: '2026-12-15', pct: 0 },
    { id: 't16', name: 'Write-up: Motor Functions and Gearboxes',       phase: 'Write-ups',       start: '2026-12-10', end: '2026-12-16', pct: 0 },
    { id: 't17', name: 'Write-up: Design Philosophy and Process',       phase: 'Write-ups',       start: '2026-12-12', end: '2026-12-18', pct: 0 }
  ];

  // ---------- helpers ----------
  var DAY = 86400000;
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var WD  = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  function pd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function diff(a, b) { return Math.round((b - a) / DAY); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function fmt(d) { return MON[d.getMonth()] + ' ' + d.getDate(); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function phaseColor(name) {
    for (var i = 0; i < PHASES.length; i++) if (PHASES[i].name === name) return PHASES[i].color;
    return '#888888';
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // ---------- storage ----------
  var tasks = clone(DEFAULT_TASKS);
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) tasks = saved;
  } catch (e) {}
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(tasks)); } catch (e) {} }

  // ---------- status ----------
  function status(t, now) {
    if (t.pct >= 100) return { key: 'done', label: 'Done' };
    if (pd(t.end) < now) return { key: 'late', label: 'Overdue' };
    if (t.pct > 0) return { key: 'active', label: 'In progress' };
    if (pd(t.start) <= now) return { key: 'next', label: 'Up now' };
    return { key: '', label: 'Upcoming' };
  }

  // ---------- DOM refs ----------
  var root = document.getElementById('tl');
  var gantt = document.getElementById('gantt');
  var statsEl = document.getElementById('tl-stats');
  var legendEl = document.getElementById('tl-legend');
  var editToggle = document.getElementById('tl-edit');
  var dlg = document.getElementById('tl-dialog');
  var form = document.getElementById('tl-form');
  var fName = document.getElementById('f-name');
  var fPhase = document.getElementById('f-phase');
  var fStart = document.getElementById('f-start');
  var fEnd = document.getElementById('f-end');
  var fPct = document.getElementById('f-pct');
  var fPctOut = document.getElementById('f-pct-out');
  var fErr = document.getElementById('f-err');
  var fDelete = document.getElementById('f-delete');
  var editingId = null;

  // ---------- legend ----------
  function renderLegend() {
    legendEl.innerHTML = '';
    PHASES.forEach(function (p) {
      var s = el('span');
      var i = el('i'); i.style.setProperty('--c', p.color);
      s.appendChild(i); s.appendChild(document.createTextNode(p.name));
      legendEl.appendChild(s);
    });
  }

  // ---------- stats ----------
  function card(k, v, s, pct) {
    var c = el('div', 'stat');
    c.appendChild(el('p', 'k', k));
    c.appendChild(el('p', 'v', v));
    c.appendChild(el('p', 's', s));
    if (pct != null) {
      var m = el('div', 'meter'); var b = el('i'); b.style.width = pct + '%';
      m.appendChild(b); c.appendChild(m);
    }
    return c;
  }
  function renderStats(now) {
    statsEl.innerHTML = '';
    if (!tasks.length) return;
    var total = 0, done = 0, late = 0;
    tasks.forEach(function (t) {
      total += t.pct;
      if (t.pct >= 100) done++;
      else if (pd(t.end) < now) late++;
    });
    var overall = Math.round(total / tasks.length);

    var ends = tasks.map(function (t) { return pd(t.end); });
    var deadline = new Date(Math.max.apply(null, ends));
    var left = diff(now, deadline);
    var leftTxt = left > 0 ? left + (left === 1 ? ' day' : ' days') : (left === 0 ? 'Today' : 'Passed');

    var upcoming = tasks.filter(function (t) { return t.pct < 100; })
      .sort(function (a, b) { return pd(a.start) - pd(b.start) || pd(a.end) - pd(b.end); })[0];

    statsEl.appendChild(card('Overall progress', overall + '%', done + ' of ' + tasks.length + ' tasks complete', overall));
    statsEl.appendChild(card('Time left', leftTxt, 'Until ' + fmt(deadline) + ' (pre-deadline)'));
    statsEl.appendChild(card('Needs attention', String(late), late === 1 ? 'task past its planned end' : 'tasks past their planned end'));
    statsEl.appendChild(card('Next up', upcoming ? upcoming.name : 'All done', upcoming ? fmt(pd(upcoming.start)) + ' to ' + fmt(pd(upcoming.end)) : 'Nothing left on the list'));
    statsEl.lastChild.querySelector('.v').style.fontSize = '1.2rem';
    statsEl.lastChild.querySelector('.v').style.lineHeight = '1.35';
  }

  // ---------- chart ----------
  function render() {
    var now = today();
    renderStats(now);
    gantt.innerHTML = '';

    if (!tasks.length) {
      gantt.style.minWidth = '0';
      gantt.appendChild(el('div', 'g-empty', 'No tasks yet. Turn on Edit mode and press "+ Add task".'));
      return;
    }

    // range: Monday on/before earliest start to Sunday on/after latest end
    var starts = tasks.map(function (t) { return pd(t.start); });
    var ends = tasks.map(function (t) { return pd(t.end); });
    var min = new Date(Math.min.apply(null, starts));
    var max = new Date(Math.max.apply(null, ends));
    var rs = addDays(min, -((min.getDay() + 6) % 7));
    var re = addDays(max, 6 - ((max.getDay() + 6) % 7));
    var days = diff(rs, re) + 1;
    var weeks = days / 7;

    gantt.style.minWidth = '';
    gantt.style.setProperty('--days', days);
    gantt.style.setProperty('--weeks', weeks);

    // header
    var head = el('div', 'g-head');
    head.appendChild(el('div', 'g-corner', 'Task'));
    var right = el('div');
    var wk = el('div', 'g-weeks');
    for (var w = 0; w < weeks; w++) {
      var a = addDays(rs, w * 7), b = addDays(a, 6);
      wk.appendChild(el('div', 'g-wk', fmt(a) + ' \u2013 ' + (a.getMonth() === b.getMonth() ? b.getDate() : fmt(b))));
    }
    var dy = el('div', 'g-days');
    for (var i = 0; i < days; i++) {
      var d = addDays(rs, i);
      var c = el('div', 'g-day' + (d.getDay() === 0 || d.getDay() === 6 ? ' wk' : '') + (diff(now, d) === 0 ? ' today' : ''));
      c.appendChild(el('small', null, WD[d.getDay()]));
      c.appendChild(el('b', null, String(d.getDate())));
      dy.appendChild(c);
    }
    right.appendChild(wk); right.appendChild(dy);
    head.appendChild(right);
    gantt.appendChild(head);

    // body
    var body = el('div', 'g-body');
    var grid = el('div', 'g-grid');
    for (var j = 0; j < days; j++) {
      var dd = addDays(rs, j);
      var cell = el('div', (dd.getDay() === 0 || dd.getDay() === 6 ? 'wk' : '') + (diff(now, dd) === 0 ? ' today' : ''));
      grid.appendChild(cell);
    }
    var offset = diff(rs, now);
    if (offset >= 0 && offset < days) {
      var line = el('div', 'g-todayline');
      line.style.left = ((offset + 0.5) / days * 100) + '%';
      grid.appendChild(line);
    }
    body.appendChild(grid);

    // group by phase (in PHASES order, then any unknown phase names)
    var order = PHASES.map(function (p) { return p.name; });
    tasks.forEach(function (t) { if (order.indexOf(t.phase) === -1) order.push(t.phase); });

    order.forEach(function (ph) {
      var list = tasks.filter(function (t) { return t.phase === ph; });
      if (!list.length) return;
      list.sort(function (a, b) { return pd(a.start) - pd(b.start) || pd(a.end) - pd(b.end); });
      var col = phaseColor(ph);

      var prow = el('div', 'g-row phase');
      prow.style.setProperty('--c', col);
      prow.style.setProperty('--tint-solid', 'color-mix(in srgb, ' + col + ' 14%, #ffffff)');
      var pl = el('div', 'g-label');
      pl.appendChild(el('i'));
      pl.appendChild(document.createTextNode(ph));
      prow.appendChild(pl);
      prow.appendChild(el('div', 'g-track'));
      body.appendChild(prow);

      list.forEach(function (t) {
        var st = status(t, now);
        var row = el('div', 'g-row');
        row.setAttribute('role', 'row');

        var lab = el('div', 'g-label');
        lab.appendChild(el('span', 'nm', t.name));
        var sub = el('span', 'sub');
        sub.appendChild(el('span', 'chip ' + st.key, st.label));
        var one = t.start === t.end;
        sub.appendChild(el('span', null, (one ? fmt(pd(t.start)) : fmt(pd(t.start)) + ' \u2013 ' + fmt(pd(t.end))) + ' \u00b7 ' + t.pct + '%'));
        lab.appendChild(sub);
        row.appendChild(lab);

        var track = el('div', 'g-track');
        var s = diff(rs, pd(t.start));
        var len = diff(pd(t.start), pd(t.end)) + 1;
        var bar = el('button', 'g-bar' + (t.pct >= 100 ? ' done' : ''));
        bar.type = 'button';
        bar.style.setProperty('--c', col);
        bar.style.left = 'calc(' + (s / days * 100) + '% + 2px)';
        bar.style.width = 'calc(' + (len / days * 100) + '% - 4px)';
        bar.title = t.name + '\n' + fmt(pd(t.start)) + ' to ' + fmt(pd(t.end)) + '\n' + t.pct + '% complete';
        bar.setAttribute('aria-label', t.name + ', ' + t.pct + ' percent complete, ' + fmt(pd(t.start)) + ' to ' + fmt(pd(t.end)));
        var fill = el('span', 'fill'); fill.style.width = t.pct + '%';
        bar.appendChild(fill);
        if (len >= 4) bar.appendChild(el('span', 'txt', t.pct + '%'));
        bar.addEventListener('click', function () { if (root.classList.contains('editing')) openEditor(t.id); });
        track.appendChild(bar);
        row.appendChild(track);
        body.appendChild(row);
      });
    });

    gantt.appendChild(body);
  }

  // ---------- editor ----------
  function fillPhases(selected) {
    fPhase.innerHTML = '';
    PHASES.forEach(function (p) {
      var o = el('option', null, p.name); o.value = p.name;
      if (p.name === selected) o.selected = true;
      fPhase.appendChild(o);
    });
  }
  function openEditor(id) {
    editingId = id;
    fErr.textContent = '';
    var t = null;
    for (var i = 0; i < tasks.length; i++) if (tasks[i].id === id) t = tasks[i];
    if (t) {
      document.getElementById('tl-dialog-title').textContent = 'Edit task';
      fName.value = t.name; fillPhases(t.phase);
      fStart.value = t.start; fEnd.value = t.end; fPct.value = t.pct;
      fDelete.style.display = '';
    } else {
      var n = iso(today());
      document.getElementById('tl-dialog-title').textContent = 'Add task';
      fName.value = ''; fillPhases(PHASES[0].name);
      fStart.value = n; fEnd.value = n; fPct.value = 0;
      fDelete.style.display = 'none';
    }
    fPctOut.textContent = fPct.value + '%';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    fName.focus();
  }
  function closeEditor() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  fPct.addEventListener('input', function () { fPctOut.textContent = fPct.value + '%'; });
  Array.prototype.forEach.call(dlg.querySelectorAll('.quick button'), function (b) {
    b.addEventListener('click', function () { fPct.value = b.getAttribute('data-pct'); fPctOut.textContent = fPct.value + '%'; });
  });
  document.getElementById('f-cancel').addEventListener('click', closeEditor);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = fName.value.trim();
    if (!name) { fErr.textContent = 'Give the task a name.'; return; }
    if (!fStart.value || !fEnd.value) { fErr.textContent = 'Pick a start and end date.'; return; }
    if (pd(fEnd.value) < pd(fStart.value)) { fErr.textContent = 'End date has to be on or after the start date.'; return; }
    var pct = Math.max(0, Math.min(100, parseInt(fPct.value, 10) || 0));
    var found = null;
    for (var i = 0; i < tasks.length; i++) if (tasks[i].id === editingId) found = tasks[i];
    if (found) {
      found.name = name; found.phase = fPhase.value; found.start = fStart.value; found.end = fEnd.value; found.pct = pct;
    } else {
      tasks.push({ id: 't' + Date.now(), name: name, phase: fPhase.value, start: fStart.value, end: fEnd.value, pct: pct });
    }
    save(); render(); closeEditor();
  });

  fDelete.addEventListener('click', function () {
    if (!confirm('Delete this task?')) return;
    tasks = tasks.filter(function (t) { return t.id !== editingId; });
    save(); render(); closeEditor();
  });

  // click on the dark backdrop closes the dialog
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeEditor(); });

  // ---------- toolbar ----------
  editToggle.addEventListener('change', function () {
    root.classList.toggle('editing', editToggle.checked);
  });
  document.getElementById('tl-add').addEventListener('click', function () { openEditor(null); });
  document.getElementById('tl-reset').addEventListener('click', function () {
    if (!confirm('Reset the timeline back to the original plan? Your edits in this browser will be lost.')) return;
    tasks = clone(DEFAULT_TASKS);
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    render();
  });
  document.getElementById('tl-export').addEventListener('click', function (e) {
    var btn = e.currentTarget;
    var out = 'var DEFAULT_TASKS = [\n' + tasks.map(function (t) {
      return '  ' + JSON.stringify(t);
    }).join(',\n') + '\n];';
    function done() { var o = btn.textContent; btn.textContent = 'Copied!'; setTimeout(function () { btn.textContent = o; }, 1500); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out).then(done, function () { window.prompt('Copy this:', out); });
    } else { window.prompt('Copy this:', out); }
  });

  // keep "today" fresh if the tab stays open past midnight
  setInterval(function () {
    var n = iso(today());
    if (n !== render.last) { render.last = n; render(); }
  }, 60000);
  render.last = iso(today());

  renderLegend();
  render();
})();
