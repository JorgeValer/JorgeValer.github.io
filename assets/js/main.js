/* Portfolio v2 · comportamiento. Sin librerías.
   Foco que sigue al ratón · barra de progreso · revelado al entrar en pantalla (con
   líneas que se dibujan y listas escalonadas) · cifras que cuentan · tarjetas con
   inclinación 3D que pasan sus capturas (o su vídeo) · botones magnéticos ·
   paralaje en las imágenes · lupa · y en la cabecera el grafo real de PROMETEO BRAIN
   (solo su forma) sobre un atractor de Aizawa.
   Con prefers-reduced-motion todo queda quieto y visible. */
(function () {
  'use strict';
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finoRaton = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var base = document.body.getAttribute('data-base') || '';
  var raiz = document.documentElement;

  /* ── Barra, progreso, foco ─────────────────────────────────────────── */
  var barra = document.querySelector('.barra');
  var progreso = document.querySelector('.progreso');
  var foco = document.querySelector('.foco');
  function alScroll() {
    if (barra) barra.classList.toggle('con-borde', window.scrollY > 8);
    var max = raiz.scrollHeight - window.innerHeight;
    if (progreso) progreso.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
  }
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();
  if (foco && finoRaton && !reducido) {
    window.addEventListener('pointermove', function (e) {
      foco.style.setProperty('--mx', e.clientX + 'px');
      foco.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
  }

  /* ── Cifras que cuentan ────────────────────────────────────────────── */
  function contar(el) {
    var txt = el.textContent.trim(), m = /^(\d[\d.,]*)(.*)$/.exec(txt);
    if (!m || reducido) return;
    var sep = (m[1].match(/[.,]/) || [''])[0], fin = parseInt(m[1].replace(/[.,]/g, ''), 10);
    if (!(fin > 1) || (!sep && fin >= 1900 && fin <= 2100)) return;   // los años no cuentan
    var t0 = performance.now(), dur = 1400;
    (function paso(t) {
      var k = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
      el.textContent = (sep ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, sep) : v) + m[2];
      if (k < 1) requestAnimationFrame(paso); else el.textContent = txt;
    })(t0);
  }

  /* ── Revelado ──────────────────────────────────────────────────────── */
  document.querySelectorAll('.claves').forEach(function (l) {
    Array.prototype.forEach.call(l.children, function (li, n) { li.style.setProperty('--n', n); });
  });
  var vigilar = document.querySelectorAll('.revelar, .bloque, .contacto, .siguiente, .seccion__cab');
  function mostrar(el) {
    el.classList.add('visible');
    el.querySelectorAll('.medidor b, .cifras b').forEach(contar);
  }
  if ('IntersectionObserver' in window && !reducido) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) { mostrar(e.target); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    vigilar.forEach(function (el) { obs.observe(el); });
    setTimeout(function () { document.querySelectorAll('.cifras b').forEach(contar); }, 500);
  } else {
    vigilar.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ── Tarjetas: inclinación 3D + capturas en ciclo o vídeo ──────────── */
  document.querySelectorAll('.tarjeta__fig').forEach(function (fig) {
    var img = fig.querySelector('img'), original = img.getAttribute('src'), srcsetOriginal = img.getAttribute('srcset');
    var lista = (fig.getAttribute('data-ciclo') || '').split('|').filter(Boolean);
    var src = fig.getAttribute('data-video'), enlace = fig.closest('a');
    var temporizador = null, paso = 0, vid = null;

    function empezar() {
      if (reducido) return;
      if (src) {
        if (!vid) {
          vid = document.createElement('video');
          vid.src = src; vid.muted = true; vid.loop = true; vid.playsInline = true;
          vid.setAttribute('aria-hidden', 'true');
          vid.style.cssText = 'position:absolute;inset:10px;width:calc(100% - 20px);height:calc(100% - 20px);object-fit:cover;z-index:1';
          fig.appendChild(vid);
        }
        vid.hidden = false; vid.play().catch(function () {});
        return;
      }
      if (lista.length < 2 || temporizador) return;
      lista.forEach(function (u) { new Image().src = u; });
      temporizador = setInterval(function () {
        paso = (paso + 1) % lista.length;
        img.classList.add('cambiando');
        setTimeout(function () { img.removeAttribute('srcset'); img.src = lista[paso]; img.classList.remove('cambiando'); }, 220);
      }, 1100);
    }
    function parar() {
      if (vid) { vid.pause(); vid.hidden = true; }
      if (temporizador) {
        clearInterval(temporizador); temporizador = null; paso = 0;
        img.src = original; if (srcsetOriginal) img.setAttribute('srcset', srcsetOriginal);
      }
      enlace.classList.remove('inclinada');
      enlace.style.setProperty('--rx', '0deg'); enlace.style.setProperty('--ry', '0deg');
    }
    enlace.addEventListener('mouseenter', empezar);
    enlace.addEventListener('mouseleave', parar);
    enlace.addEventListener('focus', empezar);
    enlace.addEventListener('blur', parar);
    if (finoRaton && !reducido) {
      enlace.addEventListener('pointermove', function (e) {
        var r = enlace.getBoundingClientRect();
        enlace.classList.add('inclinada');
        enlace.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg');
        enlace.style.setProperty('--rx', (((e.clientY - r.top) / r.height - 0.5) * -5).toFixed(2) + 'deg');
      });
    }
  });

  /* ── Botones magnéticos ────────────────────────────────────────────── */
  if (finoRaton && !reducido) {
    document.querySelectorAll('.boton, .cv--portada, .cv--contacto').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ── Paralaje ──────────────────────────────────────────────────────── */
  var paralaje = Array.prototype.slice.call(document.querySelectorAll('.paralaje'));
  if (paralaje.length && !reducido) {
    var pendiente = false;
    var mover = function () {
      pendiente = false;
      var h = window.innerHeight;
      paralaje.forEach(function (el) {
        var fig = el.closest('.lamina'), r = fig.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h) return;
        var centro = (r.top + r.height / 2 - h / 2) / h;   // -1 arriba … 1 abajo
        fig.style.setProperty('--py', (centro * -18).toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
    mover();
  }

  /* ── Lupa ──────────────────────────────────────────────────────────── */
  var lupa = document.getElementById('lupa');
  if (lupa) {
    var lupaImg = lupa.querySelector('.lupa__img'), cerrar = lupa.querySelector('.lupa__cerrar'), origen = null;
    var abrir = function (fig) {
      var i = fig.querySelector('img');
      lupaImg.src = fig.getAttribute('data-lightbox'); lupaImg.alt = i ? i.alt : '';
      origen = fig; lupa.hidden = false; cerrar.focus();
    };
    var cerrarLupa = function () { lupa.hidden = true; lupaImg.src = ''; if (origen) origen.focus(); };
    document.querySelectorAll('[data-lightbox]').forEach(function (fig) {
      fig.tabIndex = 0; fig.setAttribute('role', 'button');
      if (window.T) fig.setAttribute('aria-label', T[raiz.lang === 'en' ? 'en' : 'es'].ampliar);
      fig.addEventListener('click', function () { abrir(fig); });
      fig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(fig); } });
    });
    cerrar.addEventListener('click', cerrarLupa);
    lupa.addEventListener('click', function (e) { if (e.target === lupa) cerrarLupa(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lupa.hidden) cerrarLupa(); });
  }

  /* ── Cerebro ───────────────────────────────────────────────────────── */
  var lienzo = document.getElementById('cerebro');
  if (lienzo) fetch(base + 'assets/data/cerebro.json').then(function (r) { return r.json(); }).then(function (g) { cerebro(lienzo, g); }).catch(function () {});

  function trayectoria(pasos) {
    // Atractor de Aizawa, integrado con Euler; se descartan los 600 primeros pasos (transitorio).
    var a = 0.95, b = 0.7, c = 0.6, d = 3.5, e = 0.25, f = 0.1, dt = 0.01;
    var x = 0.1, y = 0, z = 0, pts = [];
    for (var i = 0; i < pasos + 600; i++) {
      var dx = (z - b) * x - d * y, dy = d * x + (z - b) * y;
      var dz = c + a * z - z * z * z / 3 - (x * x + y * y) * (1 + e * z) + f * z * x * x * x;
      x += dx * dt; y += dy * dt; z += dz * dt;
      if (i >= 600) pts.push([x, y, z - 0.6]);
    }
    return pts;
  }

  function cerebro(cv, g) {
    var ctx = cv.getContext('2d');
    var n = g.c.length, aristas = g.e, grado = new Uint16Array(n);
    for (var k = 0; k < aristas.length; k++) grado[aristas[k]]++;
    var tray = trayectoria(30000), nodos = [];
    for (var i = 0; i < n; i++) {
      var p = tray[Math.floor((i / n) * (tray.length - 1))];
      var j = ((i * 9301 + 49297) % 233280) / 233280 - 0.5;   // ruido fijo, no aleatorio
      nodos.push([p[0] + j * 0.05, p[1] - j * 0.05, p[2] + j * 0.04]);
    }
    var tinta = '235,231,223', acentos = ['255,122,47', '169,123,255', '92,155,255', '232,179,61'];
    var lectura = document.getElementById('cerebro-lectura');
    var W = 0, H = 0, dpr = 1, ang = 0, raton = null, giroX = 0, giroY = 0, inicio = performance.now();
    var proy = new Float32Array(n * 3), activo = true, cerca = -1, pulso = 0;

    function medir() {
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function proyectar() {
      var ca = Math.cos(ang + giroX), sa = Math.sin(ang + giroX), cb = Math.cos(-1.1 + giroY), sb = Math.sin(-1.1 + giroY);
      var esc = Math.min(W, H) * 0.3;
      for (var i = 0; i < n; i++) {
        var q = nodos[i], x = q[0] * ca - q[1] * sa, y0 = q[0] * sa + q[1] * ca;
        var y = y0 * cb - q[2] * sb, z = y0 * sb + q[2] * cb, per = 3 / (3 + z);
        proy[i * 3] = W / 2 + x * esc * per; proy[i * 3 + 1] = H / 2 - y * esc * per; proy[i * 3 + 2] = per;
      }
    }
    function pintar(t) {
      var avance = reducido ? 1 : Math.min(1, (t - inicio) / 2600);
      ctx.clearRect(0, 0, W, H);
      // Dos pasadas: las aristas cortas dibujan la estructura; las largas cruzan el
      // cuadro entero y, al mismo trazo, lo llenan de niebla.
      var hasta = Math.floor(aristas.length / 2 * avance), corte = Math.min(W, H) * 0.12, largas = new Path2D();
      ctx.beginPath();
      for (var k = 0; k < hasta; k++) {
        var s = aristas[k * 2] * 3, d = aristas[k * 2 + 1] * 3;
        var lx = proy[s] - proy[d], ly = proy[s + 1] - proy[d + 1];
        if (lx * lx + ly * ly > corte * corte) { largas.moveTo(proy[s], proy[s + 1]); largas.lineTo(proy[d], proy[d + 1]); }
        else { ctx.moveTo(proy[s], proy[s + 1]); ctx.lineTo(proy[d], proy[d + 1]); }
      }
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = 'rgba(' + tinta + ',0.13)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(' + tinta + ',0.025)'; ctx.stroke(largas);
      // Un latido recorre el grafo: los nodos del tramo que toca brillan un instante.
      var foco = (pulso % 1) * n;
      for (var i = 0; i < n * avance; i++) {
        var r = 0.6 + Math.min(grado[i], 40) * 0.05, cerca2 = Math.abs(i - foco) < n * 0.02;
        var color = grado[i] > 12 || cerca2 ? acentos[g.c[i] % 4] : tinta;
        ctx.fillStyle = 'rgba(' + color + ',' + (cerca2 ? 0.95 : 0.3 + proy[i * 3 + 2] * 0.3) + ')';
        var rr = cerca2 ? r * 2.2 : r;
        ctx.fillRect(proy[i * 3] - rr, proy[i * 3 + 1] - rr, rr * 2, rr * 2);
      }
      if (cerca >= 0) resaltar(cerca);
    }
    function resaltar(i) {
      ctx.beginPath();
      for (var k = 0; k < aristas.length; k += 2) {
        var o = aristas[k] === i ? aristas[k + 1] : aristas[k + 1] === i ? aristas[k] : -1;
        if (o >= 0) { ctx.moveTo(proy[i * 3], proy[i * 3 + 1]); ctx.lineTo(proy[o * 3], proy[o * 3 + 1]); }
      }
      ctx.strokeStyle = 'rgba(' + acentos[g.c[i] % 4] + ',0.95)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(proy[i * 3], proy[i * 3 + 1], 6, 0, 7);
      ctx.strokeStyle = 'rgb(' + tinta + ')'; ctx.stroke();
    }
    function buscar() {
      if (!raton) { cerca = -1; return; }
      var mejor = 400, idx = -1;
      for (var i = 0; i < n; i++) {
        var dx = proy[i * 3] - raton[0], dy = proy[i * 3 + 1] - raton[1], d2 = dx * dx + dy * dy;
        if (d2 < mejor) { mejor = d2; idx = i; }
      }
      cerca = idx;
      if (lectura && idx >= 0) lectura.textContent = '#' + idx + ' · ' + (raiz.lang === 'en' ? 'community ' : 'comunidad ') + g.c[idx] + ' · ' + grado[idx] + (raiz.lang === 'en' ? ' links' : ' enlaces');
    }
    function bucle(t) {
      if (!activo) return;
      ang += 0.0022; pulso += 0.0025;
      if (raton) { giroX += ((raton[0] / W - 0.5) * 0.9 - giroX) * 0.05; giroY += ((raton[1] / H - 0.5) * 0.5 - giroY) * 0.05; }
      proyectar(); buscar(); pintar(t);
      requestAnimationFrame(bucle);
    }
    medir(); proyectar(); pintar(performance.now());
    window.addEventListener('resize', function () { medir(); proyectar(); pintar(performance.now()); });
    if (reducido) return;
    cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); raton = [e.clientX - r.left, e.clientY - r.top]; });
    cv.addEventListener('pointerleave', function () { raton = null; cerca = -1; });
    new IntersectionObserver(function (es) {
      var antes = activo; activo = es[0].isIntersecting && !document.hidden;
      if (activo && !antes) requestAnimationFrame(bucle);
    }).observe(cv);
    requestAnimationFrame(bucle);
  }
})();
