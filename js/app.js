(function () {
  'use strict';

  var TEXT = window.WP_TEXT, CFG = window.WP_CONFIG, DECOR = window.WP_DECOR;
  var DRAFT_KEY = 'wp_form_draft_v1', LANG_KEY = 'wp_form_lang';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = store.get(LANG_KEY) === 'en' ? 'en' : 'ar';
  var form = $('#form');
  var photos = {};

  function t(key) { var v = TEXT[lang][key]; return v == null ? key : v; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function icon(id) { return $('#ic-' + id).content.firstElementChild.cloneNode(true); }

  /* ---------- language ---------- */
  function applyText(root) {
    $$('[data-t]', root).forEach(function (n) { n.textContent = t(n.dataset.t); });
    $$('[data-tp]', root).forEach(function (n) { n.placeholder = t(n.dataset.tp); });
    $$('[data-ta]', root).forEach(function (n) { n.setAttribute('aria-label', t(n.dataset.ta)); });
    $$('[data-talt]', root).forEach(function (n) { n.alt = t(n.dataset.talt); });
  }
  function setLang(next) {
    lang = next;
    store.set(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('meta.title');
    applyText(document);
    $$('[data-bub]').forEach(function (n) { n.textContent = DECOR[n.dataset.bub].text[lang]; });
    $$('[data-by]').forEach(function (n) { n.textContent = (lang === 'ar' ? 'على لسان ' : 'Quote by ') + DECOR[n.dataset.by].by[lang]; });
    $$('[data-card]').forEach(function (n) { var p = n.dataset.card.split('.'); n.textContent = DECOR[p[0]].back[p[1]][lang]; });
    renderDate();
    closeCal();
    closeTip(true);
    fitDecor();
  }
  $('#langBtn').addEventListener('click', function () { setLang(lang === 'ar' ? 'en' : 'ar'); });

  /* ---------- decoration ---------- */
  function buildDecor() {
    var layers = {};
    DECOR.forEach(function (d, i) {
      var sec = $('[data-sec="' + d.s + '"]');
      if (!sec) return;
      var layer = layers[d.s];
      if (!layer) { layer = layers[d.s] = el('div', 'decor'); layer.setAttribute('aria-hidden', 'true'); sec.appendChild(layer); }
      var wrap = el('div', 'd ' + d.side + (d.anim ? ' ' + d.anim : d.float ? ' f' + d.float : '') + (d.m ? ' m' : '') + (d.edge ? ' edge' : ''));
      wrap.style.setProperty('--x', d.x);
      wrap.style.setProperty('--y', d.y);
      wrap.style.setProperty('--r', (d.r || 0) + 'deg');
      if (d.w) wrap.style.setProperty('--w', d.w);
      wrap.dataset.speed = (((i * 7) % 5) - 2) * 0.034;
      var inner = el('div', 'd-in');
      inner.style.animationDelay = (-(i * 1.7) % 9) + 's';
      if (d.kind === 'img') {
        var doodle = d.src.indexOf('doodles/') === 0;
        wrap.className += doodle ? ' doodle' : ' photo';
        if (d.src === 'mic-branded.webp') wrap.className += ' rim';
        if (/^(mic-branded|chair|bride|sign-)/.test(d.src)) wrap.className += ' tall';
        var img = el('img');
        img.src = 'assets/' + d.src; img.alt = ''; img.loading = d.s === 'hero' ? 'eager' : 'lazy'; img.decoding = 'async';
        inner.appendChild(img);
      } else if (d.kind === 'bubble') {
        wrap.className += ' bubble' + (d.wide ? ' wide' : '');
        var b = el('span', 'bub ' + (d.tone === 'line' ? '' : d.tone) + ' ' + d.tail);
        var bt = el('span'); bt.dataset.bub = i;
        b.appendChild(bt);
        if (d.by) {
          var by = el('span', 'bub-by');
          var bi = el('img'); bi.src = 'assets/' + d.by.icon; bi.alt = '';
          if (d.by.icon.indexOf('doodles/') !== 0) bi.className = 'big';
          var bn = el('span'); bn.dataset.by = i;
          by.appendChild(bi); by.appendChild(bn); b.appendChild(by);
        }
        inner.appendChild(b);
      } else if (d.kind === 'flip') {
        wrap.className += ' flipwrap' + (d.front ? ' pic' : '');
        var btn = el('button', 'flip' + (d.front ? ' pic' : ''));
        btn.type = 'button'; btn.tabIndex = -1;
        var fin = el('span', 'flip-in');
        var front = el('span', 'face front');
        var back = el('span', 'face back');
        if (d.front) {
          btn.style.aspectRatio = d.ar;
          var fi = el('img'); fi.src = 'assets/' + d.front; fi.alt = ''; fi.loading = 'lazy';
          var bk = el('img'); bk.src = 'assets/' + d.backImg; bk.alt = ''; bk.loading = 'lazy';
          front.appendChild(fi); back.appendChild(bk);
        } else {
          var logo = el('img'); logo.src = 'assets/logo.webp'; logo.alt = '';
          front.appendChild(logo);
          var to = el('span', 'card-to'); to.dataset.card = i + '.to';
          var q = el('span', 'card-q'); q.dataset.card = i + '.text';
          back.appendChild(to); back.appendChild(q);
        }
        fin.appendChild(front); fin.appendChild(back); btn.appendChild(fin);
        btn.addEventListener('click', function () { btn.classList.toggle('on'); });
        inner.appendChild(btn);
      }
      wrap.appendChild(inner);
      layer.appendChild(wrap);
    });
  }

  /* keeps every decoration inside its side gutter, so nothing sits on the form text */
  var wideMq = window.matchMedia('(min-width: 1100px)');
  function fitDecor() {
    var PAD = 34;
    $$('.sec').forEach(function (sec) {
      var col = $('.col', sec);
      var items = $$('.decor > .d', sec);
      items.forEach(function (n) { n.style.left = n.style.right = n.style.width = n.style.maxWidth = ''; });
      if (!wideMq.matches || !col || !items.length) return;
      var gutter = col.offsetLeft - PAD;
      items.forEach(function (n) {
        var left = n.classList.contains('l');
        var w = n.offsetWidth;
        var off = left ? n.offsetLeft : sec.clientWidth - n.offsetLeft - w;
        if (off + w <= gutter) return;
        var min = n.classList.contains('edge') ? Math.min(off, 0) : 8;
        var to = Math.max(min, Math.min(off, gutter - w));
        n.style[left ? 'left' : 'right'] = to + 'px';
        if (to + w > gutter) {
          var fit = Math.max(40, gutter - to) + 'px';
          if (n.classList.contains('bubble')) n.style.maxWidth = fit; else n.style.width = fit;
        }
      });
    });
  }
  var fitT;
  window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fitDecor, 120); });
  if (wideMq.addEventListener) wideMq.addEventListener('change', fitDecor);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDecor);

  function watchDecor() {
    var items = $$('.d');
    if (!('IntersectionObserver' in window) || reduced) { items.forEach(function (n) { n.classList.add('in'); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          var f = $('.flip', e.target);
          if (f && !f.dataset.auto) { f.dataset.auto = 1; setTimeout(function () { f.classList.add('on'); }, 900); }
          io.unobserve(e.target);
        });
      }, { rootMargin: '0px 0px -6% 0px' });
      items.forEach(function (n) { io.observe(n); });
    }
    if (reduced) return;
    var ticking = false;
    function move() {
      ticking = false;
      if (!wideMq.matches) return;
      var mid = window.innerHeight / 2;
      for (var i = 0; i < items.length; i++) {
        var r = items[i].getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
        var cur = parseFloat(items[i].dataset.p || 0);
        var p = (r.top - cur + r.height / 2 - mid) * items[i].dataset.speed;
        items[i].dataset.p = p;
        items[i].style.setProperty('--p', p.toFixed(1) + 'px');
      }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }

  /* ---------- repeaters ---------- */
  var REPS = {
    storytellers: { fields: [['name', 'q6.name', 'q6.name.ph'], ['about', 'q6.about', 'q6.about.ph']], ph2: { about: 'q6.about.ph2' } },
    questions: { fields: [['name', 'q7.name', 'q7.name.ph'], ['question', 'q7.question', 'q7.question.ph']] },
    family: { fields: [['name', 'q8.name', 'q8.name.ph'], ['relation', 'q8.relation', 'q8.relation.ph']], even: true }
  };
  function addRow(key, values, focus) {
    var box = $('[data-rep="' + key + '"]'), def = REPS[key];
    var rows = $('.rep-rows', box);
    var index = rows.children.length;
    var row = el('div', 'rep-row');
    var grid = el('div', 'row2');
    if (def.even) grid.style.gridTemplateColumns = '1fr 1fr';
    def.fields.forEach(function (f) {
      var lab = el('label', 'f');
      var sp = el('span', 'f-label'); sp.dataset.t = f[1];
      var inp = el('input'); inp.type = 'text'; inp.autocomplete = 'off';
      inp.dataset.k = f[0];
      inp.dataset.tp = index > 0 && def.ph2 && def.ph2[f[0]] ? def.ph2[f[0]] : (index > 0 && f[0] === 'name' ? f[1] : f[2]);
      if (values && values[f[0]]) inp.value = values[f[0]];
      lab.appendChild(sp); lab.appendChild(inp); grid.appendChild(lab);
    });
    row.appendChild(grid);
    if (index > 0) {
      var rm = el('button', 'rep-rm'); rm.type = 'button'; rm.dataset.ta = 'remove'; rm.appendChild(icon('x'));
      rm.addEventListener('click', function () { row.remove(); changed(); $('.add', box).focus(); });
      row.appendChild(rm);
    }
    rows.appendChild(row);
    applyText(row);
    if (focus) $('input', row).focus();
  }
  function buildReps() {
    Object.keys(REPS).forEach(function (key) {
      var box = $('[data-rep="' + key + '"]');
      box.appendChild(el('div', 'rep-rows'));
      var add = el('button', 'add'); add.type = 'button';
      add.appendChild(icon('plus'));
      var s = el('span'); s.dataset.t = 'add'; add.appendChild(s);
      add.addEventListener('click', function () { addRow(key, null, true); });
      box.appendChild(add);
      addRow(key);
    });
  }
  function readRep(key) {
    return $$('[data-rep="' + key + '"] .rep-row').map(function (row) {
      var o = {}, any = false;
      $$('input', row).forEach(function (i) { o[i.dataset.k] = i.value.trim(); if (o[i.dataset.k]) any = true; });
      return any ? o : null;
    }).filter(Boolean);
  }

  /* ---------- guest groups ---------- */
  var GROUPS = ['g1', 'g2', 'g3', 'g4', 'g5'];
  function syncGroups(focusNew) {
    GROUPS.forEach(function (g) {
      var on = form.elements[g].checked, f = $('.gname[data-for="' + g + '"]');
      var was = !f.hidden;
      f.hidden = !on;
      if (on && !was && focusNew === g) $('input', f).focus();
    });
  }
  GROUPS.forEach(function (g) { form.elements[g].addEventListener('change', function () { syncGroups(g); }); });

  /* ---------- calendar ---------- */
  var cal = $('#cal'), dateBtn = $('#dateBtn'), dateVal = $('#dateVal'), dateInput = form.elements.date;
  var view = new Date(); view.setDate(1);
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function parseIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function loc() { return lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'; }
  function renderDate() {
    if (dateInput.value) {
      dateVal.textContent = new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(parseIso(dateInput.value));
      dateVal.classList.remove('ph');
      delete dateVal.dataset.t;
    } else {
      dateVal.dataset.t = 'q3.date.ph';
      dateVal.textContent = t('q3.date.ph');
      dateVal.classList.add('ph');
    }
  }
  function renderCal() {
    cal.textContent = '';
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var head = el('div', 'cal-head');
    var prev = el('button', 'cal-nav prev'); prev.type = 'button'; prev.setAttribute('aria-label', t('cal.prev')); prev.appendChild(icon('chev'));
    var next = el('button', 'cal-nav next'); next.type = 'button'; next.setAttribute('aria-label', t('cal.next')); next.appendChild(icon('chev'));
    prev.disabled = view.getFullYear() === today.getFullYear() && view.getMonth() === today.getMonth();
    prev.addEventListener('click', function () { view.setMonth(view.getMonth() - 1); renderCal(); $('.cal-nav.prev', cal).focus(); });
    next.addEventListener('click', function () { view.setMonth(view.getMonth() + 1); renderCal(); $('.cal-nav.next', cal).focus(); });
    var title = el('div', 'cal-title', new Intl.DateTimeFormat(loc(), { month: 'long', year: 'numeric' }).format(view));
    title.setAttribute('aria-live', 'polite');
    head.appendChild(prev); head.appendChild(title); head.appendChild(next);
    cal.appendChild(head);
    var grid = el('div', 'cal-grid');
    var first = lang === 'ar' ? 6 : 0; // week starts Saturday in Egypt
    var dow = new Intl.DateTimeFormat(loc(), { weekday: lang === 'ar' ? 'short' : 'narrow' });
    for (var i = 0; i < 7; i++) grid.appendChild(el('div', 'cal-dow', dow.format(new Date(2023, 0, 1 + ((first + i) % 7)))));
    var lead = (view.getDay() - first + 7) % 7;
    for (var b = 0; b < lead; b++) grid.appendChild(el('span'));
    var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    var full = new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long' });
    for (var d = 1; d <= days; d++) {
      (function (day) {
        var date = new Date(view.getFullYear(), view.getMonth(), day);
        var btn = el('button', 'cal-day', String(day)); btn.type = 'button';
        btn.setAttribute('aria-label', full.format(date));
        if (date < today) btn.disabled = true;
        if (+date === +today) btn.classList.add('today');
        if (dateInput.value === iso(date)) { btn.classList.add('sel'); btn.setAttribute('aria-pressed', 'true'); }
        btn.addEventListener('click', function () { dateInput.value = iso(date); renderDate(); closeCal(); dateBtn.focus(); clearErr($('#q3')); changed(); });
        grid.appendChild(btn);
      })(d);
    }
    cal.appendChild(grid);
    if (dateInput.value) {
      var foot = el('div', 'cal-foot');
      var clr = el('button', 'link', t('cal.clear')); clr.type = 'button';
      clr.addEventListener('click', function () { dateInput.value = ''; renderDate(); closeCal(); dateBtn.focus(); changed(); });
      foot.appendChild(clr); cal.appendChild(foot);
    }
  }
  function openCal() {
    if (dateInput.value) { view = parseIso(dateInput.value); view.setDate(1); }
    renderCal();
    cal.hidden = false; dateBtn.setAttribute('aria-expanded', 'true');
  }
  function closeCal() { cal.hidden = true; dateBtn.setAttribute('aria-expanded', 'false'); }
  dateBtn.addEventListener('click', function () { cal.hidden ? openCal() : closeCal(); });
  document.addEventListener('pointerdown', function (e) { if (!cal.hidden && !$('#dateField').contains(e.target)) closeCal(); });

  /* ---------- photo uploads ---------- */
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var max = CFG.PHOTO_MAX_SIDE, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve({ type: 'image/jpeg', dataUrl: c.toDataURL('image/jpeg', 0.86) });
      };
      img.onerror = function () {
        // a format this browser cannot draw (some HEIC files): send it untouched
        URL.revokeObjectURL(url);
        if (file.size > 8 * 1024 * 1024) return reject(new Error('size'));
        var fr = new FileReader();
        fr.onload = function () { resolve({ type: file.type || 'application/octet-stream', dataUrl: fr.result, raw: true }); };
        fr.onerror = function () { reject(new Error('type')); };
        fr.readAsDataURL(file);
      };
      img.src = url;
    });
  }
  $$('.up').forEach(function (box) {
    var who = box.dataset.up, input = $('input', box), prev = $('.up-prev', box), bar = $('.up-bar', box), err = $('.err', box);
    function fail(key) { err.textContent = t(key); err.dataset.t = key; err.hidden = false; }
    function clear() {
      delete photos[who]; input.value = ''; prev.hidden = true; prev.removeAttribute('src'); bar.hidden = true;
      $('.up-empty', box).hidden = false; box.classList.remove('has'); changed();
    }
    function take(file) {
      err.hidden = true;
      if (!file) return;
      if (file.type && file.type.indexOf('image/') !== 0) return fail('q5.err.type');
      if (file.size > 12 * 1024 * 1024) return fail('q5.err.size');
      shrink(file).then(function (out) {
        photos[who] = { name: file.name, type: out.type, data: out.dataUrl.split(',')[1] };
        if (out.raw) { prev.hidden = true; } else { prev.src = out.dataUrl; prev.hidden = false; }
        $('.up-empty', box).hidden = !out.raw;
        $('.up-name', box).textContent = file.name;
        bar.hidden = false; box.classList.add('has'); changed();
      }).catch(function (e) { fail(e.message === 'size' ? 'q5.err.size' : 'q5.err.type'); });
    }
    input.addEventListener('change', function () { take(input.files[0]); });
    $('.up-rm', box).addEventListener('click', clear);
    ['dragenter', 'dragover'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.preventDefault(); box.classList.add('drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { box.addEventListener(ev, function (e) { e.preventDefault(); box.classList.remove('drag'); }); });
    box.addEventListener('drop', function (e) { take(e.dataTransfer.files[0]); });
    box._clear = clear;
  });

  /* ---------- tooltips ---------- */
  var tip = $('#tip'), tipBody = $('#tipBody'), tipArrow = $('#tipArrow');
  var tipFor = null, pinned = false, hideTimer = null, showTimer = null;
  function fillTip(key) {
    var d = TEXT[lang].tips[key];
    tipBody.textContent = '';
    if (d.bang) tipBody.appendChild(el('p', 'bang-line', d.bang));
    var dl = el('dl');
    [['why', 'tip.why'], ['use', 'tip.use'], ['ex', 'tip.ex']].forEach(function (p) {
      if (!d[p[0]]) return;
      var g = el('div', p[0]);
      g.appendChild(el('dt', null, t(p[1])));
      g.appendChild(el('dd', null, d[p[0]]));
      dl.appendChild(g);
    });
    if (d.bang) dl.style.marginTop = '10px';
    tipBody.appendChild(dl);
  }
  function placeTip(btn) {
    var r = btn.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, vw = document.documentElement.clientWidth;
    var left = Math.max(12, Math.min(vw - w - 12, r.left + r.width / 2 - w / 2));
    var below = r.bottom + 12 + h < window.innerHeight || r.top - 12 - h < 0;
    tip.classList.toggle('up', !below);
    tip.style.left = left + window.scrollX + 'px';
    tip.style.top = (below ? r.bottom + 12 : r.top - 12 - h) + window.scrollY + 'px';
    tipArrow.style.left = Math.max(14, Math.min(w - 26, r.left + r.width / 2 - left - 6)) + 'px';
    tip.style.transformOrigin = (r.left + r.width / 2 - left) + 'px ' + (below ? 'top' : 'bottom');
  }
  function openTip(btn, pin) {
    clearTimeout(hideTimer);
    if (tipFor && tipFor !== btn) tipFor.setAttribute('aria-expanded', 'false');
    tipFor = btn; pinned = !!pin;
    fillTip(btn.dataset.tip);
    tip.hidden = false;
    placeTip(btn);
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-describedby', 'tip');
    requestAnimationFrame(function () { tip.classList.add('on'); });
  }
  function closeTip(now) {
    clearTimeout(showTimer);
    if (!tipFor) return;
    tipFor.setAttribute('aria-expanded', 'false');
    tipFor.removeAttribute('aria-describedby');
    tipFor = null; pinned = false;
    tip.classList.remove('on');
    hideTimer = setTimeout(function () { tip.hidden = true; }, now ? 0 : 200);
  }
  function softClose() { if (!pinned) hideTimer = setTimeout(function () { closeTip(); }, 160); }
  $$('.tip-btn').forEach(function (btn) {
    btn.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(hideTimer);
      if (tipFor === btn) return;
      showTimer = setTimeout(function () { openTip(btn, false); }, 90);
    });
    btn.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(showTimer); softClose(); } });
    btn.addEventListener('click', function () {
      if (tipFor === btn && pinned) closeTip(); else openTip(btn, true);
    });
    btn.addEventListener('focus', function () { if (btn.matches(':focus-visible') && tipFor !== btn) openTip(btn, false); });
    btn.addEventListener('blur', function () { if (tipFor === btn && !pinned) closeTip(); });
  });
  tip.addEventListener('pointerenter', function () { clearTimeout(hideTimer); });
  tip.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') softClose(); });
  document.addEventListener('pointerdown', function (e) {
    if (tipFor && !tip.contains(e.target) && !e.target.closest('.tip-btn')) closeTip();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (tipFor) { var b = tipFor; closeTip(); b.focus(); }
    if (!cal.hidden) { closeCal(); dateBtn.focus(); }
  });
  window.addEventListener('resize', function () { if (tipFor) closeTip(true); });

  /* ---------- answers, draft, progress ---------- */
  var SIMPLE = ['groomName', 'brideName', 'groomNick', 'brideNick', 'date', 'venue', 'knownGroom', 'knownBride', 'avoid', 'letterGroom', 'letterBride', 'feedback'];
  function val(n) { return form.elements[n].value.trim(); }
  function collect() {
    var a = {};
    SIMPLE.forEach(function (n) { a[n] = val(n); });
    a.guests = {};
    GROUPS.forEach(function (g) { if (form.elements[g].checked) a.guests[g] = val(g + '_names'); });
    Object.keys(REPS).forEach(function (k) { a[k] = readRep(k); });
    return a;
  }
  function progress(a) {
    var done = [
      a.groomName && a.brideName, a.groomNick || a.brideNick, a.date && a.venue,
      Object.keys(a.guests).some(function (g) { return a.guests[g]; }),
      photos.groom || photos.bride, a.storytellers.length, a.questions.length, a.family.length,
      a.knownGroom || a.knownBride, a.avoid, a.letterGroom || a.letterBride
    ].filter(Boolean).length;
    var pct = Math.round(done / 11 * 100), bar = $('#progress');
    bar.firstElementChild.style.transform = 'scaleX(' + pct / 100 + ')';
    bar.setAttribute('aria-valuenow', pct);
  }
  var saveTimer = null;
  function changed() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      var a = collect();
      a._checked = GROUPS.filter(function (g) { return form.elements[g].checked; });
      store.set(DRAFT_KEY, JSON.stringify(a));
      progress(a);
    }, 250);
  }
  function restore() {
    var a; try { a = JSON.parse(store.get(DRAFT_KEY)); } catch (e) {}
    if (!a) return;
    SIMPLE.forEach(function (n) { if (a[n]) form.elements[n].value = a[n]; });
    (a._checked || []).forEach(function (g) { form.elements[g].checked = true; form.elements[g + '_names'].value = (a.guests && a.guests[g]) || ''; });
    Object.keys(REPS).forEach(function (k) {
      if (!a[k] || !a[k].length) return;
      $('[data-rep="' + k + '"] .rep-rows').textContent = '';
      a[k].forEach(function (row) { addRow(k, row); });
    });
  }
  form.addEventListener('input', function (e) { var q = e.target.closest('.q'); if (q) clearErr(q); changed(); });
  form.addEventListener('change', changed);

  /* ---------- validation and sending ---------- */
  function setErr(q, key) {
    var e = q.querySelector(':scope > .err');
    e.textContent = t(key); e.dataset.t = key; e.hidden = false; q.classList.add('bad');
  }
  function clearErr(q) {
    var e = q.querySelector(':scope > .err');
    if (e) { e.hidden = true; delete e.dataset.t; }
    q.classList.remove('bad');
  }
  function validate(a) {
    var first = null;
    function bad(id, key, focus) { setErr($('#' + id), key); if (!first) first = focus; }
    ['q1', 'q3', 'q4'].forEach(function (id) { clearErr($('#' + id)); });
    if (!a.groomName || !a.brideName) bad('q1', 'q1.err', form.elements[a.groomName ? 'brideName' : 'groomName']);
    if (!a.date) bad('q3', 'q3.err.date', dateBtn);
    else if (!a.venue) bad('q3', 'q3.err.venue', form.elements.venue);
    var groups = Object.keys(a.guests);
    if (!groups.length || !groups.some(function (g) { return a.guests[g]; })) {
      bad('q4', 'q4.err', groups.length ? form.elements[groups[0] + '_names'] : form.elements.g1);
    }
    return first;
  }
  var submitBtn = $('#submitBtn'), formMsg = $('#formMsg'), sendId = null;
  function msg(key) { formMsg.textContent = t(key); formMsg.dataset.t = key; formMsg.hidden = false; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitBtn.disabled) return;
    formMsg.hidden = true;
    var a = collect();
    var first = validate(a);
    if (first) {
      msg('submit.fix');
      first.closest('.q').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () { first.focus({ preventScroll: true }); }, reduced ? 0 : 450);
      return;
    }
    sendId = sendId || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    var payload = { id: sendId, submittedAt: new Date().toISOString(), lang: lang, answers: a, photos: photos };
    submitBtn.disabled = true; submitBtn.classList.add('busy');
    $('.submit-label', submitBtn).dataset.t = 'submitting'; $('.submit-label', submitBtn).textContent = t('submitting');
    send(payload).then(function (preview) {
      store.del(DRAFT_KEY);
      form.hidden = true; $('.hero').hidden = true;
      $('#previewNote').hidden = !preview;
      var done = $('#done'); done.hidden = false;
      window.scrollTo(0, 0); done.focus({ preventScroll: true });
      $('#progress').firstElementChild.style.transform = 'scaleX(1)';
    }).catch(function () {
      msg('submit.fail');
    }).then(function () {
      submitBtn.disabled = false; submitBtn.classList.remove('busy');
      $('.submit-label', submitBtn).dataset.t = 'submit'; $('.submit-label', submitBtn).textContent = t('submit');
    });
  });
  function send(payload) {
    if (form.elements.website.value) return Promise.resolve(false); // filled by bots only
    if (!CFG.SUBMIT_URL) {
      var slim = { id: payload.id, submittedAt: payload.submittedAt, lang: payload.lang, answers: payload.answers, photos: Object.keys(payload.photos) };
      var all = []; try { all = JSON.parse(store.get('wp_form_preview_submissions')) || []; } catch (e) {}
      all.push(slim); store.set('wp_form_preview_submissions', JSON.stringify(all));
      return new Promise(function (r) { setTimeout(function () { r(true); }, 700); });
    }
    // text/plain keeps this a "simple" request, which Apps Script web apps accept without a preflight
    return fetch(CFG.SUBMIT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
      .then(function (res) { if (!res.ok) throw new Error('http ' + res.status); return res.json(); })
      .then(function (out) { if (!out || !out.ok) throw new Error('rejected'); return false; });
  }
  $('#againBtn').addEventListener('click', function () {
    form.reset(); sendId = null;
    $$('.up').forEach(function (b) { b._clear(); });
    Object.keys(REPS).forEach(function (k) { $('[data-rep="' + k + '"] .rep-rows').textContent = ''; addRow(k); });
    syncGroups(); renderDate();
    $('#done').hidden = true; form.hidden = false; $('.hero').hidden = false;
    store.del(DRAFT_KEY); progress(collect());
    window.scrollTo(0, 0);
  });

  /* ---------- reveal on scroll ---------- */
  function watchForm() {
    var items = $$('.sec-title, .q, .submit');
    if (!('IntersectionObserver' in window) || reduced) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (n) { n.classList.add('rv'); io.observe(n); });
  }

  /* ---------- start ---------- */
  buildDecor();
  buildReps();
  restore();
  syncGroups();
  setLang(lang);
  progress(collect());
  watchForm();
  watchDecor();
})();
