/* =============================================================================
 * proto.js — shared prototype backbone for the "Reimagine GoFundMe" showroom
 * -----------------------------------------------------------------------------
 * One file, included by all 15 pages. Framework-free and self-contained so every
 * page stays a fast, file://-clickable static document.
 *
 * Three single-responsibility units:
 *   1. Analytics    — tiny event logger (console + in-memory + localStorage + live log).
 *   2. VisitTracker — repeat-visit detection (the project's headline metric).
 *   3. Navigator    — "prototype chrome": a prominent bottom-center GROUP TAB BAR
 *                     (Profile · Fundraiser · Community of the current direction),
 *                     plus a secondary panel to compare across directions + event log.
 *
 * A page opts in with body data-attributes, then includes this script:
 *   <body data-direction="01" data-direction-name="Momentum" data-page="profile">
 *   <script src="../../assets/proto.js" defer></script>
 *
 * Meaningful actions declare what to track:
 *   <button data-track="cta_donate_click" data-prop-tier="100">Donate</button>
 * ========================================================================== */
(function () {
  'use strict';

  // The 5 directions, in showroom order. Folder + display name.
  var DIRECTIONS = [
    { id: '01', slug: '01-momentum',        name: 'Momentum' },
    { id: '02', slug: '02-constellation',   name: 'Constellation' },
    { id: '03', slug: '03-hearth',          name: 'Hearth' },
    { id: '04', slug: '04-mission-control', name: 'Mission Control' },
    { id: '05', slug: '05-bloom',           name: 'Bloom' },
  ];
  // The group of 3 — the unit a reviewer clicks through together.
  var PAGES = [
    { id: 'profile',    file: 'profile.html',    label: 'Profile' },
    { id: 'fundraiser', file: 'fundraiser.html', label: 'Fundraiser' },
    { id: 'community',  file: 'community.html',   label: 'Community' },
  ];

  var body = document.body;
  var CTX = {
    direction: body.getAttribute('data-direction') || '00',
    directionName: body.getAttribute('data-direction-name') || 'Unknown',
    page: body.getAttribute('data-page') || 'unknown',
  };

  /* ---------------------------------------------------------------------------
   * 1. Analytics — record an event everywhere useful.
   * ------------------------------------------------------------------------- */
  var Analytics = (function () {
    var LS_KEY = 'gfme_events';
    var buffer = [];
    var listeners = [];

    function now() { return new Date().toISOString(); }

    function persist(evt) {
      try {
        var stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
        stored.push(evt);
        if (stored.length > 200) stored = stored.slice(-200);
        localStorage.setItem(LS_KEY, JSON.stringify(stored));
      } catch (e) { /* storage may be unavailable on file:// */ }
    }

    function track(name, props) {
      var evt = {
        event: name, ts: now(),
        direction: CTX.direction, directionName: CTX.directionName, page: CTX.page,
        props: props || {},
      };
      buffer.push(evt);
      persist(evt);
      // eslint-disable-next-line no-console
      console.log('%c⊙ track %c' + name, 'color:#9b87f5;font-weight:700', 'color:inherit', evt.props);
      try { document.dispatchEvent(new CustomEvent('gfme:track', { detail: evt })); } catch (e) {}
      listeners.forEach(function (fn) { try { fn(evt); } catch (e) {} });
      return evt;
    }

    function onTrack(fn) { listeners.push(fn); }
    return { track: track, onTrack: onTrack };
  })();

  /* ---------------------------------------------------------------------------
   * 2. VisitTracker — how often does this person return?
   * ------------------------------------------------------------------------- */
  var VisitTracker = (function () {
    var LS_KEY = 'gfme_visits';
    function read() { try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; } }
    function write(v) { try { localStorage.setItem(LS_KEY, JSON.stringify(v)); } catch (e) {} }

    function record() {
      var nowMs = Date.now();
      var prior = read();
      var state = prior || { count: 0, firstSeen: nowMs, lastSeen: nowMs, byDirection: {} };
      var daysSince = prior ? Math.round((nowMs - prior.lastSeen) / 86400000) : 0;
      state.count += 1;
      state.lastSeen = nowMs;
      state.byDirection[CTX.direction] = (state.byDirection[CTX.direction] || 0) + 1;
      write(state);
      if (state.count > 1) {
        Analytics.track('return_visit', { visitNumber: state.count, daysSinceLast: daysSince });
      }
      return state;
    }
    return { record: record, read: read };
  })();

  /* ---------------------------------------------------------------------------
   * 3. Navigator — prominent bottom-center GROUP TAB BAR + secondary panel.
   *    Visually neutral "chrome" so it never confuses design evaluation.
   * ------------------------------------------------------------------------- */
  var Navigator = (function () {
    function rel(slug, file) { return '../' + slug + '/' + file; }
    function showroom() { return '../../index.html'; }
    function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function currentFile() {
      var m = PAGES.filter(function (p) { return p.id === CTX.page; })[0];
      return m ? m.file : 'profile.html';
    }
    function dirName() {
      var d = DIRECTIONS.filter(function (x) { return x.id === CTX.direction; })[0];
      return d ? d.name : CTX.directionName;
    }

    function styles() {
      return [
        '#gfme-proto{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483000;',
        'font:600 13px/1.3 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#e8e8ee;}',
        '#gfme-proto *{box-sizing:border-box;}',
        '#gfme-proto.gfme-collapsed .gfme-bar{display:none;}',
        '#gfme-proto.gfme-collapsed .gfme-panel{display:none;}',
        '#gfme-proto:not(.gfme-collapsed) .gfme-fab{display:none;}',
        /* the always-visible bar */
        '.gfme-bar{display:flex;align-items:center;gap:10px;background:rgba(16,16,22,.9);',
        'backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.14);',
        'border-radius:16px;padding:7px 8px 7px 12px;box-shadow:0 14px 50px rgba(0,0,0,.5);}',
        '.gfme-left{display:flex;align-items:center;gap:7px;flex:0 0 auto;}',
        '.gfme-dot{width:8px;height:8px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px #4ade80;}',
        '.gfme-tag{letter-spacing:.14em;font-size:9px;font-weight:800;opacity:.5;text-transform:uppercase;}',
        /* the prominent group-of-3 segmented control */
        '.gfme-tabs{display:flex;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);',
        'border-radius:11px;padding:3px;gap:2px;}',
        '.gfme-tab{position:relative;text-decoration:none;color:#c7c7d4;font-weight:700;font-size:13px;',
        'padding:7px 14px;border-radius:9px;white-space:nowrap;transition:background .15s,color .15s;}',
        '.gfme-tab:hover{color:#fff;background:rgba(255,255,255,.08);}',
        '.gfme-tab.gfme-active{color:#0b0b10;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.3);}',
        '.gfme-tab .gfme-step{font-size:9px;font-weight:800;opacity:.55;margin-right:5px;vertical-align:middle;}',
        '.gfme-tab.gfme-active .gfme-step{opacity:.5;}',
        /* right-side: direction + log toggle */
        '.gfme-more{display:flex;align-items:center;gap:6px;flex:0 0 auto;}',
        '.gfme-btn{appearance:none;border:0;background:rgba(255,255,255,.08);color:#e8e8ee;border-radius:10px;',
        'padding:7px 10px;font:inherit;font-weight:700;cursor:pointer;transition:background .15s;display:flex;align-items:center;gap:6px;}',
        '.gfme-btn:hover{background:rgba(255,255,255,.18);}',
        '.gfme-btn.gfme-on{background:#9b87f5;color:#0b0b10;}',
        '.gfme-dirlabel{font-size:12px;font-weight:700;opacity:.85;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
        '.gfme-count{font:700 11px/1 ui-monospace,Menlo,monospace;opacity:.6;}',
        '.gfme-hide{appearance:none;border:0;background:transparent;color:#9a9aac;cursor:pointer;font-size:15px;line-height:1;padding:4px 2px;}',
        '.gfme-hide:hover{color:#fff;}',
        /* collapsed handle */
        '.gfme-fab{appearance:none;border:1px solid rgba(255,255,255,.14);background:rgba(16,16,22,.9);',
        'backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:#e8e8ee;border-radius:999px;',
        'padding:9px 14px;font:inherit;font-weight:700;cursor:pointer;box-shadow:0 12px 40px rgba(0,0,0,.5);}',
        /* secondary panel (compare across directions + event log) */
        '.gfme-panel{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(100% + 10px);width:360px;max-width:92vw;',
        'background:rgba(14,14,19,.96);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);',
        'border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:14px;box-shadow:0 24px 70px rgba(0,0,0,.6);display:none;}',
        '.gfme-panel.gfme-show{display:block;}',
        '.gfme-h{font-size:10px;letter-spacing:.14em;text-transform:uppercase;opacity:.5;margin:0 0 8px;font-weight:800;}',
        '.gfme-row{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;}',
        '.gfme-chip{text-decoration:none;color:#e8e8ee;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);',
        'border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700;transition:.15s;}',
        '.gfme-chip:hover{background:rgba(255,255,255,.16);}',
        '.gfme-chip.gfme-active{background:#9b87f5;color:#0b0b10;border-color:transparent;}',
        '.gfme-log{font:600 11px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;max-height:190px;overflow:auto;',
        'background:rgba(0,0,0,.35);border-radius:10px;padding:8px;}',
        '.gfme-le{display:flex;gap:8px;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.05);}',
        '.gfme-le b{color:#a5f3c0;font-weight:700;}',
        '.gfme-le span{opacity:.5;flex:0 0 auto;}',
        '.gfme-empty{opacity:.4;font-style:italic;}',
        '@media (max-width:560px){',
        '  .gfme-tag,.gfme-dirlabel{display:none;}',
        '  .gfme-tab{padding:7px 10px;font-size:12px;}',
        '  .gfme-tab .gfme-step{display:none;}',
        '  #gfme-proto{left:8px;right:8px;transform:none;}',
        '  .gfme-bar{justify-content:center;}',
        '}',
        '@media print{#gfme-proto{display:none;}}',
        '@media (prefers-reduced-motion:reduce){#gfme-proto *{transition:none!important;}}',
      ].join('');
    }

    function tabsHtml() {
      return PAGES.map(function (p, i) {
        var active = p.id === CTX.page ? ' gfme-active' : '';
        return '<a class="gfme-tab' + active + '" href="./' + p.file + '" ' +
          'data-track="nav_internal" data-prop-to="' + p.id + '" data-prop-mode="group_tab" ' +
          (active ? 'aria-current="page"' : '') + '>' +
          '<span class="gfme-step">' + (i + 1) + '</span>' + p.label + '</a>';
      }).join('');
    }

    function dirChipsHtml() {
      return DIRECTIONS.map(function (d) {
        var active = d.id === CTX.direction ? ' gfme-active' : '';
        return '<a class="gfme-chip' + active + '" href="' + rel(d.slug, currentFile()) + '" ' +
          'data-track="proto_compare_direction" data-prop-to="' + d.id + '">' + d.id + ' ' + d.name + '</a>';
      }).join('');
    }

    function render() {
      var st = document.createElement('style');
      st.textContent = styles();
      document.head.appendChild(st);

      var root = document.createElement('div');
      root.id = 'gfme-proto';
      root.innerHTML =
        '<div class="gfme-panel" id="gfme-panel">' +
          '<p class="gfme-h">Compare this ' + capitalize(CTX.page) + ' across directions</p>' +
          '<div class="gfme-row">' + dirChipsHtml() + '</div>' +
          '<div class="gfme-row" style="margin-bottom:10px">' +
            '<a class="gfme-chip" href="' + showroom() + '" data-track="nav_internal" data-prop-to="showroom">⌂ Showroom</a>' +
            '<button class="gfme-btn" id="gfme-clear" type="button" style="margin-left:auto">Clear log</button>' +
          '</div>' +
          '<p class="gfme-h">Live event log <span id="gfme-count" class="gfme-count">(0)</span></p>' +
          '<div class="gfme-log" id="gfme-log"><div class="gfme-empty">Interact with the page…</div></div>' +
        '</div>' +
        '<div class="gfme-bar">' +
          '<div class="gfme-left"><span class="gfme-dot" title="instrumented"></span>' +
            '<span class="gfme-tag">Proto</span></div>' +
          '<nav class="gfme-tabs" aria-label="Pages in this direction">' + tabsHtml() + '</nav>' +
          '<div class="gfme-more">' +
            '<button class="gfme-btn" id="gfme-toggle" type="button" aria-expanded="false">' +
              '<span class="gfme-dirlabel">' + CTX.direction + ' ' + dirName() + '</span>' +
              '<span aria-hidden="true">⊙</span><span class="gfme-count" id="gfme-count-pill">0</span> ▾' +
            '</button>' +
            '<button class="gfme-hide" id="gfme-hide" type="button" title="Hide" aria-label="Hide navigator">×</button>' +
          '</div>' +
        '</div>' +
        '<button class="gfme-fab" id="gfme-show" type="button">◈ Nav</button>';

      document.body.appendChild(root);
      wireBar(root);
      wireLog();
    }

    function wireBar(root) {
      var toggle = document.getElementById('gfme-toggle');
      var panel = document.getElementById('gfme-panel');
      toggle.addEventListener('click', function () {
        var open = panel.classList.toggle('gfme-show');
        toggle.classList.toggle('gfme-on', open);
        toggle.setAttribute('aria-expanded', String(open));
        Analytics.track('proto_panel_toggle', { open: open });
      });
      document.getElementById('gfme-hide').addEventListener('click', function () {
        root.classList.add('gfme-collapsed');
        panel.classList.remove('gfme-show');
        Analytics.track('proto_collapse', { collapsed: true });
      });
      document.getElementById('gfme-show').addEventListener('click', function () {
        root.classList.remove('gfme-collapsed');
        Analytics.track('proto_collapse', { collapsed: false });
      });
    }

    function wireLog() {
      var logEl = document.getElementById('gfme-log');
      var countEl = document.getElementById('gfme-count');
      var pillEl = document.getElementById('gfme-count-pill');
      var clearBtn = document.getElementById('gfme-clear');
      var n = 0;
      function add(evt) {
        if (n === 0) logEl.innerHTML = '';
        n++;
        countEl.textContent = '(' + n + ')';
        if (pillEl) pillEl.textContent = String(n);
        var t = evt.ts.slice(11, 19);
        var props = Object.keys(evt.props).length ? ' ' + JSON.stringify(evt.props) : '';
        var line = document.createElement('div');
        line.className = 'gfme-le';
        line.innerHTML = '<span>' + t + '</span><div><b>' + evt.event + '</b>' +
          '<span style="opacity:.6"> ' + escapeHtml(props) + '</span></div>';
        logEl.insertBefore(line, logEl.firstChild);
      }
      Analytics.onTrack(add);
      clearBtn.addEventListener('click', function () {
        logEl.innerHTML = '<div class="gfme-empty">Cleared.</div>';
        n = 0; countEl.textContent = '(0)'; if (pillEl) pillEl.textContent = '0';
      });
    }

    function escapeHtml(s) {
      return String(s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    return { render: render };
  })();

  /* ---------------------------------------------------------------------------
   * Wiring — declarative click tracking + scroll depth + dwell time.
   * ------------------------------------------------------------------------- */
  function wireDeclarativeTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-track]');
      if (!el) return;
      var name = el.getAttribute('data-track');
      var props = {};
      for (var i = 0; i < el.attributes.length; i++) {
        var a = el.attributes[i];
        if (a.name.indexOf('data-prop-') === 0) props[a.name.slice('data-prop-'.length)] = a.value;
      }
      Analytics.track(name, props);
    }, true);
  }

  function wireScrollDepth() {
    var marks = [25, 50, 75, 100];
    var fired = {};
    function check() {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - doc.clientHeight;
      var pct = scrollable <= 0 ? 100 : Math.min(100, Math.round((doc.scrollTop / scrollable) * 100));
      marks.forEach(function (m) {
        if (!fired[m] && pct >= m) { fired[m] = true; Analytics.track('scroll_depth', { percent: m }); }
      });
    }
    window.addEventListener('scroll', throttle(check, 250), { passive: true });
    check();
  }

  function wireDwell() {
    var start = Date.now();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        Analytics.track('time_on_page', { seconds: Math.round((Date.now() - start) / 1000) });
      }
    });
  }

  function throttle(fn, ms) {
    var last = 0, timer = null;
    return function () {
      var nowMs = Date.now();
      var remaining = ms - (nowMs - last);
      if (remaining <= 0) { last = nowMs; fn(); }
      else if (!timer) { timer = setTimeout(function () { last = Date.now(); timer = null; fn(); }, remaining); }
    };
  }

  /* ---------------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------------- */
  function boot() {
    Navigator.render();
    wireDeclarativeTracking();
    wireScrollDepth();
    wireDwell();
    var visit = VisitTracker.record();
    Analytics.track('page_view', { visitNumber: visit.count });
  }

  window.GFME = { track: Analytics.track, visits: VisitTracker.read };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
