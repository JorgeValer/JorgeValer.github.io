/* Portfolio v2 · comportamiento. Sin librerías.
   - Barra con borde al hacer scroll · revelado al entrar en pantalla
   - Tarjetas: al pasar el ratón pasan sus capturas (o reproducen su vídeo)
   - Lupa para ampliar capturas
   - Cabecera: el grafo real de PROMETEO BRAIN (solo su forma) sobre un atractor de Aizawa */
(function () {
  'use strict';
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var base = document.body.getAttribute('data-base') || '';

  /* ── Barra ─────────────────────────────────────────────────────────── */
  var barra = document.querySelector('.barra');
  function bordeBarra() { if (barra) barra.classList.toggle('con-borde', window.scrollY > 8); }
  window.addEventListener('scroll', bordeBarra, { passive: true });
  bordeBarra();

  /* ── Revelado ──────────────────────────────────────────────────────── */
  var revelar = document.querySelectorAll('.revelar');
  if ('IntersectionObserver' in window && !reducido) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revelar.forEach(function (el) { obs.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ── Tarjetas: capturas en ciclo o vídeo al pasar el ratón ─────────── */
  document.querySelectorAll('.tarjeta__fig').forEach(function (fig) {
    var img = fig.querySelector('img');
    var original = img.getAttribute('src');
    var lista = (fig.getAttribute('data-ciclo') || '').split('|').filter(Boolean);
    var src = fig.getAttribute('data-video');
    var temporizador = null, paso = 0, vid = null;
    var enlace = fig.closest('a');

    function empezar() {
      if (reducido) return;
      if (src) {
        if (!vid) {
          vid = document.createElement('video');
          vid.src = src; vid.muted = true; vid.loop = true; vid.playsInline = true;
          vid.setAttribute('aria-hidden', 'true');
          vid.style.cssText = 'position:absolute;inset:10px;width:calc(100% - 20px);height:calc(100% - 20px);object-fit:cover';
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
      if (temporizador) { clearInterval(temporizador); temporizador = null; paso = 0; img.src = original; }
    }
    enlace.addEventListener('mouseenter', empezar);
    enlace.addEventListener('mouseleave', parar);
    enlace.addEventListener('focus', empezar);
    enlace.addEventListener('blur', parar);
  });

  /* ── Lupa ──────────────────────────────────────────────────────────── */
  var lupa = document.getElementById('lupa');
  if (lupa) {
    var lupaImg = lupa.querySelector('.lupa__img');
    var cerrar = lupa.querySelector('.lupa__cerrar');
    var origen = null;
    var abrir = function (fig) {
      var i = fig.querySelector('img');
      lupaImg.src = fig.getAttribute('data-lightbox');
      lupaImg.alt = i ? i.alt : '';
      origen = fig; lupa.hidden = false; cerrar.focus();
    };
    var cerrarLupa = function () { lupa.hidden = true; lupaImg.src = ''; if (origen) origen.focus(); };
    document.querySelectorAll('[data-lightbox]').forEach(function (fig) {
      fig.tabIndex = 0; fig.setAttribute('role', 'button');
      if (window.T) fig.setAttribute('aria-label', T[document.documentElement.lang === 'en' ? 'en' : 'es'].ampliar);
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
    var tinta = '21,22,26', acentos = ['255,122,47', '169,123,255', '92,155,255', '232,179,61'];
    var lectura = document.getElementById('cerebro-lectura');
    var W = 0, H = 0, dpr = 1, ang = 0, raton = null, giroX = 0, giroY = 0, inicio = performance.now();
    var proy = new Float32Array(n * 3), activo = true, cerca = -1;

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
      ctx.strokeStyle = 'rgba(' + tinta + ',0.16)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(' + tinta + ',0.018)'; ctx.stroke(largas);
      for (var i = 0; i < n * avance; i++) {
        var r = 0.6 + Math.min(grado[i], 40) * 0.05;
        ctx.fillStyle = 'rgba(' + (grado[i] > 12 ? acentos[g.c[i] % 4] : tinta) + ',' + (0.35 + proy[i * 3 + 2] * 0.3) + ')';
        ctx.fillRect(proy[i * 3] - r, proy[i * 3 + 1] - r, r * 2, r * 2);
      }
      if (cerca >= 0) resaltar(cerca);
    }
    function resaltar(i) {
      ctx.beginPath();
      for (var k = 0; k < aristas.length; k += 2) {
        var o = aristas[k] === i ? aristas[k + 1] : aristas[k + 1] === i ? aristas[k] : -1;
        if (o >= 0) { ctx.moveTo(proy[i * 3], proy[i * 3 + 1]); ctx.lineTo(proy[o * 3], proy[o * 3 + 1]); }
      }
      ctx.strokeStyle = 'rgba(' + acentos[g.c[i] % 4] + ',0.9)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(proy[i * 3], proy[i * 3 + 1], 5, 0, 7);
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
      if (lectura && idx >= 0) lectura.textContent = '#' + idx + ' · ' + (document.documentElement.lang === 'en' ? 'community ' : 'comunidad ') + g.c[idx] + ' · ' + grado[idx] + (document.documentElement.lang === 'en' ? ' links' : ' enlaces');
    }
    function bucle(t) {
      if (!activo) return;
      ang += 0.0016;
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
    document.addEventListener('visibilitychange', function () { var antes = activo; activo = !document.hidden; if (activo && !antes) requestAnimationFrame(bucle); });
    requestAnimationFrame(bucle);
  }
})();
