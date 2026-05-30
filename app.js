/* =============================================================================
 * app.js — interaction layer for GoFundMe Bloom
 * -----------------------------------------------------------------------------
 * Framework-free, included by every page alongside analytics.js.
 * Makes the product's buttons actually work:
 *   • Donate flow   — tiers + custom + one-time/monthly, impact translation,
 *                     success state with petal confetti + optimistic progress,
 *                     and a fresh entry in the donations feed.
 *   • Share sheet   — clipboard copy + real X/Facebook/WhatsApp/Email intents.
 *   • Toggles       — follow / join / subscribe / RSVP, persisted in
 *                     localStorage so state carries across pages.
 *   • Wall composer — posts a new note to the community wall.
 *   • Mobile nav    — toggles the header nav sheet on small screens.
 *   • Return hook   — a "welcome back" nudge for repeat visitors.
 *
 * Behaviour is wired by delegating on the same data-track attributes the
 * analytics layer already uses; analytics.js still records every event.
 * ========================================================================== */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pure, unit-tested domain logic lives in core.js; alias the bits we use here.
  var C = window.BloomCore;
  var fmtMoney = C.fmtMoney, impactFor = C.impactFor, esc = C.escapeHtml, TIERS = C.TIERS;

  var SHARE_URL = 'https://gofundme.com/f/realtime-alerts-wildfire-safety';
  var SHARE_TEXT = 'Help put a wildfire early-warning system in 50,000 hands 🌱 — Real-Time Alerts for Wildfire Safety';

  // running totals for optimistic updates (fundraiser page only)
  var GOAL = 150000;
  var fundraiserRaised = numFrom('#money-h [data-countup]', 112340);
  var fundraiserDonors = numFrom('.money-stats .ms .n[data-to="2847"]', 2847);

  function numFrom(sel, fallback) {
    var el = document.querySelector(sel);
    if (el) { var v = parseFloat(el.getAttribute('data-to')); if (!isNaN(v)) return v; }
    return fallback;
  }
  function track(name, props) { if (window.GFME && window.GFME.track) window.GFME.track(name, props || {}); }
  function assertText(el, text) { // re-assert briefly so an in-flight count-up can't overwrite us
    if (!el) return;
    el.textContent = text;
    var n = 0, iv = setInterval(function () { el.textContent = text; if (++n > 24) clearInterval(iv); }, 60);
  }
  var CHECK = '<svg class="bx-check" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------------------------------------------------------------- toast */
  var toastWrap;
  function toast(html, tone) {
    if (!toastWrap) { toastWrap = document.createElement('div'); toastWrap.className = 'bx-toasts'; document.body.appendChild(toastWrap); }
    var t = document.createElement('div');
    t.className = 'bx-toast' + (tone ? ' ' + tone : '');
    t.setAttribute('role', 'status');
    t.innerHTML = html;
    toastWrap.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('in'); });
    setTimeout(function () { t.classList.remove('in'); setTimeout(function () { t.remove(); }, 420); }, 3400);
  }

  /* ---------------------------------------------------------------- modal */
  var lastFocus = null;
  function openModal(build, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    var bd = document.createElement('div'); bd.className = 'bx-backdrop';
    var m = document.createElement('div'); m.className = 'bx-modal'; m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true'); m.tabIndex = -1;
    if (opts.labelId) m.setAttribute('aria-labelledby', opts.labelId);
    bd.appendChild(m);

    function close() {
      bd.classList.remove('in');
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      setTimeout(function () { bd.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }, 300);
    }
    function onKey(e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var els = m.querySelectorAll('button:not([disabled]),a[href],input,textarea,[tabindex]:not([tabindex="-1"])');
        if (!els.length) return;
        var first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    build(m, close);
    document.body.appendChild(bd);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { bd.classList.add('in'); });
    var f = m.querySelector('[data-autofocus],input,button,a[href]'); (f || m).focus();
    bd.addEventListener('mousedown', function (e) { if (e.target === bd) close(); });
    document.addEventListener('keydown', onKey);
    return { el: m, close: close };
  }
  function closeIcon() { return '<button class="bx-close" type="button" aria-label="Close">✕</button>'; }

  /* ------------------------------------------------------------- confetti */
  var PETAL_COLORS = ['#ffc4d8', '#ffbf94', '#8fcbef', '#d9c4ff', '#67c285', '#ffe39a'];
  function confetti() {
    if (reduce) return;
    var layer = document.createElement('div'); layer.className = 'bx-confetti'; layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    for (var i = 0; i < 28; i++) {
      var p = document.createElement('span'); p.className = 'bx-petal';
      var size = 9 + (i % 5) * 3;
      p.style.left = (4 + (i * 3.4) % 92) + 'vw';
      p.style.width = size + 'px'; p.style.height = size + 'px';
      p.style.background = PETAL_COLORS[i % PETAL_COLORS.length];
      p.style.animationDuration = (2.4 + (i % 6) * 0.35) + 's';
      p.style.animationDelay = ((i % 9) * 0.08) + 's';
      layer.appendChild(p);
    }
    setTimeout(function () { layer.remove(); }, 5200);
  }

  /* --------------------------------------------------------- donate flow */
  function openDonate(presetTier) {
    var sel = 100, freq = 'once';
    if (presetTier && presetTier !== 'custom') { var p = parseInt(presetTier, 10); if (!isNaN(p)) sel = p; }
    var focusCustom = presetTier === 'custom';

    openModal(function (m, close) {
      m.innerHTML =
        '<div class="bx-head"><div><p class="bx-eyebrow">Plant a gift</p>' +
          '<h2 id="bx-donate-h">Help it bloom 🌱</h2></div>' + closeIcon() + '</div>' +
        '<div class="bx-freq" role="group" aria-label="Donation frequency">' +
          '<button type="button" data-freq="once" aria-pressed="true">One-time</button>' +
          '<button type="button" data-freq="monthly" aria-pressed="false">Monthly<span class="save">grows all year</span></button>' +
        '</div>' +
        '<div class="bx-tiers" role="group" aria-label="Choose an amount">' +
          TIERS.map(function (t) {
            return '<button class="bx-tier" type="button" data-amt="' + t.amt + '" aria-pressed="false">' +
              (t.popular ? '<span class="pop-flag">Most loved</span>' : '') +
              '<span class="emo" aria-hidden="true">' + t.emo + '</span>' +
              '<span class="amt">$' + t.amt + '</span><span class="imp">' + t.imp + '</span></button>';
          }).join('') +
        '</div>' +
        '<label class="bx-custom"><span class="cur">$</span>' +
          '<input type="number" min="1" inputmode="numeric" aria-label="Custom amount" value="' + sel + '"></label>' +
        '<div class="bx-impact"><span class="emo" aria-hidden="true">🌱</span><span class="txt"></span></div>' +
        '<button class="btn btn-primary btn-lg btn-block bx-submit" type="button"></button>' +
        '<p class="bx-match">💧 Matched dollar-for-dollar by <b>The Resilience Fund</b> — your gift grows twice as fast today.</p>';

      var tiersWrap = m.querySelector('.bx-tiers');
      var input = m.querySelector('.bx-custom input');
      var impactTxt = m.querySelector('.bx-impact .txt');
      var submit = m.querySelector('.bx-submit');
      var freqBtns = m.querySelectorAll('.bx-freq button');

      function render() {
        tiersWrap.querySelectorAll('.bx-tier').forEach(function (b) {
          b.setAttribute('aria-pressed', String(parseInt(b.getAttribute('data-amt'), 10) === sel));
        });
        impactTxt.textContent = impactFor(sel);
        var label = sel > 0 ? 'Plant your ' + fmtMoney(sel) + (freq === 'monthly' ? '/mo' : '') + ' gift 🌱' : 'Enter an amount';
        submit.textContent = label; submit.disabled = !(sel > 0);
        submit.style.opacity = sel > 0 ? '' : '.55';
      }
      tiersWrap.addEventListener('click', function (e) {
        var b = e.target.closest('.bx-tier'); if (!b) return;
        sel = parseInt(b.getAttribute('data-amt'), 10); input.value = sel; render();
        track('donation_tier_select', { tier: sel, source: 'modal' });
      });
      input.addEventListener('input', function () { sel = Math.max(0, parseInt(input.value, 10) || 0); render(); });
      freqBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          freq = b.getAttribute('data-freq');
          freqBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
          render();
        });
      });
      submit.addEventListener('click', function () {
        if (!(sel > 0)) { input.focus(); return; }
        track('donation_completed', { amount: sel, recurring: freq === 'monthly' });
        var grew = updateRaise(sel);
        confetti();
        showSuccess(m, close, sel, freq, grew);
      });

      render();
      if (focusCustom) { input.focus(); input.select(); }
    }, { labelId: 'bx-donate-h' });
  }

  function showSuccess(m, close, amt, freq, grew) {
    m.innerHTML =
      '<div class="bx-success">' +
        '<div class="seed-burst" aria-hidden="true">' +
          '<svg width="96" height="96" viewBox="0 0 96 96">' +
            '<circle cx="48" cy="48" r="44" fill="#f1f8f2"/>' +
            '<g transform="translate(48 50)">' +
              '<circle r="13" cx="0" cy="-18" fill="#ffc4d8"/><circle r="13" cx="18" cy="0" fill="#ffc4d8"/>' +
              '<circle r="13" cx="0" cy="18" fill="#ffc4d8"/><circle r="13" cx="-18" cy="0" fill="#ffc4d8"/>' +
              '<circle r="11" cx="0" cy="0" fill="#fff"/><circle r="7" cx="0" cy="0" fill="#ffe39a"/></g>' +
          '</svg></div>' +
        '<h2 id="bx-donate-h">Your garden just grew 🌸</h2>' +
        '<p>Thank you — your <span class="amtgrew">' + fmtMoney(amt) + (freq === 'monthly' ? '/mo' : '') + '</span> gift is on its way to Watch Duty' +
          (grew ? ', and it just moved Real-Time Alerts to <span class="amtgrew">' + fmtMoney(grew.raised) + '</span>.' : '. Minutes matter — you just bought some.') + '</p>' +
        '<div class="row">' +
          '<button class="btn btn-primary" type="button" data-bx="share" data-autofocus>Share the bloom 🌿</button>' +
          '<button class="btn btn-ghost" type="button" data-bx="done">Done</button>' +
        '</div></div>';
    m.querySelector('[data-bx="share"]').addEventListener('click', function () { close(); setTimeout(openShare, 220); });
    m.querySelector('[data-bx="done"]').addEventListener('click', close);
    m.querySelector('.bx-success [data-autofocus]').focus();
  }

  function updateRaise(amount) {
    var raisedEl = document.querySelector('#money-h [data-countup]');
    if (!raisedEl) return null; // not the fundraiser page
    fundraiserDonors += 1;
    var prog = C.donationProgress(fundraiserRaised, amount, GOAL);
    fundraiserRaised = prog.raised;
    var pct = prog.pct, pctR = prog.pctRounded;
    assertText(raisedEl, fmtMoney(fundraiserRaised));

    var goalEl = document.querySelector('.money .goal');
    if (goalEl) goalEl.innerHTML = 'raised of <b>' + fmtMoney(GOAL) + '</b> goal · <span style="color:var(--ink-soft)">' + pctR + '% there</span>';
    var pill = document.querySelector('.pct-pill');
    if (pill) pill.textContent = '🌱 ' + pctR + '% funded — almost in full bloom';
    [document.querySelector('.money .bar[role="progressbar"] > i'),
     document.querySelector('.money .fill-track > i'),
     document.querySelector('#giveBar .gb-bar > i')].forEach(function (i) { if (i) i.style.setProperty('--p', pct + '%'); });
    var bar = document.querySelector('.money .bar[role="progressbar"]');
    if (bar) bar.setAttribute('aria-valuenow', String(pctR));
    var donorsEl = document.querySelector('.money-stats .ms .n[data-to="2847"]') || document.querySelector('.money-stats .ms .n');
    if (donorsEl) { donorsEl.removeAttribute('data-countup'); assertText(donorsEl, fundraiserDonors.toLocaleString('en-US')); }
    var gbS = document.querySelector('#giveBar .gb-info .s');
    if (gbS) gbS.textContent = fmtMoney(fundraiserRaised) + ' raised · ' + pctR + '% of ' + fmtMoney(GOAL) + ' · 19 days left';

    // prepend a fresh donation to the feed
    var donH = document.getElementById('don-h');
    var ul = donH && donH.parentElement.querySelector('ul');
    if (ul) {
      var li = document.createElement('li'); li.className = 'don bx-new';
      li.innerHTML = '<span class="av" style="background:var(--grad-cta)" aria-hidden="true">🌱</span>' +
        '<div class="body"><span class="who">You <span class="amt">' + fmtMoney(amount) + '</span></span>' +
        '<span class="msg">Thank you for tending this cause. 🌿</span></div>';
      ul.insertBefore(li, ul.firstChild);
    }
    return { raised: fundraiserRaised, donors: fundraiserDonors, pct: pctR };
  }

  /* ---------------------------------------------------------- share sheet */
  function shareIntent(channel) { return C.shareIntent(channel, SHARE_URL, SHARE_TEXT); }
  function channelName(c) { return { x: 'X', facebook: 'Facebook', whatsapp: 'WhatsApp', email: 'Email', copy: 'link' }[c] || c; }
  function openIntent(channel) {
    var url = shareIntent(channel); if (!url) return;
    track('share_completed', { channel: channel });
    if (channel === 'email') window.location.href = url;
    else window.open(url, '_blank', 'noopener,noxreferrer,width=620,height=560');
  }
  function copyLink(cb) {
    function done(ok) { toast(ok ? '<span class="emo">🌿</span> Link copied — share it to unlock more matched gifts!' : '<span class="emo">📋</span> Select &amp; copy the link above', ok ? '' : 'peach'); if (cb) cb(ok); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(SHARE_URL).then(function () { done(true); }, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      try { var ta = document.createElement('textarea'); ta.value = SHARE_URL; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); done(ok); }
      catch (e) { done(false); }
    }
    track('share_completed', { channel: 'copy' });
  }
  var SHARE_CH = [
    { c: 'x', label: 'X / Twitter', bg: '#0f1419', ic: '<path d="M4 4l16 16M20 4L4 20" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' },
    { c: 'facebook', label: 'Facebook', bg: '#1877f2', ic: '<path d="M14 8h2V5h-2c-2 0-3 1-3 3v2H9v3h2v6h3v-6h2l1-3h-3V8z" fill="#fff"/>' },
    { c: 'whatsapp', label: 'WhatsApp', bg: '#25d366', ic: '<path d="M5 19l1.3-4A7 7 0 1119 12 7 7 0 015 19z" stroke="#fff" stroke-width="2" fill="none"/>' },
    { c: 'email', label: 'Email', bg: '#f5803d', ic: '<rect x="3" y="6" width="18" height="12" rx="2" stroke="#fff" stroke-width="2"/><path d="M4 8l8 5 8-5" stroke="#fff" stroke-width="2" fill="none"/>' }
  ];
  function openShare() {
    openModal(function (m, close) {
      m.innerHTML =
        '<div class="bx-head"><div><p class="bx-eyebrow">Grow the garden</p>' +
          '<h2 id="bx-share-h">Share this cause 🌿</h2></div>' + closeIcon() + '</div>' +
        '<p style="font:600 .95rem/1.5 var(--font-sub,sans-serif);color:var(--ink-soft,#5b6b56);margin:-.4rem 0 1rem">' +
          'Every share brings new neighbors — and shared causes raise <b>63% more</b>.</p>' +
        '<div class="bx-share">' +
          SHARE_CH.map(function (s) {
            return '<button type="button" data-ch="' + s.c + '"><span class="ic" style="background:' + s.bg + '">' +
              '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' + s.ic + '</svg></span>' + s.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="bx-linkrow"><input type="text" readonly value="' + SHARE_URL + '" aria-label="Shareable link">' +
          '<button class="btn btn-primary btn-sm" type="button" data-ch="copy">Copy</button></div>' +
        '<p class="bx-share-note">💛 Your share could unlock another $25,000 match.</p>';
      m.querySelector('.bx-share').addEventListener('click', function (e) {
        var b = e.target.closest('[data-ch]'); if (!b) return;
        var ch = b.getAttribute('data-ch'); openIntent(ch); toast('<span class="emo">🌿</span> Opening ' + channelName(ch) + ' to share…');
      });
      m.querySelector('[data-ch="copy"]').addEventListener('click', function () {
        var inp = m.querySelector('.bx-linkrow input'); inp.focus(); inp.select(); copyLink();
      });
    }, { labelId: 'bx-share-h' });
  }

  /* ------------------------------------------------------------- toggles */
  var WORD = { follow: 'Following', join: 'Joined', subscribe: 'Subscribed', rsvp: 'Going' };
  function keyOf(el) {
    var t = el.getAttribute('data-track');
    if (t === 'follow_organizer_click') return 'follow:' + (el.getAttribute('data-prop-who') || 'janahan');
    if (t === 'community_join_click') return 'join:' + (el.getAttribute('data-prop-community') || 'watch-duty');
    if (t === 'update_subscribe_click') return 'subscribe:updates';
    if (t === 'event_rsvp_click') return 'rsvp:' + (el.getAttribute('data-prop-event') || 'event');
    return null;
  }
  function toggleButtons(key) {
    return Array.prototype.filter.call(
      document.querySelectorAll('[data-track="follow_organizer_click"],[data-track="community_join_click"],[data-track="update_subscribe_click"],[data-track="event_rsvp_click"]'),
      function (el) { return keyOf(el) === key; });
  }
  function applyVisual(btn, active) {
    var kind = keyOf(btn).split(':')[0];
    if (active) {
      if (!btn.hasAttribute('data-bx-orig')) btn.setAttribute('data-bx-orig', btn.innerHTML);
      btn.innerHTML = CHECK + ' ' + WORD[kind];
      btn.setAttribute('data-bx-active', 'true'); btn.setAttribute('aria-pressed', 'true');
    } else {
      if (btn.hasAttribute('data-bx-orig')) btn.innerHTML = btn.getAttribute('data-bx-orig');
      btn.removeAttribute('data-bx-active'); btn.setAttribute('aria-pressed', 'false');
    }
  }
  // Completion events so the North-Star (MEA/W) is fully countable: every toggle
  // emits a *_completed (or *_removed) event, not just the *_click intent.
  var COMPLETE_EVT = {
    follow: 'follow_organizer_completed', join: 'community_join_completed',
    subscribe: 'update_subscribe_completed', rsvp: 'event_rsvp_completed'
  };
  function doToggle(key) {
    var active = !state[key];
    state[key] = active; saveState();
    toggleButtons(key).forEach(function (b) { applyVisual(b, active); });
    announce(key, active);
    var kind = key.split(':')[0], who = key.split(':')[1], base = COMPLETE_EVT[kind];
    if (base) {
      var props = { target: who };
      if (kind === 'join') props.notification_opt_in = true;
      if (kind === 'rsvp') props.attendance_type = 'in_person';
      track(active ? base : base.replace('_completed', '_removed'), props);
    }
  }
  function announce(key, active) {
    var kind = key.split(':')[0], who = key.split(':')[1];
    if (!active) { toast('<span class="emo">🍃</span> Okay — un' + (kind === 'rsvp' ? 'RSVP’d' : kind === 'join' ? 'joined' : 'followed') + '.'); return; }
    if (kind === 'follow') toast('<span class="emo">🌱</span> Following — you’ll get a note each time the garden grows.');
    else if (kind === 'join') {
      if (who === 'watch-duty') toast('<span class="emo">🌸</span> Welcome to the garden — you’re neighbor <b>48,201</b>! Your streak starts today.');
      else toast('<span class="emo">🌸</span> Joined — welcome to the community!');
    }
    else if (kind === 'subscribe') toast('<span class="emo">🌼</span> Subscribed — we’ll only ping you for real progress.');
    else if (kind === 'rsvp') toast('<span class="emo">📅</span> You’re going! We’ll send a reminder the day before.', 'peach');
  }

  /* ----------------------------------------------------------- composer */
  function postComment() {
    var field = document.getElementById('post-field');
    var posts = document.querySelector('.posts');
    if (!field || !posts) return;
    var val = field.value.trim();
    if (!val) { toast('<span class="emo">🌱</span> Write a little something first.', 'peach'); field.focus(); return; }
    var art = document.createElement('article');
    art.className = 'post bx-new';
    art.innerHTML = '<span class="face" style="background:var(--grad-cta)" aria-hidden="true">🌱</span>' +
      '<div class="pbody"><div class="phead"><span class="nm">You</span><time>just now</time></div>' +
      '<p class="ptext">' + esc(val) + '</p></div>';
    posts.insertBefore(art, posts.firstChild);
    field.value = '';
    track('comment_posted', {});
    toast('<span class="emo">🌸</span> Posted to the wall — thanks for tending the community.');
  }

  /* --------------------------------------------------------------- store */
  var SKEY = 'gfme_bloom_actions';
  var state;
  function load() { try { state = JSON.parse(localStorage.getItem(SKEY) || '{}'); } catch (e) { state = {}; } }
  function saveState() { try { localStorage.setItem(SKEY, JSON.stringify(state)); } catch (e) {} }

  /* ------------------------------------------------------------- wiring */
  function wire() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-track]'); if (!el) return;
      switch (el.getAttribute('data-track')) {
        case 'cta_donate_click': e.preventDefault(); openDonate(); break;
        case 'donation_tier_select': e.preventDefault(); openDonate(el.getAttribute('data-prop-tier')); break;
        case 'donate_submit': e.preventDefault(); openDonate(el.getAttribute('data-prop-tier') || '100'); break;
        case 'share_click': {
          e.preventDefault();
          var ch = el.getAttribute('data-prop-channel');
          if (ch && ch !== 'copy') { openIntent(ch); toast('<span class="emo">🌿</span> Opening ' + channelName(ch) + ' to share…'); }
          else openShare();
          break;
        }
        case 'follow_organizer_click':
        case 'community_join_click':
        case 'update_subscribe_click':
        case 'event_rsvp_click': { e.preventDefault(); var k = keyOf(el); if (k) doToggle(k); break; }
        case 'comment_post_click': e.preventDefault(); postComment(); break;
        // nav_internal & fundraiser_card_click: let the link navigate.
      }
    });
    // reflect persisted toggle state on load
    Object.keys(state).forEach(function (key) { if (state[key]) toggleButtons(key).forEach(function (b) { applyVisual(b, true); }); });
    wireMobileNav();
    greetReturning();
  }

  /* --------------------------------------------------------- mobile nav */
  function wireMobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.querySelector('.main-nav');
    if (!toggle || !nav) return;
    if (!nav.id) nav.id = 'main-nav';
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    function setOpen(open) {
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !e.target.closest('.main-nav') && !e.target.closest('.nav-toggle')) setOpen(false);
    });
  }

  /* ------------------------------------------ "welcome back" return hook */
  function greetReturning() {
    try {
      if (sessionStorage.getItem('gfme_greeted')) return;
      var v = window.GFME && window.GFME.visits && window.GFME.visits();
      if (v && v.count > 1) {
        sessionStorage.setItem('gfme_greeted', '1');
        setTimeout(function () {
          toast('<span class="emo">🌷</span> Welcome back — your garden kept growing while you were away.');
        }, 1000);
      }
    } catch (e) { /* storage unavailable */ }
  }

  load();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
