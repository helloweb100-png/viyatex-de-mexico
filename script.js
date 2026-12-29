/* ==========================================================================
   VIYATEX DE MÉXICO · «El jardín que se despliega»
   JS vanilla: cargador, revelados con respaldo, motor de scroll, partículas,
   flor 3D, método horizontal, imagen que se abre, WhatsApp.
   ========================================================================== */

/* ÚNICO lugar del número de WhatsApp (10 dígitos; se antepone 52). Vacío = se oculta todo lo de WhatsApp. */
const WHATSAPP_NUMBER = "5642974992";

(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var safe = function (fn) { try { fn(); } catch (e) { if (window.console) console.warn('[viyatex]', e); } };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  root.classList.add('sjs');

  /* ---------------------------------------------------------------- WhatsApp */
  var WA = String(WHATSAPP_NUMBER || '').replace(/\D/g, '');
  var waLink = function (msg) {
    var n = WA.length === 10 ? '52' + WA : WA;
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg);
  };
  safe(function () {
    if (!WA) {
      root.classList.add('no-wa');
      $$('.wa-fallback').forEach(function (e) { e.hidden = false; });
    } else {
      $$('[data-wa]').forEach(function (a) {
        a.href = waLink(a.getAttribute('data-wa'));
        a.target = '_blank';
        a.rel = 'noopener';
      });
    }
  });

  /* ---------------------------------------------------------------- Revelados */
  var pending = [];
  var revealStarted = false;
  var io = null;

  function show(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    setTimeout(function () { el.classList.add('rv-done'); }, 2200);
  }
  function sweep() {
    if (!revealStarted) return;
    var vh = window.innerHeight;
    pending = pending.filter(function (el) {
      if (el.classList.contains('is-in')) return false;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) { show(el); return false; }
      return true;
    });
  }
  function startReveals() {
    if (revealStarted) return;
    revealStarted = true;
    var els = $$('[data-reveal],[data-lines]');
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach(show);
    } else {
      pending = els.slice();
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      els.forEach(function (el) { io.observe(el); });
      sweep();
      setTimeout(sweep, 2000);
    }
    requestAnimationFrame(update);
  }

  /* ---------------------------------------------------------------- Cargador */
  var loader = $('#loader');
  var loaded = document.readyState === 'complete';
  window.addEventListener('load', function () { loaded = true; });
  var finished = false;
  var t0 = performance.now();

  function finishLoader() {
    if (finished) return;
    finished = true;
    var bar = $('#loaderBar'), pct = $('#loaderPct');
    if (bar) bar.style.transform = 'scaleX(1)';
    if (pct) pct.textContent = '100';
    if (loader) loader.classList.add('out');
    setTimeout(function () { root.classList.add('hero-go'); }, 350);
    setTimeout(function () {
      if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
      startReveals();
    }, 750);
    setTimeout(showFab, 1200 + 750);
  }
  function loaderTick(now) {
    if (finished) return;
    var el = now - t0;
    var minT = reduce ? 500 : 1500;
    var p = clamp(el / minT);
    var bar = $('#loaderBar'), pct = $('#loaderPct');
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (pct) pct.textContent = String(Math.round(p * (p < 1 ? 99 : 100)));
    if (p >= 1 && (loaded || el >= 2000)) { finishLoader(); return; }
    requestAnimationFrame(loaderTick);
  }
  if (loader) {
    requestAnimationFrame(loaderTick);
    setTimeout(finishLoader, 2200);
  } else {
    finishLoader();
  }
  setTimeout(function () { root.classList.add('hero-go'); }, 3200);
  setTimeout(function () { startReveals(); }, 3400);

  /* ---------------------------------------------------------------- Referencias */
  var header = $('#header');
  var progI = $('#progress');
  var hero = $('#inicio');
  var heroFlor = $('#heroFlor');
  var marq = $('#cinta');
  var mani = $('#manifiesto');
  var maniP = $('#maniP');
  var cards = $$('[data-stack]');
  var metodo = $('#metodo');
  var pista = $('#pista');
  var panels = $$('.panel');
  var expand = $('#regenerativa');
  var marco = $('#marco');
  var expTxt = $('#expTxt');
  var footWord = $('#footWord');
  var parallaxEls = $$('[data-speed]');
  var words = [];
  var lastWords = -1;

  /* ---------------------------------------------------------------- Manifiesto: palabras */
  safe(function () {
    if (!maniP) return;
    var nodes = Array.prototype.slice.call(maniP.childNodes);
    nodes.forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (tok) {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
          var s = document.createElement('span');
          s.className = 'mw';
          s.textContent = tok;
          frag.appendChild(s);
          words.push(s);
        });
        maniP.replaceChild(frag, n);
      } else if (n.nodeType === 1) {
        n.classList.add('mw');
        words.push(n);
      }
    });
    if (reduce) words.forEach(function (w) { w.style.opacity = 1; });
  });

  /* ---------------------------------------------------------------- Método: layout */
  var trackW = 0;
  var vine = $('.vine');
  var vineBg = $('.vine__bg');
  var vineFg = $('#vineP');

  function buildVine() {
    if (!vine || !pista) return;
    var W = pista.scrollWidth;
    var xs = [0];
    panels.forEach(function (p) { xs.push(p.offsetLeft + p.offsetWidth / 2); });
    xs.push(W);
    var d = 'M0 40';
    for (var i = 0; i < xs.length - 1; i++) {
      var a = xs[i], b = xs[i + 1], w = b - a;
      var cy = (i % 2 === 0) ? 2 : 78;
      d += ' C' + (a + w * 0.3).toFixed(1) + ' ' + cy + ' ' + (b - w * 0.3).toFixed(1) + ' ' + cy + ' ' + b.toFixed(1) + ' 40';
    }
    vine.setAttribute('viewBox', '0 0 ' + W + ' 80');
    vine.setAttribute('preserveAspectRatio', 'xMinYMid meet');
    if (vineBg) { vineBg.removeAttribute('vector-effect'); vineBg.setAttribute('d', d); }
    if (vineFg) { vineFg.removeAttribute('vector-effect'); vineFg.setAttribute('d', d); }
  }
  function layoutMetodo() {
    if (!metodo || !pista) return;
    if (window.innerWidth >= 1024 && !reduce) {
      pista.style.transform = '';
      metodo.style.height = '';
      trackW = pista.scrollWidth;
      var extra = Math.max(0, trackW - window.innerWidth);
      metodo.style.height = (window.innerHeight + extra) + 'px';
      buildVine();
    } else {
      metodo.style.height = '';
      pista.style.transform = '';
      trackW = 0;
      if (window.innerWidth >= 1024) buildVine();
    }
  }

  /* ---------------------------------------------------------------- Motor de scroll */
  var lastY = window.scrollY;
  var ticking = false;
  var scrollVel = 0;
  var menuOpen = false;

  function setVar(el, k, v) { if (el) el.style.setProperty(k, v); }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, vw = window.innerWidth;
    var dy = y - lastY;
    lastY = y;
    scrollVel = dy;

    /* progreso de lectura */
    safe(function () {
      var max = root.scrollHeight - vh;
      if (progI) progI.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0) + ')';
    });

    /* header que se oculta al bajar */
    safe(function () {
      if (!header) return;
      if (y > 200 && dy > 4 && !menuOpen) { header.classList.add('hide'); document.body.classList.add('hdr-hide'); }
      else if (dy < -4 || y <= 200) { header.classList.remove('hide'); document.body.classList.remove('hdr-hide'); }
    });

    if (!reduce) {
      /* hero */
      safe(function () {
        if (!hero) return;
        var hh = hero.offsetHeight;
        if (y < hh * 1.1) setVar(hero, '--hp', clamp(y / (hh * 0.9)).toFixed(4));
      });

      /* manifiesto */
      safe(function () {
        if (!mani || !maniP) return;
        var r = mani.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var p;
        if (vw >= 960) {
          p = clamp(-r.top / (r.height - vh));
        } else {
          var pr = maniP.getBoundingClientRect();
          p = clamp((vh * 0.85 - pr.top) / (pr.height + vh * 0.3));
        }
        setVar(mani, '--p', p.toFixed(4));
        var N = words.length;
        var x = p * 1.15 * N;
        var key = Math.round(x * 10);
        if (key !== lastWords) {
          lastWords = key;
          for (var i = 0; i < N; i++) {
            words[i].style.opacity = (0.16 + 0.84 * clamp((x - i) / 4)).toFixed(3);
          }
        }
      });

      /* tarjetas apiladas */
      safe(function () {
        cards.forEach(function (c, i) {
          var next = cards[i + 1];
          if (!next) return;
          if (window.getComputedStyle(c).position !== 'sticky') { c.style.transform = ''; c.style.filter = ''; return; }
          var cr = c.getBoundingClientRect();
          if (cr.bottom < -50 || cr.top > vh) return;
          var nr = next.getBoundingClientRect();
          var h = c.offsetHeight;
          var d = nr.top - cr.top;
          var p = clamp(1 - (d - 14) / Math.max(1, h - 14));
          if (p <= 0.001) { c.style.transform = ''; c.style.filter = ''; }
          else {
            c.style.transform = 'scale(' + (1 - 0.05 * p).toFixed(4) + ')';
            c.style.filter = 'brightness(' + (1 - 0.22 * p).toFixed(3) + ')';
          }
        });
      });

      /* parallax */
      safe(function () {
        parallaxEls.forEach(function (el) {
          var par = el.parentElement;
          var r = par.getBoundingClientRect();
          if (r.bottom < -120 || r.top > vh + 120) return;
          var sp = parseFloat(el.getAttribute('data-speed')) || 0;
          var off = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
          var ty = off * -sp * 40;
          var t = 'translate3d(0,' + ty.toFixed(1) + 'px,0)';
          if (el.hasAttribute('data-zoom')) {
            var k = clamp((vh - r.top) / (vh + r.height));
            t += ' scale(' + (1.15 - 0.15 * k).toFixed(3) + ')';
          }
          el.style.transform = t;
        });
      });
    }

    /* método */
    safe(function () {
      if (!metodo || !pista) return;
      var r = metodo.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      if (vw >= 1024 && !reduce) {
        var span = Math.max(1, metodo.offsetHeight - vh);
        var p = clamp(-r.top / span);
        var tx = -p * Math.max(0, trackW - vw);
        pista.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
        var pr = pista.getBoundingClientRect();
        setVar(pista, '--vp', clamp((vw * 0.78 - pr.left) / Math.max(1, trackW)).toFixed(4));
        panels.forEach(function (pn) {
          var b = pn.getBoundingClientRect();
          pn.classList.toggle('on', b.left + b.width / 2 < vw * 0.74);
        });
      } else {
        var lr = pista.getBoundingClientRect();
        setVar(pista, '--vp', clamp((vh * 0.7 - lr.top) / Math.max(1, lr.height)).toFixed(4));
        panels.forEach(function (pn) {
          var b = pn.getBoundingClientRect();
          pn.classList.toggle('on', b.top < vh * 0.7);
        });
      }
    });

    /* imagen que se abre */
    safe(function () {
      if (!expand || !marco || reduce) { if (expTxt) expTxt.style.setProperty('--t', 1); return; }
      var r = expand.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var p = clamp(-r.top / Math.max(1, r.height - vh));
      var q = ease(clamp(p / 0.6));
      var mob = vw < 640;
      marco.style.setProperty('--iy', ((mob ? 30 : 26) * (1 - q)).toFixed(2) + '%');
      marco.style.setProperty('--ix', ((mob ? 6 : 12) * (1 - q)).toFixed(2) + '%');
      marco.style.setProperty('--r', (32 * (1 - q)).toFixed(1) + 'px');
      marco.style.setProperty('--s', (1.3 - 0.3 * q).toFixed(3));
      marco.style.setProperty('--ov', (0.55 + 0.45 * q).toFixed(3));
      var t = clamp((p - 0.55) / 0.3);
      if (expTxt) expTxt.style.setProperty('--t', t.toFixed(3));
    });

    /* palabra gigante del footer */
    safe(function () {
      if (!footWord || reduce) return;
      var r = footWord.getBoundingClientRect();
      if (r.top > vh + 50 || r.bottom < 0) return;
      setVar(footWord, '--fp', clamp((vh - r.top) / (vh * 0.75)).toFixed(3));
    });

    sweep();
    marqKick();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    requestAnimationFrame(function () { layoutMetodo(); tabsLayout(); navLine(); update(); });
  });
  window.addEventListener('load', function () { layoutMetodo(); update(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutMetodo(); tabsLayout(); navLine(); onScroll(); });
  layoutMetodo();

  /* ---------------------------------------------------------------- Marquesina con velocidad de scroll */
  var marqAnims = null;
  var marqRows = $$('.marq__row');
  var marqRun = false;
  var marqVis = false;
  var vS = 0, skS = 0;
  function marqLoop() {
    if (!marqVis) { marqRun = false; return; }
    if (!marqAnims) {
      marqAnims = $$('.marq__track').map(function (t) { return t.getAnimations ? t.getAnimations()[0] : null; });
    }
    var target = clamp(Math.abs(scrollVel) / 28, 0, 6);
    vS += (target - vS) * 0.1;
    var skT = clamp(scrollVel * 0.18, -6, 6);
    skS += (skT - skS) * 0.1;
    scrollVel *= 0.9;
    marqAnims.forEach(function (a) { if (a) a.playbackRate = 1 + vS * 2.5; });
    marqRows.forEach(function (r) { r.style.setProperty('--sk', skS.toFixed(2) + 'deg'); });
    requestAnimationFrame(marqLoop);
  }
  function marqKick() {
    if (reduce || !marqVis || marqRun) return;
    marqRun = true;
    requestAnimationFrame(marqLoop);
  }
  if (marq && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { marqVis = es[0].isIntersecting; marqKick(); }).observe(marq);
  }

  /* ---------------------------------------------------------------- Palabra rotatoria */
  safe(function () {
    var ws = $$('#rot .w');
    if (ws.length < 2 || reduce) return;
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      var cur = ws[i];
      i = (i + 1) % ws.length;
      var nxt = ws[i];
      cur.classList.remove('is-on'); cur.classList.add('is-out');
      nxt.classList.add('is-on');
      setTimeout(function () {
        cur.style.transition = 'none';
        cur.classList.remove('is-out');
        void cur.offsetWidth;
        cur.style.transition = '';
      }, 900);
    }, 2600);
  });

  /* ---------------------------------------------------------------- Partículas */
  function Particles(cv, opt) {
    this.cv = cv; this.ctx = cv.getContext('2d'); this.opt = opt;
    this.ps = []; this.vis = false; this.run = false; this.mx = -999; this.my = -999; this.t = 0;
    var self = this;
    this.resize();
    window.addEventListener('resize', function () { self.resize(); });
    window.addEventListener('pointermove', function (e) {
      var r = self.cv.getBoundingClientRect();
      self.mx = e.clientX - r.left; self.my = e.clientY - r.top;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { self.vis = es[0].isIntersecting; if (self.vis) self.start(); }).observe(cv);
    } else { this.vis = true; this.start(); }
  }
  Particles.prototype.resize = function () {
    var cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = cv.clientWidth; this.h = cv.clientHeight;
    cv.width = Math.max(1, this.w * dpr); cv.height = Math.max(1, this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = this.w < 640 ? this.opt.m : this.opt.d;
    this.ps = [];
    for (var i = 0; i < n; i++) {
      this.ps.push({
        x: Math.random() * this.w, y: Math.random() * this.h, x0: 0,
        r: 1 + Math.random() * 2.2, vy: 0.12 + Math.random() * 0.4,
        ph: Math.random() * 6.28, amp: 8 + Math.random() * 22,
        c: this.opt.colors[(Math.random() * this.opt.colors.length) | 0]
      });
      this.ps[i].x0 = this.ps[i].x;
    }
    if (reduce) this.draw();
  };
  Particles.prototype.start = function () {
    if (reduce || this.run) { if (reduce) this.draw(); return; }
    this.run = true;
    var self = this;
    (function loop() {
      if (!self.vis) { self.run = false; return; }
      self.step(); self.draw();
      requestAnimationFrame(loop);
    })();
  };
  Particles.prototype.step = function () {
    this.t += 1;
    var w = this.w, h = this.h;
    for (var i = 0; i < this.ps.length; i++) {
      var p = this.ps[i];
      p.y -= p.vy;
      if (p.y < -10) { p.y = h + 10; p.x0 = Math.random() * w; }
      var nx = p.x0 + Math.sin(this.t * 0.012 + p.ph) * p.amp;
      var dx = nx - this.mx, dy = p.y - this.my, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { var d = Math.sqrt(d2) || 1; var f = (95 - d * 0.5) / 95; p.x0 += (dx / d) * f * 1.6; p.y += (dy / d) * f * 1.6; }
      p.x = nx;
    }
  };
  Particles.prototype.draw = function () {
    var ctx = this.ctx, ps = this.ps;
    ctx.clearRect(0, 0, this.w, this.h);
    for (var i = 0; i < ps.length; i++) {
      var a = ps[i];
      for (var j = i + 1; j < ps.length; j++) {
        var b = ps[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < 12100) {
          ctx.strokeStyle = this.opt.line.replace('A', (0.22 * (1 - d2 / 12100)).toFixed(3));
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (var k = 0; k < ps.length; k++) {
      var p = ps[k];
      ctx.beginPath(); ctx.fillStyle = p.c; ctx.globalAlpha = 0.75;
      ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.6, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  safe(function () {
    var c1 = $('#cvHero'), c2 = $('#cvFinal');
    if (c1 && c1.getContext) new Particles(c1, { m: 28, d: 64, colors: ['#8DCB3C', '#2F8F3F', '#8DCB3C', '#1E6F33'], line: 'rgba(47,143,63,A)' });
    if (c2 && c2.getContext) new Particles(c2, { m: 28, d: 64, colors: ['#8DCB3C', '#C6F07A', '#4FAE4C', '#ffffff'], line: 'rgba(141,203,60,A)' });
  });

  /* ---------------------------------------------------------------- Flor 3D: inclinación con puntero/giroscopio */
  safe(function () {
    var f3 = $('#flor3d');
    if (!f3 || reduce) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, vis = true, run = false;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      ty = (e.clientX / window.innerWidth - 0.5) * 12;
      tx = -(e.clientY / window.innerHeight - 0.5) * 12;
    }, { passive: true });
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      ty = clamp(e.gamma / 6, -6, 6);
      tx = clamp(((e.beta || 45) - 45) / 6, -6, 6) * -1;
    }, { passive: true });
    function loop() {
      if (!vis) { run = false; return; }
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      f3.style.setProperty('--rx', cx.toFixed(2) + 'deg');
      f3.style.setProperty('--ry', cy.toFixed(2) + 'deg');
      requestAnimationFrame(loop);
    }
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis && !run) { run = true; loop(); } }).observe(hero);
    } else { run = true; loop(); }
  });

  /* ---------------------------------------------------------------- Contadores */
  safe(function () {
    var cs = $$('.count');
    function go(el) {
      var end = parseFloat(el.getAttribute('data-count')) || 0;
      var pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
      var s = performance.now(), dur = 1600;
      (function f(n) {
        var t = clamp((n - s) / dur), e = 1 - Math.pow(1 - t, 3);
        el.textContent = pre + Math.round(end * e).toLocaleString('es-MX') + suf;
        if (t < 1) requestAnimationFrame(f);
      })(s);
    }
    if (reduce || !('IntersectionObserver' in window)) return;
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { go(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    cs.forEach(function (c) { cio.observe(c); });
  });

  /* ---------------------------------------------------------------- Menú móvil */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menuOpen = open;
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    if (menu) menu.setAttribute('aria-hidden', String(!open));
    if (open && header) header.classList.remove('hide');
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); if (burger) burger.focus(); } });

  /* ---------------------------------------------------------------- Navegación activa */
  var navLinks = $$('.nav a');
  var navLineEl = $('.nav__line');
  var activeLink = null;
  function navLine() {
    if (!navLineEl) return;
    if (!activeLink || !activeLink.offsetWidth) { navLineEl.style.setProperty('--w', '0px'); return; }
    navLineEl.style.setProperty('--x', activeLink.offsetLeft + 'px');
    navLineEl.style.setProperty('--w', activeLink.offsetWidth + 'px');
  }
  safe(function () {
    if (!('IntersectionObserver' in window) || !navLinks.length) return;
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute('href')] = a; });
    var nio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = map['#' + e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('act'); });
          a.classList.add('act'); activeLink = a; navLine();
        } else if (activeLink === a) { a.classList.remove('act'); activeLink = null; navLine(); }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (h) { var s = $(h); if (s) nio.observe(s); });
  });

  /* ---------------------------------------------------------------- Botones magnéticos, spotlight y tilt */
  if (finePointer && !reduce) {
    safe(function () {
      $$('.magnetic').forEach(function (b) {
        b.addEventListener('pointermove', function (e) {
          var r = b.getBoundingClientRect();
          var dx = ((e.clientX - r.left) / r.width - 0.5) * 16;
          var dy = ((e.clientY - r.top) / r.height - 0.5) * 16;
          b.style.translate = clamp(dx, -8, 8).toFixed(1) + 'px ' + clamp(dy, -8, 8).toFixed(1) + 'px';
        });
        b.addEventListener('pointerleave', function () { b.style.translate = ''; });
      });
    });
  }
  safe(function () {
    $$('.tcard').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px');
        c.style.setProperty('--my', y + 'px');
        if (finePointer && !reduce && c.classList.contains('is-in')) {
          c.style.transform = 'perspective(800px) rotateX(' + ((0.5 - y / r.height) * 14).toFixed(2) + 'deg) rotateY(' + ((x / r.width - 0.5) * 14).toFixed(2) + 'deg)';
        }
      });
      c.addEventListener('pointerleave', function () { if (c.classList.contains('is-in')) c.style.transform = ''; });
    });
  });

  /* ---------------------------------------------------------------- Selector Menudeo | Mayoreo */
  var tabs = $$('.seg__btn');
  function tabsLayout() {
    var on = $('.seg__btn.is-on'), ind = $('#segInd');
    if (!on || !ind) return;
    ind.style.setProperty('--x', (on.offsetLeft - 5) + 'px');
    ind.style.setProperty('--w', on.offsetWidth + 'px');
  }
  safe(function () {
    function select(btn) {
      tabs.forEach(function (b) {
        var onB = b === btn;
        b.classList.toggle('is-on', onB);
        b.setAttribute('aria-selected', String(onB));
        b.tabIndex = onB ? 0 : -1;
        var pan = document.getElementById(b.getAttribute('aria-controls'));
        if (pan) pan.classList.toggle('is-on', onB);
      });
      tabsLayout();
    }
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
          select(n); n.focus();
        }
      });
    });
    tabsLayout();
    setTimeout(tabsLayout, 600);
  });

  /* ---------------------------------------------------------------- Acordeón */
  safe(function () {
    var qs = $$('.acc__q');
    qs.forEach(function (q) {
      q.addEventListener('click', function () {
        var open = q.getAttribute('aria-expanded') === 'true';
        qs.forEach(function (o) {
          o.setAttribute('aria-expanded', 'false');
          var a = document.getElementById(o.getAttribute('aria-controls'));
          if (a) a.classList.remove('open');
        });
        if (!open) {
          q.setAttribute('aria-expanded', 'true');
          var a2 = document.getElementById(q.getAttribute('aria-controls'));
          if (a2) a2.classList.add('open');
        }
      });
    });
  });

  /* ---------------------------------------------------------------- Formulario → WhatsApp */
  safe(function () {
    var form = $('#form');
    if (!form) return;
    var ok = $('#formOk');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!WA) return;
      var nom = form.elements.nombre, mot = form.elements.motivo, msg = form.elements.mensaje;
      var bad = false;
      [[nom, 'Dinos tu nombre para saludarte.'], [mot, 'Elige el motivo de tu mensaje.']].forEach(function (p) {
        var f = p[0], wrap = f.closest('.fld'), err = $('.err', wrap);
        var empty = !f.value.trim();
        wrap.classList.toggle('bad', empty);
        if (err) err.textContent = empty ? p[1] : '';
        if (empty) bad = true;
      });
      if (bad) { (nom.value.trim() ? mot : nom).focus(); return; }
      var text = 'Hola, soy ' + nom.value.trim() + '. Me interesa: ' + mot.value + '.' +
        (msg.value.trim() ? ' ' + msg.value.trim() : '') + ' (Enviado desde la página web de VIYATEX)';
      var w = window.open(waLink(text), '_blank');
      if (w) { try { w.opener = null; } catch (e) {} } else { window.location.href = waLink(text); }
      if (ok) { ok.hidden = false; }
      form.reset();
    });
  });

  /* ---------------------------------------------------------------- Badge ABIERTO / CERRADO (America/Mexico_City) */
  safe(function () {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var g = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ''; };
    var mins = (parseInt(g('hour'), 10) % 24) * 60 + parseInt(g('minute'), 10);
    var weekday = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(g('weekday')) > -1;
    var open = weekday && mins >= 540 && mins < 1080;
    $$('[data-open]').forEach(function (el) {
      el.classList.add(open ? 'is-open' : 'is-closed');
      el.textContent = open ? 'Abierto ahora' : 'Cerrado ahora';
    });
  });

  /* ---------------------------------------------------------------- Botón flotante de WhatsApp */
  var fabShown = false;
  function showFab() {
    if (fabShown) return;
    fabShown = true;
    var fab = $('#fab');
    if (fab) fab.classList.add('show');
    setTimeout(function () {
      var b = $('#fabBubble');
      var seen = false;
      try { seen = sessionStorage.getItem('viyatexBubble') === '1'; } catch (e) { /* sin storage */ }
      if (!b || seen || !WA) return;
      b.classList.add('show');
      try { sessionStorage.setItem('viyatexBubble', '1'); } catch (e) { /* sin storage */ }
      setTimeout(function () { b.classList.remove('show'); }, 5000);
    }, 6000);
  }
  setTimeout(showFab, 4500);
  safe(function () {
    var c = $('#fabClose'), b = $('#fabBubble');
    if (c && b) c.addEventListener('click', function () { b.classList.remove('show'); });
  });

  /* Primer pintado del motor */
  update();
})();
