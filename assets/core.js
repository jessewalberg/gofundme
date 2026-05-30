/* =============================================================================
 * core.js — pure, side-effect-free domain logic for GoFundMe Bloom
 * -----------------------------------------------------------------------------
 * No DOM, no storage, no globals touched — just data in, data out. Shared by
 * app.js (donate flow, share intents) and analytics.js (return-visit logic),
 * and unit-tested directly by tests/core.test.js.
 *
 * UMD wrapper: loads as a classic browser script (window.BloomCore) so the
 * pages still open from file:// with no build step, AND as a CommonJS module
 * (require) so node:test can exercise it. Keep this file dependency-free.
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BloomCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Donation tiers with their impact translation (the garden metaphor).
  var TIERS = [
    { amt: 25, emo: '🔔', imp: "one family's alert subscription for a year" },
    { amt: 50, emo: '🎒', imp: 'a stocked evacuation go-bag' },
    { amt: 100, emo: '📡', imp: 'one sensor node on the network', popular: true },
    { amt: 250, emo: '🧑‍🚒', imp: 'train & equip a volunteer watcher' },
    { amt: 500, emo: '🏡', imp: 'protect a whole cul-de-sac' }
  ];

  function fmtMoney(n) { return '$' + Math.round(n).toLocaleString('en-US'); }

  function impactFor(amt) {
    for (var i = 0; i < TIERS.length; i++) if (TIERS[i].amt === amt) return TIERS[i].emo + ' ' + TIERS[i].imp;
    if (amt >= 1000) return '🌳 a whole season of coverage for a neighborhood';
    return '🌻 every dollar grows the garden — thank you';
  }

  // Build a real share-intent URL for a channel, or null if unsupported.
  function shareIntent(channel, url, text) {
    var u = encodeURIComponent(url), t = encodeURIComponent(text);
    var map = {
      x: 'https://twitter.com/intent/tweet?text=' + t + '&url=' + u,
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
      whatsapp: 'https://wa.me/?text=' + t + '%20' + u,
      email: 'mailto:?subject=' + encodeURIComponent('A cause worth tending 🌱') + '&body=' + t + '%0A%0A' + u
    };
    return map[channel] || null;
  }

  // Repeat-visit state transition — the heart of the "come back to watch it grow" metric.
  function nextVisitState(prior, nowMs) {
    var state = prior
      ? { count: prior.count, firstSeen: prior.firstSeen, lastSeen: prior.lastSeen }
      : { count: 0, firstSeen: nowMs, lastSeen: nowMs };
    var daysSince = prior ? Math.round((nowMs - prior.lastSeen) / 86400000) : 0;
    state.count += 1;
    state.lastSeen = nowMs;
    state.daysSince = daysSince;
    state.isReturn = state.count > 1;
    return state;
  }

  // Optimistic fundraiser progress after a gift.
  function donationProgress(raised, amount, goal) {
    var r = raised + amount;
    var pct = Math.min(100, r / goal * 100);
    return { raised: r, pct: pct, pctRounded: Math.round(pct) };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  return {
    TIERS: TIERS,
    fmtMoney: fmtMoney,
    impactFor: impactFor,
    shareIntent: shareIntent,
    nextVisitState: nextVisitState,
    donationProgress: donationProgress,
    escapeHtml: escapeHtml
  };
});
