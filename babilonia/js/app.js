/* Babilonia: carga, mosaico dorado, ciudad de noche, menú con buscador y reserva por WhatsApp */
(function () {
  "use strict";
  var WHATSAPP = "584148064119";
  var raiz = document.documentElement;
  var calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finoPuntero = matchMedia("(pointer: fine)").matches;

  /* ---------- Pantalla de carga ---------- */
  var carga = document.getElementById("carga");
  if (carga && raiz.classList.contains("sin-carga")) {
    carga.remove();
  } else if (carga) {
    var inicio = Date.now(), listo = false;
    var esperas = Array.prototype.map.call(document.querySelectorAll(".plato"), function (img) {
      return img.complete ? Promise.resolve() : new Promise(function (ok) { img.addEventListener("load", ok); img.addEventListener("error", ok); });
    });
    var quitar = function () {
      if (listo) return; listo = true;
      setTimeout(function () {
        carga.classList.add("lista");
        if (window.soltarCarga) window.soltarCarga();
        try { sessionStorage.setItem("babilonia-carga", "1"); } catch (e) {}
        setTimeout(function () { carga.remove(); }, 800);
      }, Math.max(0, 1500 - (Date.now() - inicio)));
    };
    Promise.all(esperas).then(quitar);
    setTimeout(quitar, 3000);
  }

  /* ---------- Barra ---------- */
  var barra = document.getElementById("barra");
  function revisarBarra() { barra.classList.toggle("solida", scrollY > 40); }
  addEventListener("scroll", revisarBarra, { passive: true });
  revisarBarra();

  /* ---------- Mosaico dorado: la luz sigue al cursor ---------- */
  (function () {
    var lienzo = document.getElementById("mosaico");
    var ctx = lienzo.getContext("2d");
    var tri = [], ancho = 0, alto = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    var luz = { x: .72, y: .4 }, meta = { x: .72, y: .4 }, activo = true, t0 = performance.now();

    function armar() {
      var r = lienzo.getBoundingClientRect();
      ancho = r.width; alto = r.height;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var lado = ancho < 700 ? 38 : 52;
      var cols = Math.ceil(ancho / lado) + 1, filas = Math.ceil(alto / lado) + 1, p = [];
      for (var f = 0; f <= filas; f++) {
        p[f] = [];
        for (var c = 0; c <= cols; c++) {
          var j = lado * .38;
          p[f][c] = [c * lado + (c && c < cols ? (Math.random() - .5) * j : 0), f * lado + (f && f < filas ? (Math.random() - .5) * j : 0)];
        }
      }
      tri = [];
      for (f = 0; f < filas; f++) for (c = 0; c < cols; c++) {
        var a = p[f][c], b = p[f][c + 1], d = p[f + 1][c], e = p[f + 1][c + 1];
        var giro = Math.random() > .5;
        [giro ? [a, b, e] : [a, b, d], giro ? [a, e, d] : [b, e, d]].forEach(function (v) {
          tri.push({ v: v, cx: (v[0][0] + v[1][0] + v[2][0]) / 3, cy: (v[0][1] + v[1][1] + v[2][1]) / 3, tono: Math.random(), oscuro: Math.random() < .32 });
        });
      }
    }

    function dibujar(t) {
      if (!finoPuntero && !calma) { /* en teléfono la luz pasea sola */
        var s = (t - t0) / 1000;
        meta.x = .5 + Math.sin(s * .45) * .35; meta.y = .45 + Math.cos(s * .32) * .3;
      }
      luz.x += (meta.x - luz.x) * .08; luz.y += (meta.y - luz.y) * .08;
      var lx = luz.x * ancho, ly = luz.y * alto, radio = Math.max(ancho, alto) * .42;
      ctx.fillStyle = "#050403"; ctx.fillRect(0, 0, ancho, alto);
      for (var i = 0; i < tri.length; i++) {
        var o = tri[i], dx = o.cx - lx, dy = o.cy - ly;
        var k = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / radio);
        k = k * k;
        var l;
        if (o.oscuro) l = "hsl(30," + (20 + k * 20) + "%," + (5 + k * 9 + o.tono * 3) + "%)";
        else l = "hsl(" + (40 + o.tono * 6) + "," + (55 + k * 20) + "%," + (12 + o.tono * 6 + k * 48) + "%)";
        ctx.fillStyle = l;
        ctx.beginPath();
        ctx.moveTo(o.v[0][0] + 1.4, o.v[0][1] + 1.4); ctx.lineTo(o.v[1][0] - 1.4, o.v[1][1] + 1.4); ctx.lineTo(o.v[2][0], o.v[2][1] - 1.4);
        ctx.closePath(); ctx.fill();
      }
      if (activo && !calma) requestAnimationFrame(dibujar);
    }

    armar();
    addEventListener("resize", function () { armar(); if (calma) dibujar(0); });
    var portada = document.getElementById("inicio");
    portada.addEventListener("pointermove", function (e) {
      var r = lienzo.getBoundingClientRect();
      meta.x = (e.clientX - r.left) / r.width; meta.y = (e.clientY - r.top) / r.height;
    });
    new IntersectionObserver(function (en) {
      var antes = activo; activo = en[0].isIntersecting;
      if (activo && !antes && !calma) requestAnimationFrame(dibujar);
    }).observe(lienzo);
    requestAnimationFrame(dibujar);

    /* Los platos se mueven un poco con el cursor */
    if (finoPuntero && !calma) {
      var p1 = document.querySelector(".plato--1"), p2 = document.querySelector(".plato--2");
      portada.addEventListener("pointermove", function (e) {
        var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
        p1.style.transform = "translate(" + x * -24 + "px," + y * -18 + "px)";
        p2.style.transform = "translate(" + x * 30 + "px," + y * 22 + "px) rotate(" + x * 20 + "deg)";
      });
    }
  })();

  /* ---------- La ciudad de noche desde El Morro ---------- */
  (function () {
    var lienzo = document.getElementById("ciudad");
    var ctx = lienzo.getContext("2d");
    var luces = [], ancho = 0, alto = 0, horizonte = 0, dpr = Math.min(devicePixelRatio || 1, 2), activo = false, mx = .5;
    var colores = ["255,214,140", "255,236,200", "255,190,110", "220,235,255", "255,170,90"];

    function armar() {
      var r = lienzo.getBoundingClientRect();
      ancho = r.width; alto = r.height; horizonte = alto * .62;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      luces = [];
      var n = Math.round(ancho * .55);
      for (var i = 0; i < n; i++) {
        var prof = Math.random(); /* 0 = lejos (en el horizonte), 1 = cerca */
        luces.push({
          x: Math.random() * ancho,
          y: horizonte - 4 - Math.pow(prof, 2.2) * alto * .2,
          r: .6 + prof * 1.6,
          c: colores[(Math.random() * colores.length) | 0],
          f: Math.random() * Math.PI * 2, v: .6 + Math.random() * 2.2, p: prof
        });
      }
      luces.sort(function (a, b) { return a.p - b.p; });
    }

    function dibujar(t) {
      var s = t / 1000;
      ctx.clearRect(0, 0, ancho, alto);
      /* resplandor de la ciudad */
      var g = ctx.createLinearGradient(0, horizonte - alto * .3, 0, horizonte);
      g.addColorStop(0, "rgba(255,170,80,0)"); g.addColorStop(1, "rgba(255,170,80,.18)");
      ctx.fillStyle = g; ctx.fillRect(0, horizonte - alto * .3, ancho, alto * .3);
      for (var i = 0; i < luces.length; i++) {
        var l = luces[i];
        var brillo = .55 + Math.sin(s * l.v + l.f) * .45;
        var x = l.x + (mx - .5) * l.p * 30;
        ctx.fillStyle = "rgba(" + l.c + "," + (.35 + brillo * .65) + ")";
        ctx.beginPath(); ctx.arc(x, l.y, l.r, 0, 6.283); ctx.fill();
        /* reflejo en el mar */
        if (l.p > .6 && i % 6 === 0) {
          ctx.fillStyle = "rgba(" + l.c + "," + (.04 + brillo * .08) + ")";
          var largo = 6 + l.p * 22, ondula = Math.sin(s * 2 + l.f) * 2;
          ctx.fillRect(x - l.r + ondula, horizonte + 3 + (horizonte - l.y) * .4, l.r * 2, largo);
        }
      }
      /* estrellas */
      for (var e = 0; e < 60; e++) {
        var ex = (e * 97.3) % ancho, ey = (e * 53.7) % (horizonte * .55);
        ctx.fillStyle = "rgba(255,255,255," + (.15 + Math.abs(Math.sin(s * .7 + e)) * .45) + ")";
        ctx.fillRect(ex, ey, 1.3, 1.3);
      }
      if (activo && !calma) requestAnimationFrame(dibujar);
    }

    armar();
    addEventListener("resize", function () { armar(); dibujar(performance.now()); });
    lienzo.parentElement.addEventListener("pointermove", function (e) { mx = e.clientX / innerWidth; });
    new IntersectionObserver(function (en) {
      var antes = activo; activo = en[0].isIntersecting;
      if (activo && !antes) requestAnimationFrame(dibujar);
    }).observe(lienzo);
    dibujar(0);
  })();

  /* ---------- Menú con pestañas y buscador ---------- */
  var MENU = window.MENU || [];
  var cajaPestanas = document.getElementById("pestanas");
  var lista = document.getElementById("platos");
  var nota = document.getElementById("menu-nota");
  var buscar = document.getElementById("buscar");
  var actual = MENU.length ? MENU[0].id : "";

  var EN = window.EN || {};
  var T = window.T || function (es) { return es; };
  function tr(t) { return T(t, EN[t] || t); }
  function precio(n) { return "$" + String(n).replace(".", ","); }
  function sinTildes(t) { return t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var botones = MENU.map(function (sec) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.id = "tab-" + sec.id;
    b.setAttribute("aria-controls", "platos");
    b.textContent = sec.nombre;
    b.addEventListener("click", function () { buscar.value = ""; mostrar(sec.id); });
    cajaPestanas.appendChild(b);
    return b;
  });
  cajaPestanas.addEventListener("keydown", function (e) {
    var i = MENU.findIndex(function (s) { return s.id === actual; });
    var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!n || i < 0) return;
    e.preventDefault();
    var sig = MENU[(i + n + MENU.length) % MENU.length];
    buscar.value = ""; mostrar(sig.id); document.getElementById("tab-" + sig.id).focus();
  });

  function pintar(items, conSeccion) {
    lista.innerHTML = items.map(function (it, i) {
      var p = it.plato;
      return '<li style="animation-delay:' + Math.min(i, 14) * 30 + 'ms"><h3>' + (it.nombreHtml || esc(p[0])) + "</h3><b>" + precio(p[2]) + "</b>" +
        (conSeccion ? '<p class="seccion-plato">' + esc(it.seccion) + "</p>" : "") +
        (p[1] ? "<p>" + esc(p[1]) + "</p>" : "") + "</li>";
    }).join("") || '<li class="vacio">No encontramos ese plato. Prueba con otra palabra, como "salmón" o "camarón".</li>';
  }

  function mostrar(id) {
    actual = id;
    var sec = MENU.filter(function (s) { return s.id === id; })[0];
    botones.forEach(function (b, i) {
      var sel = MENU[i].id === id;
      b.setAttribute("aria-selected", sel ? "true" : "false"); b.tabIndex = sel ? 0 : -1;
    });
    lista.setAttribute("aria-labelledby", "tab-" + id);
    nota.textContent = (sec.nota ? tr(sec.nota) + " · " : "") + sec.platos.length + T(" opciones", " options");
    pintar(sec.platos.map(function (p) { return { plato: p }; }), false);
  }

  buscar.addEventListener("input", function () {
    var q = sinTildes(buscar.value.trim());
    if (q.length < 2) { mostrar(actual); return; }
    if (q === "sin arroz" || q === "no rice" || q === "rice free" || q === "rice-free") { mostrar("sinarroz"); return; }
    var res = [];
    MENU.forEach(function (sec) {
      sec.platos.forEach(function (p) {
        if (sinTildes(p[0] + " " + p[1] + " " + (EN[p[0]] || "") + " " + (EN[p[1]] || "")).indexOf(q) > -1) {
          var nombre = esc(p[0]), i = sinTildes(p[0]).indexOf(q);
          if (i > -1) nombre = esc(p[0].slice(0, i)) + "<mark>" + esc(p[0].slice(i, i + q.length)) + "</mark>" + esc(p[0].slice(i + q.length));
          res.push({ plato: p, seccion: sec.nombre, nombreHtml: nombre });
        }
      });
    });
    botones.forEach(function (b) { b.setAttribute("aria-selected", "false"); });
    nota.textContent = res.length + (res.length === 1 ? T(" plato con “", " dish with “") : T(" platos con “", " dishes with “")) + buscar.value.trim() + "”";
    pintar(res, true);
  });
  if (MENU.length) mostrar(actual);
  document.addEventListener("cambio-idioma", function () {
    if (buscar.value.trim().length > 1) buscar.dispatchEvent(new Event("input")); else if (MENU.length) mostrar(actual);
  });

  /* Las tarjetas de "Dos cocinas" abren su parte del menú */
  document.querySelectorAll("[data-abrir]").forEach(function (a) {
    a.addEventListener("click", function () { buscar.value = ""; mostrar(a.dataset.abrir); });
  });

  /* ---------- Reserva ---------- */
  function enlaceWA(texto) { return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto); }
  function enlacesWA() { document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = enlaceWA(tr(a.dataset.wa)); }); }
  enlacesWA();
  document.addEventListener("cambio-idioma", enlacesWA);

  var form = document.getElementById("formulario");
  document.querySelectorAll("[data-zona]").forEach(function (a) {
    a.addEventListener("click", function () {
      var r = form.querySelector('input[value="' + a.dataset.zona + '"]');
      if (r) r.checked = true;
    });
  });
  var personas = form.elements.personas;
  form.querySelectorAll("[data-paso]").forEach(function (b) {
    b.addEventListener("click", function () {
      personas.value = Math.min(40, Math.max(1, (+personas.value || 1) + +b.dataset.paso));
    });
  });
  var hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  form.elements.fecha.min = hoy.toISOString().slice(0, 10);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var d = form.elements;
    var dia = new Date(d.fecha.value + "T12:00").toLocaleDateString(T("es-VE", "en-US"), { weekday: "long", day: "numeric", month: "long" });
    var hora = d.hora.value.replace(/\.$/, "");
    var zonasEN = { "la terraza con vista": "the terrace with the view", "el lounge": "the lounge", "la barra de sushi": "the sushi bar" };
    var uno = d.personas.value === "1";
    var texto = T(
      "Hola Babilonia! Quiero reservar en " + d.zona.value + " para " + d.personas.value + (uno ? " persona" : " personas") + ", el " + dia + " a las " + hora + ".",
      "Hi Babilonia! I'd like to book " + (zonasEN[d.zona.value] || d.zona.value) + " for " + d.personas.value + (uno ? " person" : " people") + " on " + dia + " at " + (hora === "12:00 m" ? "12:00 p.m" : hora) + ".");
    if (d.ocasion.value.trim()) texto += T(" Ocasión: ", " Occasion: ") + d.ocasion.value.trim() + ".";
    window.open(enlaceWA(texto), "_blank", "noopener");
  });

  /* ---------- Aparecer al bajar ---------- */
  var vigia = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visible"); vigia.unobserve(x.target); } });
  }, { threshold: .2 });
  document.querySelectorAll(".seccion-cabeza, .cocina, .terraza__texto, .lounge__texto, .lounge__datos li, .reserva__texto, .formulario, .visita__datos, .mapa").forEach(function (el) {
    el.classList.add("sube"); vigia.observe(el);
  });
})();
