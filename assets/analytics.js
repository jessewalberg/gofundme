/* =============================================================================
 * analytics.js — slim, framework-free instrumentation for GoFundMe Bloom
 * -----------------------------------------------------------------------------
 * Two single-responsibility units, no UI (the showroom navigator is gone):
 *   1. Analytics    — declarative event logger (console + localStorage + a
 *                     `gfme:track` DOM event the rest of the app can listen to).
 *   2. VisitTracker — repeat-visit detection that powers the product's headline
 *                     "come back to watch it grow" metric (return_visit).
 *
 * A page opts in with one body attribute and the two script includes:
 *   <body data-page="fundraiser">
 *   <script src="./assets/analytics.js" defer></script>
 *   <script src="./app.js" defer></script>
 *
 * Meaningful actions declare what to track right in the markup:
 *   <button data-track="cta_donate_click" data-prop-location="hero">Donate</button>
 * app.js reads window.GFME.track() for its own completion events.
 * ========================================================================== */
(function () {
  'use strict';

  var CTX = { page: (document.body && document.body.getAttribute('data-page')) || 'unknown' };

  /* ----------------------------------------------------------- 1. Analytics */
  var Analytics = (function () {
    var LS_KEY = 'gfme_events';
    var listeners = [];
    function now() { return new Date().toISOString(); }

    function persist(evt) {
      try {
        var stored = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
        stored.push(evt);
        if (stored.length > 200) stored = stored.slice(-200);
        localStorage.setItem(LS_KEY, JSON.stringify(stored));
      } catch (e) { /* storage may be unavailable (private mode / file://) */ }
    }

    function track(name, props) {
      var evt = { event: name, ts: now(), page: CTX.page, props: props || {} };
      persist(evt);
      // eslint-disable-next-line no-console
      console.log('%c⊙ track %c' + name, 'color:#3da967;font-weight:700', 'color:inherit', evt.props);
      try { document.dispatchEvent(new CustomEvent('gfme:track', { detail: evt })); } catch (e) {}
      listeners.forEach(function (fn) { try { fn(evt); } catch (e) {} });
      return evt;
    }
    function onTrack(fn) { listeners.push(fn); }
    return { track: track, onTrack: onTrack };
  })();

  /* -------------------------------------------------------- 2. VisitTracker */
  var VisitTracker = (function () {
    var LS_KEY = 'gfme_visits';
    function read() { try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { return null; } }
    function write(v) { try { localStorage.setItem(LS_KEY, JSON.stringify(v)); } catch (e) {} }

    function record() {
      var s = window.BloomCore.nextVisitState(read(), Date.now());
      var persisted = { count: s.count, firstSeen: s.firstSeen, lastSeen: s.lastSeen };
      write(persisted);
      if (s.isReturn) {
        Analytics.track('return_visit', { visitNumber: s.count, daysSinceLast: s.daysSince });
      }
      return persisted;
    }
    return { record: record, read: read };
  })();

  /* ----------------------------------------- declarative wiring + lifecycle */
  function wireDeclarativeTracking() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-track]');
      if (!el) return;
      var props = {};
      for (var i = 0; i < el.attributes.length; i++) {
        var a = el.attributes[i];
        if (a.name.indexOf('data-prop-') === 0) props[a.name.slice('data-prop-'.length)] = a.value;
      }
      Analytics.track(el.getAttribute('data-track'), props);
    }, true);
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

  function wireScrollDepth() {
    var marks = [25, 50, 75, 100], fired = {};
    function check() {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - doc.clientHeight;
      var pct = scrollable <= 0 ? 100 : Math.min(100, Math.round((doc.scrollTop / scrollable) * 100));
      marks.forEach(function (m) { if (!fired[m] && pct >= m) { fired[m] = true; Analytics.track('scroll_depth', { percent: m }); } });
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

  function boot() {
    wireDeclarativeTracking();
    wireScrollDepth();
    wireDwell();
    var visit = VisitTracker.record();
    Analytics.track('page_view', { visitNumber: visit.count });
  }

  // Public surface used by app.js and any page-level enhancement.
  window.GFME = { track: Analytics.track, onTrack: Analytics.onTrack, visits: VisitTracker.read };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
