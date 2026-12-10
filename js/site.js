/* Chinmay Kumar portfolio. Page behaviour. */
(function () {
  var root = document.documentElement;
  var anim = root.classList.contains('anim');
  function $(id) { return document.getElementById(id); }
  function all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }

  /* Headlines: wrap each word so it can be wiped in like plotter lettering */
  all('[data-split]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span'), n = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--i', i); n.textContent = w; s.appendChild(n);
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* First visit in a session: a one-second title card, then the sheet */
  var introWait = 0;
  if (root.classList.contains('intro')) {
    introWait = 1000;
    var ioc = $('ioc'), i0 = performance.now();
    (function f(ts) {
      var p = Math.min(1, (ts - i0) / 750);
      ioc.textContent = ('00' + Math.round(p * 100)).slice(-3);
      if (p < 1) requestAnimationFrame(f); else setTimeout(function () { root.classList.remove('intro'); }, 800);
    })(i0);
  }

  /* Lists and tables: number the rows so they can arrive in order */
  all('[data-rows]').forEach(function (c) {
    all(c.dataset.rows || ':scope > *', c).forEach(function (el, i) {
      var tr = el.closest('tr');
      el.classList.add('rw'); el.style.setProperty('--k', tr ? tr.rowIndex - 1 : i);
    });
  });

  /* Numbers in Table 1 run up when the strip arrives */
  function countUp(el) {
    var end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = null;
    (function f(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / 1300), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + (end * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(f);
    })(performance.now());
  }
  if (anim) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target); e.target.classList.add('in');
        all('[data-count]', e.target).forEach(countUp);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    var started = false, start = function () { if (started) return; started = true; setTimeout(function () { all('[data-in]').forEach(function (el) { io.observe(el); }); }, introWait); };
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(start); setTimeout(start, 900); } else start();
  }

  /* Rows that open: experience and the smaller projects */
  function setOpen(li, open) {
    li.classList.toggle('open', open);
    var b = li.querySelector('button.ah'); if (b) b.setAttribute('aria-expanded', String(open));
    var un = li.id ? document.querySelector('.pfd .unit[data-go="' + li.id + '"]') : null; if (un) un.classList.toggle('sel', open);
    all('.shot', li).forEach(function (f) { f.classList.remove('in'); if (open) setTimeout(function () { f.classList.add('in'); }, 200); });
  }
  all('.acc > li').forEach(function (li) {
    var b = li.querySelector('button.ah'); if (!b) return;
    setOpen(li, li.hasAttribute('data-open'));
    b.addEventListener('click', function () { setOpen(li, !li.classList.contains('open')); });
  });
  all('[data-all]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var rows = all('#' + btn.dataset.all + ' > li').filter(function (li) { return li.querySelector('button.ah'); });
      var openAll = rows.some(function (li) { return !li.classList.contains('open'); });
      rows.forEach(function (li) { setOpen(li, openAll); });
      btn.textContent = openAll ? 'Close all rows' : 'Open all rows';
    });
  });

  /* Role picker: mark what matters for one kind of role, dim the rest */
  var ROLES = {
    all: { name: 'Everything', cta: ['See projects', '#projects'], start: '' },
    data: { name: 'Data', cta: ['See the forecast project', '#projects'], start: '#projects',
      say: 'For data roles, start with the lead-time tool I built on SAP data at ChampionX and the power price forecast.' },
    ai: { name: 'AI and LLM evaluation', cta: ['See the sample task', '#task'], start: '#now',
      say: 'For AI roles, start with the evaluation tasks I write at Outlier and the sample task you can replay.' },
    web: { name: 'Full-stack', cta: ['See what I built', '#more'], start: '#projects',
      say: 'For full-stack roles, start with onlinemandi (600+ users), DigiBoard and BubbleTalk.' }
  };
  var fit = $('fit'), fitBtns = all('button', fit), ind = fit.querySelector('.ind');
  function has(el, r) { return (el.getAttribute('data-r') || '').split(' ').indexOf(r) >= 0; }
  function moveInd() {
    var b = fit.querySelector('[aria-pressed="true"]'); if (!b) return;
    ind.style.transform = 'translate(' + b.offsetLeft + 'px,' + b.offsetTop + 'px)';
    ind.style.width = b.offsetWidth + 'px'; ind.style.height = b.offsetHeight + 'px';
  }
  function tally(sel, r) { var a = all(sel); return a.filter(function (el) { return has(el, r); }).length + ' of ' + a.length; }
  function setRole(r) {
    var R = ROLES[r];
    if (r === 'all') root.removeAttribute('data-role'); else root.setAttribute('data-role', r);
    fitBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.role === r)); });
    moveInd();
    all('.pfd .unit').forEach(function (u) { var li = $(u.dataset.go); u.classList.toggle('off', r !== 'all' && !!li && li.hasAttribute('data-r') && !has(li, r)); });
    ['jobs', 'more'].forEach(function (id) {
      all('#' + id + ' > li').forEach(function (li) {
        if (!li.querySelector('button.ah')) return;
        setOpen(li, r === 'all' ? li.hasAttribute('data-open') : has(li, r));
      });
    });
    all('[data-all]').forEach(function (b) { b.textContent = 'Open all rows'; });
    var cta = $('cta'); cta.textContent = R.cta[0]; cta.setAttribute('href', R.cta[1]);
    all('.idx li').forEach(function (li) { li.classList.toggle('st', !!R.start && li.dataset.idx === R.start); });
    $('viewn').textContent = R.name;
    var note = $('fit-n');
    if (r === 'all') note.textContent = 'Showing everything.';
    else {
      note.textContent = '';
      var b = document.createElement('b'); b.textContent = R.say; note.appendChild(b);
      note.appendChild(document.createTextNode(' Marked below: ' + tally('.nums > div', r) + ' numbers, ' + tally('#jobs > li[data-r]', r) + ' jobs, ' + tally('[data-pj]', r) + ' projects. The rest is dimmed, not removed.'));
    }
    if (anim && note.animate) note.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.19,1,.22,1)' });
  }
  fitBtns.forEach(function (b) { b.addEventListener('click', function () { setRole(b.dataset.role); }); });
  moveInd(); addEventListener('resize', moveInd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInd);

  /* Paper or blueprint */
  var tgl = $('theme');
  function isDark() { return root.getAttribute('data-sheet') === 'blue'; }
  function label() { tgl.textContent = isDark() ? 'Light' : 'Dark'; }
  label();
  tgl.addEventListener('click', function () {
    var next = isDark() ? 'white' : 'blue';
    var apply = function () { if (next === 'blue') root.setAttribute('data-sheet', 'blue'); else root.removeAttribute('data-sheet'); try { localStorage.setItem('ck-paper', next); } catch (err) {} label(); };
    if (!document.startViewTransition || !anim) { apply(); return; }
    var r = tgl.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    try {
      document.startViewTransition(apply).ready.then(function () {
        root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 700, easing: 'cubic-bezier(.65,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    } catch (err) { apply(); }
  });

  /* Clock: the time where Chinmay is */
  function tick() {
    try { $('clock').textContent = 'India ' + new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (e) {}
  }
  tick(); setInterval(tick, 20000);

  /* Sample task: scores build up call by call */
  var task = $('task');
  var KEYS = ['tools', 'query', 'plan', 'answer'], W = { tools: 25, query: 25, plan: 20, answer: 30 };
  var VERDICT = { ref: 'Full marks. This is the run I would record as the reference.', fail: 'Wrong total, no commit found, no ticket filed.' };
  var tabs = all('[role="tab"]', task), panels = { ref: $('run-ref'), fail: $('run-fail') }, rack = all('.tool', task);
  var current = 'ref', timers = [];
  function paint(score, done) {
    var total = 0;
    KEYS.forEach(function (k) {
      var row = task.querySelector('.rub [data-key="' + k + '"]');
      row.querySelector('dd').textContent = score[k] + '/' + W[k];
      row.querySelector('.fill').style.width = (score[k] / W[k] * 100) + '%';
      row.classList.toggle('low', done && score[k] < W[k]);
      total += score[k];
    });
    $('total').textContent = total;
  }
  function land(step, score, flash) {
    step.classList.add('on');
    step.dataset.gain.split(',').forEach(function (g, i) { score[KEYS[i]] += +g; });
    rack.forEach(function (t) {
      t.classList.remove('hot');
      if (t.dataset.tool !== step.dataset.tool) return;
      var em = t.querySelector('em'); em.textContent = (parseInt(em.textContent, 10) || 0) + (+step.dataset.n || 1);
      if (flash) t.classList.add('hot');
    });
  }
  function show(which, play) {
    timers.forEach(clearTimeout); timers = [];
    current = which;
    tabs.forEach(function (t) { var on = t.dataset.run === which; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== which; });
    var steps = all('.step', panels[which]), score = { tools: 0, query: 0, plan: 0, answer: 0 };
    steps.forEach(function (s) { s.classList.remove('on'); });
    rack.forEach(function (t) { t.classList.remove('hot'); t.querySelector('em').textContent = ''; });
    if (!play || !anim) {
      task.classList.remove('playing');
      steps.forEach(function (s) { land(s, score, false); });
      paint(score, true); $('verdict').textContent = VERDICT[which];
      return;
    }
    task.classList.add('playing');
    paint(score, false); $('verdict').textContent = 'Running the calls...';
    steps.forEach(function (s, i) { timers.push(setTimeout(function () { land(s, score, true); paint(score, false); }, 350 + i * 500)); });
    timers.push(setTimeout(function () {
      task.classList.remove('playing'); rack.forEach(function (t) { t.classList.remove('hot'); });
      paint(score, true); $('verdict').textContent = VERDICT[which];
    }, 350 + steps.length * 500 + 250));
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { show(t.dataset.run, true); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var o = tabs[(tabs.indexOf(t) + 1) % tabs.length]; o.focus(); show(o.dataset.run, true);
    });
  });
  $('replay').addEventListener('click', function () { show(current, true); });
  show('ref', false);
  if (anim) {
    var once = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { once.disconnect(); show('ref', true); }
    }, { threshold: 0.35 });
    once.observe(task);
  }

  /* Process flow diagram: pick a unit, open that row */
  function goTo(id) {
    var el = $(id); if (!el) return;
    if (el.matches('.acc > li')) setOpen(el, true);
    setTimeout(function () {
      el.scrollIntoView({ behavior: anim ? 'smooth' : 'auto', block: id === 'contact' ? 'start' : 'center' });
      if (el.matches('.acc > li')) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    }, el.matches('.acc > li') ? 120 : 0);
  }
  var pf = $('pfd'), ps = pf.parentNode, units = all('.pfd .unit'), pipes = all('.pfd .pipe'), heads = all('.pfd .head-a path');
  var pinned = '', shown = null, dragged = false;
  function readout(id) {
    if (id === shown) return; shown = id;
    $('rd').classList.toggle('show', !!id); if (!id) return;
    var t = 'PRODUCT', r = 'Next role', co = 'Data, AI evaluation or full-stack', h = 'Open to work, in India or abroad. This one goes to Contact.', w = 'From now';
    if (id !== 'contact') {
      var a = $(id).querySelector('.ah'), rr = a.querySelector('.r');
      t = a.querySelector('.tag').textContent; r = rr.firstChild.textContent; co = rr.querySelector('i').textContent;
      h = a.querySelector('.hl').textContent; w = a.querySelector('.when').textContent;
    }
    $('rd-t').textContent = t; $('rd-h').textContent = h; $('rd-w').textContent = w;
    var R = $('rd-r'), i = document.createElement('i'); R.textContent = r; i.textContent = co; R.appendChild(i);
    if (anim && R.animate) [R, $('rd-h')].forEach(function (el, k) {
      el.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: k * 50, easing: 'cubic-bezier(.19,1,.22,1)', fill: 'backwards' });
    });
  }
  function light(n) { pipes.forEach(function (p, i) { p.classList.toggle('lit', i < n); }); heads.forEach(function (p, i) { p.classList.toggle('lit', i < n); }); }
  units.forEach(function (u, n) {
    function on() { readout(u.dataset.go); light(n); }
    function off() { readout(pinned); light(0); }
    u.addEventListener('pointerenter', on); u.addEventListener('focus', on);
    u.addEventListener('pointerleave', off); u.addEventListener('blur', off);
    u.addEventListener('click', function () { if (dragged) return; readout(u.dataset.go); goTo(u.dataset.go); });
    u.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goTo(u.dataset.go); } });
  });
  readout(pinned);
  /* When the diagram is wider than the sheet: fade the cut edge, and let the mouse drag it */
  function edges() {
    var max = pf.scrollWidth - pf.clientWidth, over = max > 4;
    ps.classList.toggle('more-r', over && pf.scrollLeft < max - 4); ps.classList.toggle('more-l', over && pf.scrollLeft > 4);
    pf.classList.toggle('pan', over); $('pfd-hint').hidden = !over;
  }
  pf.addEventListener('scroll', edges, { passive: true }); addEventListener('resize', edges); edges();
  pf.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || !pf.classList.contains('pan')) return;
    var x0 = e.clientX, s0 = pf.scrollLeft; dragged = false;
    function mv(ev) { var dx = ev.clientX - x0; if (Math.abs(dx) > 5) dragged = true; pf.scrollLeft = s0 - dx; }
    function up() { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setTimeout(function () { dragged = false; }, 0); }
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  if (anim) {
    var NS = 'http://www.w3.org/2000/svg';
    [0, 5.5].forEach(function (delay) {
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', '4.5'); c.setAttribute('fill', 'var(--blue)');
      var m = document.createElementNS(NS, 'animateMotion'); m.setAttribute('dur', '11s'); m.setAttribute('begin', delay + 's'); m.setAttribute('repeatCount', 'indefinite'); m.setAttribute('path', $('pk').getAttribute('data-path'));
      c.appendChild(m); $('pk').appendChild(c);
    });
  }

  /* Bottom strip: which sheet, where the cursor is, how far down */
  var zones = all('[data-zone]'), navA = all('.top nav a'), ticking = false, lastZone = '', navInd = document.querySelector('.nav-ind');
  function markNav() {
    var a = document.querySelector('.top nav a.on'); if (!a) { navInd.style.width = '0'; return; }
    navInd.style.transform = 'translateX(' + a.offsetLeft + 'px)'; navInd.style.width = a.offsetWidth + 'px';
  }
  function pad(n) { n = Math.max(0, Math.round(n)); return ('0000' + n).slice(-4); }
  function onScroll() {
    ticking = false;
    var max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    $('fillbar').style.transform = 'scaleX(' + p + ')';
    $('pct').textContent = Math.round(p * 100) + '%';
    var mid = innerHeight * 0.4, cur = zones[0];
    zones.forEach(function (z) { if (z.getBoundingClientRect().top <= mid) cur = z; });
    $('zone').textContent = cur.dataset.zone; $('sheetn').textContent = cur.dataset.sheet;
    var hid = '#' + (cur.id || 'top');
    navA.forEach(function (a) { var on = a.getAttribute('href') === hid; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (hid !== lastZone) {
      lastZone = hid; markNav();
      var he = $('here'), n = document.createElement('b'); he.textContent = cur.dataset.zone; n.textContent = cur.dataset.sheet + '/6'; he.insertBefore(n, he.firstChild);
      if (anim && he.animate) he.animate([{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'cubic-bezier(.19,1,.22,1)' });
    }
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); addEventListener('resize', markNav);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(markNav);
  addEventListener('pointermove', function (e) { $('cx').textContent = pad(e.clientX); $('cy').textContent = pad(e.clientY + scrollY); }, { passive: true });

  /* The line of roles above Contact slides sideways as the page scrolls */
  var band = $('band');
  function slide() {
    if (!anim) return;
    var r = band.parentNode.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -50 || r.top > vh + 50) return;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    band.style.transform = 'translate3d(' + (-p * Math.max(0, band.scrollWidth - innerWidth * 0.55)) + 'px,0,0)';
  }
  addEventListener('scroll', slide, { passive: true }); addEventListener('resize', slide);
  onScroll(); slide();

  /* Email address: letters hop in turn on hover */
  var addr = $('addr'), chars = addr.textContent.split('');
  addr.textContent = '';
  chars.forEach(function (c, i) { var sp = document.createElement('span'); sp.className = 'ch'; sp.style.setProperty('--i', i); sp.textContent = c; addr.appendChild(sp); });

  /* Mouse only: buttons lean toward the cursor, the photo tilts, a ring follows and names what a click does */
  if (anim && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    all('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    var me = document.querySelector('.me');
    me.addEventListener('pointermove', function (e) {
      var r = me.getBoundingClientRect();
      me.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(1) + 'deg');
      me.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 16).toFixed(1) + 'deg');
    });
    me.addEventListener('pointerleave', function () { me.style.removeProperty('--rx'); me.style.removeProperty('--ry'); });

    var ptr = $('ptr'), ring = ptr.lastChild, pv = $('pv'), pvi = $('pvi');
    var tx = 0, ty = 0, px = 0, py = 0, qx = 0, qy = 0, running = false, shotLi = null;
    function frame() {
      px += (tx - px) * 0.24; py += (ty - py) * 0.24;
      ptr.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      var gx = Math.min(innerWidth - 396, tx + 26), gy = ty - 274 < 64 ? ty + 104 : ty - 274;
      var vx = gx - qx; qx += vx * 0.13; qy += (gy - qy) * 0.13;
      pv.style.transform = 'translate3d(' + qx.toFixed(1) + 'px,' + qy.toFixed(1) + 'px,0) rotate(' + Math.max(-7, Math.min(7, vx * 0.05)).toFixed(2) + 'deg)';
      if (Math.abs(tx - px) + Math.abs(ty - py) + Math.abs(gx - qx) + Math.abs(gy - qy) > 0.3) requestAnimationFrame(frame); else running = false;
    }
    function look(t) {
      var row = t.closest ? t.closest('button.ah') : null, unit = t.closest ? t.closest('.pfd .unit') : null;
      var link = t.closest ? t.closest('a,button,[role="tab"]') : null, word = '';
      if (unit) link = unit;
      if (row) word = row.parentNode.classList.contains('open') ? 'Close' : 'Open';
      else if (link && link.id === 'addr') word = 'Write';
      else if (link && link.id === 'copy') word = 'Copy';
      ring.textContent = word;
      ptr.classList.toggle('big', !!word);
      ptr.classList.toggle('lnk', !word && !!link);
      var li = row && row.parentNode.hasAttribute('data-shot') && !row.parentNode.classList.contains('open') ? row.parentNode : null;
      if (li !== shotLi) {
        shotLi = li;
        if (li) { pvi.src = li.querySelector('.shot img').src; pv.classList.add('on'); } else pv.classList.remove('on');
      }
    }
    addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!ptr.classList.contains('on')) { px = tx; py = ty; qx = tx + 26; qy = ty - 274; ptr.classList.add('on'); }
      look(e.target);
      if (!running) { running = true; requestAnimationFrame(frame); }
    }, { passive: true });
    addEventListener('click', function (e) { look(e.target); });
    addEventListener('pointerdown', function () { ptr.classList.add('down'); });
    addEventListener('pointerup', function () { ptr.classList.remove('down'); });
    document.documentElement.addEventListener('pointerleave', function () { ptr.classList.remove('on'); pv.classList.remove('on'); shotLi = null; });
  }

  /* Copy the email address */
  $('copy').addEventListener('click', function () {
    var note = $('copied'), btn = this;
    function clear() { btn.textContent = 'Copy'; note.textContent = ''; note.classList.remove('ok'); }
    function done() { btn.textContent = 'Copied'; note.classList.add('ok'); note.textContent = 'Copied'; clearTimeout(btn._t); btn._t = setTimeout(clear, 2000); }
    function fail() { note.classList.remove('ok'); note.textContent = 'Could not copy. Select the address instead.'; clearTimeout(btn._t); btn._t = setTimeout(clear, 5000); }
    try { navigator.clipboard.writeText($('addr').textContent).then(done, fail); } catch (e) { fail(); }
  });
})();
