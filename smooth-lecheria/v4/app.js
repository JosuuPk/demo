(function () {
  "use strict";

  // ---------- Configuración ----------
  var CONFIG = {
    whatsapp: "584248688117",
    // ID de Google Analytics 4 (G-XXXXXXX). Vacío = sin analítica (demo).
    ga4: "",
    tasaUrl: "https://ve.dolarapi.com/v1/dolares/oficial",
    tasaHoras: 3,
    // Hora de Venezuela (UTC-4). 0 = domingo.
    horario: { dias: [1, 2, 3, 4, 5, 6], abre: 8, cierra: 20 },
    porMesa: 4,
    maxPersonas: 80
  };

  /* Fotos de sus platos (de sus reels e Instagram). "../img" son las de las versiones anteriores. */
  var FOTOS_CATEGORIA = {
    cafes: "../img/cover-cafes.webp",
    promos: "img/pollo-frito.webp",
    desayunos: "../img/cover-desayunos.webp",
    almuerzos: "img/pasta-camarones.webp",
    postres: "../img/cover-postres.webp",
    bar: "../img/coctel.webp"
  };
  var FOTOS_PLATO = {
    "Americano": "img/cafe-negro.webp",
    "Cappuccino": "../img/cafe.webp",
    "Plato del día": "img/arepitas.webp",
    "Waffles Smooth": "../img/cover-desayunos.webp",
    "Pollo a la plancha": "img/pollo-plancha.webp",
    "Pasta marinera": "img/pasta-camarones.webp",
    "Smooth Burger mixta": "../img/cover-almuerzos.webp",
    "Pie de limón": "img/pie-limon.webp",
    "Quesillo": "img/quesillo.webp",
    "Muffin de cambur y pasas": "../img/muffin.webp"
  };
  /* "Lo que más se pide": [categoría, grupo, plato] del menú, o un plato suelto sin precio */
  var FAVORITOS = [
    { ref: ["promos", "", "Plato del día"], foto: "img/pollo-frito.webp", color: "#C8241F", desc: "Pollo frito, ensalada de repollo, arepitas y su salsa verde. Cambia cada día." },
    { ref: ["almuerzos", "Menú ejecutivo", "Pollo a la plancha"], foto: "img/pollo-plancha.webp", color: "#8CCB5E", desc: "Pechuga a la plancha con papas y ensalada fresca." },
    { ref: ["almuerzos", "Pastas y arroz", "Pasta marinera"], foto: "img/pasta-camarones.webp", color: "#B4532F", desc: "Con camarones enteros y salsa de la casa." },
    { ref: ["almuerzos", "Hamburguesas", "Smooth Burger mixta"], foto: "../img/cover-almuerzos.webp", color: "#141414", desc: "La de la casa, con papas fritas." },
    { ref: ["cafes", "Calientes", "Americano"], foto: "img/cafe-negro.webp", color: "#6B4A2E", desc: "Café de verdad, en taza de vidrio." },
    { ref: ["postres", "Postres fríos", "Pie de limón"], foto: "img/pie-limon.webp", color: "#8CCB5E", desc: "Base crujiente, crema de limón y chantilly." },
    { ref: ["postres", "Postres fríos", "Quesillo"], foto: "img/quesillo.webp", color: "#D99A2B", desc: "Con su caramelo, como en casa." },
    { suelto: "Postres en vaso", foto: "img/postre-vaso.webp", color: "#6B4A2E", desc: "De la vitrina, para llevar. Pregunta los sabores del día." },
    { ref: ["postres", "Muffins", "Muffin de cambur y pasas"], nombre: "Muffins", foto: "../img/muffins.webp", color: "#C8241F", desc: "Cambur y pasas, naranja y almendras, limón y arándanos." },
    { ref: ["desayunos", "", "Waffles Smooth"], foto: "../img/cover-desayunos.webp", color: "#B4532F", desc: "Con huevos, tocineta y un muffin al lado." }
  ];

  // ---------- Analítica ----------
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (CONFIG.ga4) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + CONFIG.ga4;
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", CONFIG.ga4);
  }
  function track(evento, datos) { if (CONFIG.ga4) gtag("event", evento, datos || {}); }

  // ---------- Utilidades ----------
  function T(es, en) { return window.T ? window.T(es, en) : es; }
  function tr(t) { return T(t, (window.EN || {})[t] || t); }
  function loc() { return T("es-VE", "en-US"); }
  var tasa = null, tasaFecha = null;
  function num(n) { return Number(n).toLocaleString(loc(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function usd(n) { return "$" + num(n); }
  function bs(n) { return "Bs " + num(n); }
  function waLink(msg) { return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function sinTildes(t) { return String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  function $(id) { return document.getElementById(id); }
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Pantalla de carga: la tapa de la carta se levanta ----------
  (function () {
    var c = $("carga"), raiz = document.documentElement;
    if (!c) return;
    if (raiz.classList.contains("sin-carga") || !raiz.classList.contains("js")) { c.remove(); return; }
    var listo = false;
    function terminar() {
      if (listo) return; listo = true;
      c.classList.add("abierta");
      setTimeout(function () { c.remove(); if (window.soltarCarga) window.soltarCarga(); document.dispatchEvent(new Event("carga-lista")); }, 900);
    }
    var poster = new Image(); poster.src = "img/plato-del-dia.webp";
    var minimo = new Promise(function (r) { setTimeout(r, 1300); });
    var foto = new Promise(function (r) { poster.onload = poster.onerror = r; });
    Promise.all([minimo, foto]).then(terminar);
    setTimeout(terminar, 3000);
  })();

  // ---------- Video del plato del día: solo corre cuando se ve ----------
  (function () {
    var v = $("video-plato"); if (!v) return;
    if (quieto) { v.removeAttribute("loop"); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
      }, { threshold: .2 }).observe(v);
    }
  })();

  // ---------- Horario ----------
  function horaVenezuela() {
    var now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 - 4 * 3600000);
  }
  function fmtHora(h) {
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    var h12 = hh % 12 === 0 ? 12 : hh % 12;
    return h12 + ":" + String(mm).padStart(2, "0") + " " + (hh < 12 ? "am" : "pm");
  }
  function abreEse(dia) { return CONFIG.horario.dias.indexOf(dia) !== -1; }
  function pintarEstado() {
    var el = $("estado"), H = CONFIG.horario, d = horaVenezuela();
    var h = d.getHours() + d.getMinutes() / 60, dia = d.getDay(), texto, abierto = false;
    if (abreEse(dia) && h >= H.abre && h < H.cierra) { abierto = true; texto = T("Abierto ahora, hasta las ", "Open now, until ") + fmtHora(H.cierra); }
    else if (abreEse(dia) && h < H.abre) texto = T("Cerrado ahora. Abre hoy a las ", "Closed now. Opens today at ") + fmtHora(H.abre);
    else {
      var n = 1; while (!abreEse((dia + n) % 7)) n++;
      texto = T("Cerrado ahora. Abre " + (n === 1 ? "mañana" : "el lunes") + " a las ", "Closed now. Opens " + (n === 1 ? "tomorrow" : "on Monday") + " at ") + fmtHora(H.abre);
    }
    texto += T("", " (Venezuela time)");
    el.classList.toggle("abierto", abierto);
    el.textContent = texto;
  }

  // ---------- Tasa BCV ----------
  function pintarTasa(t, fecha) {
    var el = $("tasa");
    tasaFecha = fecha;
    if (!t) { el.textContent = T("Precios en dólares. El monto en bolívares se calcula en el local a la tasa BCV del día.", "Prices in US dollars. The amount in bolivars is worked out in store with the day's BCV rate."); return; }
    var f = fecha ? new Date(fecha).toLocaleDateString(loc(), { day: "numeric", month: "long" }) : T("hoy", "today");
    el.textContent = T("Tasa BCV del " + f + ": " + bs(t) + " por dólar", "BCV rate for " + f + ": " + bs(t) + " per dollar");
  }
  function cargarTasa() {
    var cache = store("smooth_tasa");
    if (cache && Date.now() - cache.guardada < CONFIG.tasaHoras * 3600000) {
      tasa = cache.valor; pintarTasa(tasa, cache.fecha); return Promise.resolve();
    }
    return fetch(CONFIG.tasaUrl, { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var v = j && (j.promedio || j.precio);
        if (!v) throw new Error("sin tasa");
        tasa = v;
        store("smooth_tasa", { valor: v, fecha: j.fechaActualizacion, guardada: Date.now() });
        pintarTasa(v, j.fechaActualizacion);
      })
      .catch(function () {
        if (cache) { tasa = cache.valor; pintarTasa(tasa, cache.fecha); } else pintarTasa(null);
      });
  }

  // ---------- Menú: datos ----------
  var MENU = window.SMOOTH_MENU || [];
  var vistos = {};
  MENU.forEach(function (c) { c.grupos.forEach(function (g) { g.items.forEach(function (it) { vistos[it.n] = (vistos[it.n] || 0) + 1; }); }); });
  function nombrePedido(it, g, c) { return vistos[it.n] > 1 ? it.n + " (" + (g.titulo || c.nombre) + ")" : it.n; }
  function enPedido(nombre) { return !!(window.Carrito && Carrito.items().some(function (i) { return i.nombre === nombre; })); }
  function buscarPlato(ref) {
    var c = MENU.filter(function (x) { return x.id === ref[0]; })[0]; if (!c) return null;
    for (var gi = 0; gi < c.grupos.length; gi++) {
      var g = c.grupos[gi];
      if ((g.titulo || "") !== ref[1]) continue;
      for (var ii = 0; ii < g.items.length; ii++) if (g.items[ii].n === ref[2]) return { c: c, g: g, it: g.items[ii] };
    }
    return null;
  }
  var ICON_MAS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg>';
  var ICON_OK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';
  function botonSumar(nom, visible, attrs) {
    var on = enPedido(nom);
    return '<button type="button" class="sumar" translate="no" ' + attrs + ' aria-pressed="' + on + '" aria-label="' +
      esc((on ? T("Quitar del pedido: ", "Remove from order: ") : T("Sumar al pedido: ", "Add to order: ")) + tr(visible)) + '">' + (on ? ICON_OK : ICON_MAS) + "</button>";
  }
  function precioHTML(n) {
    if (n == null) return '<span class="precio sin">' + T("En el local", "Ask in store") + "</span>";
    return '<span class="precio">' + usd(n) + (tasa ? "<small>" + bs(n * tasa) + "</small>" : "") + "</span>";
  }

  // ---------- Lo que más se pide ----------
  function pintarFavoritos() {
    $("pista").innerHTML = FAVORITOS.map(function (f, i) {
      var p = f.ref && buscarPlato(f.ref);
      var nombre = f.nombre || (p ? p.it.n : f.suelto);
      var conPrecio = p && p.it.usd != null && !f.nombre;
      var accion;
      if (conPrecio) {
        var nom = nombrePedido(p.it, p.g, p.c);
        accion = '<span class="fav__precio">' + usd(p.it.usd) + "</span>" + botonSumar(nom, p.it.n, 'data-fav="' + i + '"');
      } else {
        var msg = T("Hola Smooth, ¿qué " + (nombre === "Muffins" || nombre === "Postres en vaso" ? "sabores de " + nombre.toLowerCase() + " tienen" : "precio tiene " + nombre) + " hoy?",
          "Hi Smooth, " + (nombre === "Muffins" || nombre === "Postres en vaso" ? "which " + tr(nombre).toLowerCase() + " do you have" : "how much is the " + tr(nombre)) + " today?");
        accion = '<span class="fav__precio sin">' + T("En el local", "Ask in store") + '</span><a class="fav__preguntar" href="' + waLink(msg) + '" target="_blank" rel="noopener" data-track="whatsapp_click">' + T("Preguntar", "Ask") + "</a>";
      }
      return '<li class="fav" style="--c:' + f.color + '"><figure><img src="' + f.foto + '" alt="' + esc(tr(nombre)) + T(" de Smooth Lechería", " at Smooth Lechería") + '" loading="lazy" width="720" height="900"></figure>' +
        '<div class="fav__texto"><h3>' + esc(nombre) + "</h3><p>" + esc(f.desc) + '</p><div class="fav__pie">' + accion + "</div></div></li>";
    }).join("");
  }
  $("pista").addEventListener("click", function (e) {
    var b = e.target.closest(".sumar[data-fav]"); if (!b || !window.Carrito) return;
    var f = FAVORITOS[+b.dataset.fav], p = buscarPlato(f.ref); if (!p) return;
    var nom = nombrePedido(p.it, p.g, p.c);
    if (enPedido(nom)) Carrito.quitar(nom); else { Carrito.sumar(nom, p.it.usd); track("agregar_pedido", { item: p.it.n, desde: "favoritos" }); }
  });
  // Barra de avance de la pista (en el teléfono se desliza con el dedo)
  $("pista").addEventListener("scroll", function () {
    var p = $("pista"), max = p.scrollWidth - p.clientWidth;
    $("pista-avance").style.transform = "scaleX(" + (max > 0 ? Math.max(.08, p.scrollLeft / max) : 1) + ")";
  }, { passive: true });

  // ---------- La carta completa ----------
  function pintarCats() {
    $("cats").innerHTML = MENU.map(function (c) {
      return '<a href="#cat-' + c.id + '" data-cat="' + c.id + '">' + esc(c.nombre) + "</a>";
    }).join("");
  }
  function pintarCarta() {
    $("paginas").innerHTML = MENU.map(function (c) {
      var foto = FOTOS_CATEGORIA[c.id];
      var cuantos = c.grupos.reduce(function (s, g) { return s + g.items.length; }, 0);
      return '<article class="pagina' + (foto ? " pagina--foto" : "") + '" id="cat-' + c.id + '" data-cat="' + c.id + '" aria-labelledby="t-' + c.id + '">' +
        '<span class="espiral" aria-hidden="true"></span>' +
        '<header class="pagina__cabeza">' +
          (foto ? '<figure class="pagina__foto"><img src="' + foto + '" alt="' + esc(tr(c.nombre)) + T(" en Smooth Lechería", " at Smooth Lechería") + '" loading="lazy" width="640" height="420"></figure>' : "") +
          '<div><h3 class="banda" id="t-' + c.id + '">' + esc(c.nombre) + "</h3><p>" + cuantos + T(" opciones", " options") + "</p></div>" +
        "</header>" +
        '<div class="pagina__grupos">' + c.grupos.map(function (g, gi) {
          return '<section class="grupo">' + (g.titulo ? "<h4>" + esc(g.titulo) + "</h4>" : "") + '<ul class="items">' +
            g.items.map(function (it, ii) {
              var nom = nombrePedido(it, g, c), img = FOTOS_PLATO[it.n];
              var buscar = sinTildes(it.n + " " + (it.desc || "") + " " + (g.titulo || "") + " " + c.nombre + " " + tr(it.n) + " " + (it.desc ? tr(it.desc) : ""));
              return '<li class="item' + (img ? " item--foto" : "") + '" data-buscar="' + esc(buscar) + '">' +
                (img ? '<img class="item__foto" src="' + img + '" alt="" loading="lazy" width="64" height="64">' : "") +
                '<span class="item__n">' + esc(it.n) + '</span><span class="item__puntos" aria-hidden="true"></span>' + precioHTML(it.usd) +
                (it.usd == null ? '<span class="item__hueco" aria-hidden="true"></span>' : botonSumar(nom, it.n, 'data-i="' + c.id + "|" + gi + "|" + ii + '"')) +
                (it.desc ? '<p class="item__d">' + esc(it.desc) + "</p>" : "") + "</li>";
            }).join("") + "</ul></section>";
        }).join("") + "</div></article>";
    }).join("");
    filtrar();
  }
  // El + suma el producto al pedido; si ya está, lo quita
  $("paginas").addEventListener("click", function (e) {
    var b = e.target.closest(".sumar[data-i]"); if (!b || !window.Carrito) return;
    var p = b.dataset.i.split("|"), c = MENU.filter(function (x) { return x.id === p[0]; })[0];
    var g = c.grupos[+p[1]], it = g.items[+p[2]]; if (!it || it.usd == null) return;
    var nom = nombrePedido(it, g, c);
    if (enPedido(nom)) Carrito.quitar(nom); else { Carrito.sumar(nom, it.usd); track("agregar_pedido", { item: it.n }); }
  });
  // Al sumar o quitar, solo se repintan los botones (sin perder el lugar en la carta)
  document.addEventListener("carrito-cambio", function () {
    document.querySelectorAll(".sumar[data-i]").forEach(function (b) {
      var p = b.dataset.i.split("|"), c = MENU.filter(function (x) { return x.id === p[0]; })[0];
      var g = c.grupos[+p[1]], it = g.items[+p[2]], on = enPedido(nombrePedido(it, g, c));
      b.setAttribute("aria-pressed", on); b.innerHTML = on ? ICON_OK : ICON_MAS;
      b.setAttribute("aria-label", (on ? T("Quitar del pedido: ", "Remove from order: ") : T("Sumar al pedido: ", "Add to order: ")) + tr(it.n));
    });
    pintarFavoritos();
  });

  // Saltar a una categoría: queda justo debajo de la barra de categorías
  function topeFijo() {
    var alto = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--alto-barra")) || 64;
    return alto + $("cats").offsetHeight;
  }
  $("cats").addEventListener("click", function (e) {
    var a = e.target.closest("a[data-cat]"); if (!a) return;
    e.preventDefault();
    if ($("buscar").value) { $("buscar").value = ""; filtrar(); }
    var dest = $("cat-" + a.dataset.cat);
    scrollTo({ top: dest.getBoundingClientRect().top + scrollY - topeFijo() - 12, behavior: quieto ? "auto" : "smooth" });
    marcarCat(a.dataset.cat);
    track("menu_categoria", { categoria: a.dataset.cat });
  });
  // La categoría que se está leyendo queda marcada en la barra
  var catMarcada = null;
  function marcarCat(id) {
    if (id === catMarcada) return; catMarcada = id;
    var cont = $("cats");
    cont.querySelectorAll("a").forEach(function (a) {
      var on = a.dataset.cat === id;
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      if (on) cont.scrollTo({ left: a.offsetLeft - (cont.clientWidth - a.offsetWidth) / 2, behavior: quieto ? "auto" : "smooth" });
    });
  }
  function espiarCats() {
    var linea = topeFijo() + 40, actual = null;
    document.querySelectorAll(".pagina:not([hidden])").forEach(function (p) {
      if (p.getBoundingClientRect().top <= linea) actual = p.dataset.cat;
    });
    marcarCat(actual || (MENU[0] && MENU[0].id));
  }
  addEventListener("scroll", espiarCats, { passive: true });

  // Buscador: deja solo los platos que coinciden, en todas las categorías
  function filtrar() {
    var q = sinTildes($("buscar").value.trim()), res = $("resultado"), total = 0;
    document.querySelectorAll(".pagina").forEach(function (p) {
      var enPag = 0;
      p.querySelectorAll(".grupo").forEach(function (g) {
        var enGrupo = 0;
        g.querySelectorAll(".item").forEach(function (li) {
          var si = q.length < 2 || li.dataset.buscar.indexOf(q) > -1;
          li.hidden = !si; if (si) enGrupo++;
        });
        g.hidden = !enGrupo; enPag += enGrupo;
      });
      p.hidden = !enPag; total += enPag;
    });
    if (q.length < 2) { res.hidden = true; return; }
    res.hidden = false;
    res.textContent = total
      ? total + (total === 1 ? T(" plato con “", " dish with “") : T(" platos con “", " dishes with “")) + $("buscar").value.trim() + "”"
      : T("No encontramos “" + $("buscar").value.trim() + "”. Prueba con otra palabra, como “pasta” o “latte”.", "We couldn't find “" + $("buscar").value.trim() + "”. Try another word, like “pasta” or “latte”.");
  }
  $("buscar").addEventListener("input", function () {
    filtrar();
    var c = $("carta");
    if (c.getBoundingClientRect().top < 0 && $("buscar").value.trim().length > 1) scrollTo({ top: $("paginas").getBoundingClientRect().top + scrollY - topeFijo() - 12 });
  });

  // ---------- El plano: mesas sobre el ladrillo ----------
  var SVGNS = "http://www.w3.org/2000/svg";
  var previo = { mesas: 0, sillas: 0 };
  function el(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function pintarPlano(n) {
    var svg = $("plano");
    var mesas = Math.ceil(n / CONFIG.porMesa);
    var cols = Math.max(1, Math.min(mesas, Math.ceil(Math.sqrt(mesas * 2.2))));
    var filas = Math.ceil(mesas / cols);
    var U = 78;
    var w = Math.max(cols * U, 4.2 * U), h = Math.max(filas * U, 2.4 * U);
    var ox = (w - cols * U) / 2, oy = (h - filas * U) / 2;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var silla = 0;
    for (var m = 0; m < mesas; m++) {
      var cx = ox + (m % cols) * U + U / 2, cy = oy + Math.floor(m / cols) * U + U / 2;
      var g = el("g", {});
      var nueva = m >= previo.mesas;
      var gm = el("g", { "class": nueva ? "pieza" : "" });
      if (nueva) gm.style.animationDelay = Math.min((m - previo.mesas) * 40, 400) + "ms";
      gm.appendChild(el("circle", { cx: cx + 2, cy: cy + 4, r: 20, "class": "mesa-sombra" }));
      gm.appendChild(el("circle", { cx: cx, cy: cy, r: 20, "class": "mesa-top" }));
      g.appendChild(gm);
      var enEsta = Math.min(CONFIG.porMesa, n - m * CONFIG.porMesa);
      var pos = [[0, -31], [31, 0], [0, 31], [-31, 0]];
      for (var c = 0; c < enEsta; c++) {
        var px = cx + pos[c][0], py = cy + pos[c][1];
        var vertical = c % 2 === 0;
        var sw = vertical ? 18 : 12, sh = vertical ? 12 : 18;
        var gs = el("g", { "class": silla >= previo.sillas ? "pieza" : "" });
        if (silla >= previo.sillas) gs.style.animationDelay = Math.min(120 + (silla - previo.sillas) * 25, 700) + "ms";
        gs.appendChild(el("rect", { x: px - sw / 2, y: py - sh / 2, width: sw, height: sh, rx: 5, "class": "silla" }));
        g.appendChild(gs);
        silla++;
      }
      svg.appendChild(g);
    }
    previo = { mesas: mesas, sillas: n };
    $("plano-cartel").textContent = n + (n === 1 ? T(" persona", " person") : T(" personas", " people")) + " · " + mesas + (mesas === 1 ? T(" mesa", " table") : T(" mesas", " tables"));
  }

  // ---------- Formulario de eventos ----------
  var form = $("plan");
  var inPersonas = $("personas");
  function personas() {
    var v = parseInt(inPersonas.value, 10);
    if (isNaN(v)) return 1;
    return Math.max(1, Math.min(CONFIG.maxPersonas, v));
  }
  function setPersonas(v) {
    v = Math.max(1, Math.min(CONFIG.maxPersonas, v));
    inPersonas.value = v;
    $("menos").disabled = v <= 1;
    $("mas").disabled = v >= CONFIG.maxPersonas;
    pintarPlano(v);
  }
  function tipo() { var r = form.querySelector('input[name="tipo"]:checked'); return r ? r.value : ""; }
  function pintarBoton() {
    var comer = tipo() === "Mesa para comer";
    $("boton-texto").textContent = comer ? T("Reservar mi mesa por WhatsApp", "Book my table on WhatsApp") : T("Pedir mi evento por WhatsApp", "Plan my event on WhatsApp");
    form.querySelector(".nota").textContent = comer
      ? T("Smooth te confirma la mesa por WhatsApp.", "Smooth confirms your table on WhatsApp.")
      : T("Smooth te responde con opciones de menú y espacio para tu grupo.", "Smooth replies with menu and space options for your group.");
  }
  function hoyISO() {
    var d = horaVenezuela();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function fechaElegida() {
    var v = $("dia").value; if (!v) return null;
    var p = v.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function pintarHoras() {
    var sel = $("hora"), prev = sel.value, H = CONFIG.horario;
    var f = fechaElegida();
    if (f && !abreEse(f.getDay())) { sel.innerHTML = '<option value="">' + T("Los domingos está cerrado", "Closed on Sundays") + "</option>"; return; }
    var esHoy = $("dia").value === hoyISO();
    var a = horaVenezuela(), ahora = a.getHours() + a.getMinutes() / 60;
    var html = "";
    for (var h = H.abre; h <= H.cierra - 1; h += 0.5) {
      if (esHoy && h < ahora + 0.5) continue;
      html += '<option value="' + h + '">' + fmtHora(h) + "</option>";
    }
    sel.innerHTML = html || '<option value="">' + T("Sin horas hoy, elige otro día", "No times left today, pick another day") + "</option>";
    if (prev && sel.querySelector('option[value="' + prev + '"]')) sel.value = prev;
    else if (sel.querySelector('option[value="12"]')) sel.value = "12";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("error"), nom = $("nombre");
    nom.removeAttribute("aria-invalid");
    var nombre = nom.value.trim();
    if (!nombre) { nom.setAttribute("aria-invalid", "true"); err.textContent = T("Escribe tu nombre o el de la empresa.", "Please write your name or your company's."); err.hidden = false; nom.focus(); return; }
    if (!$("dia").value) { err.textContent = T("Elige el día.", "Please pick a day."); err.hidden = false; $("dia").focus(); return; }
    if (!$("hora").value) { err.textContent = T("Ese día no hay horas disponibles. Elige otro día.", "No times available that day. Please pick another day."); err.hidden = false; $("dia").focus(); return; }
    err.hidden = true;
    var t = tipo(), n = personas(), f = fechaElegida();
    var dia = f.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" });
    var TIPO_EN = { "Fiesta privada": "Private party", "Evento corporativo": "Work meeting", "Cena de empresa": "Company dinner", "Cumpleaños": "Birthday" };
    var ingles = T("", "\n(Customer is writing in English · El cliente habla inglés)");
    var msg;
    if (t === "Mesa para comer") {
      msg = T("Hola Smooth, quiero reservar una mesa.\nNombre: ", "Hi Smooth, I'd like to book a table." + ingles + "\nName: ") + nombre +
        T("\nDía: ", "\nDay: ") + dia + T("\nHora: ", "\nTime: ") + fmtHora(+$("hora").value) + T("\nPersonas: ", "\nPeople: ") + n;
    } else {
      msg = T("Hola Smooth, quiero organizar un evento.\nTipo: " + (t === "Evento corporativo" ? "Reunión de trabajo" : t) + "\nNombre o empresa: ", "Hi Smooth, I'd like to plan an event." + ingles + "\nType: " + (TIPO_EN[t] || t) + "\nName or company: ") + nombre +
        T("\nDía: ", "\nDay: ") + dia + T("\nHora: ", "\nTime: ") + fmtHora(+$("hora").value) + T("\nPersonas: ", "\nPeople: ") + n +
        T("\n\n¿Qué opciones de menú y espacio tienen para nosotros?", "\n\nWhat menu and space options do you have for us?");
    }
    track("reserva_enviada", { tipo: t, personas: n });
    window.open(waLink(msg), "_blank", "noopener");
  });
  form.addEventListener("change", function (e) {
    if (e.target.id === "dia") pintarHoras();
    if (e.target.name === "tipo") pintarBoton();
  });
  $("nombre").addEventListener("input", function () { $("nombre").removeAttribute("aria-invalid"); $("error").hidden = true; });
  inPersonas.addEventListener("input", function () { if (inPersonas.value !== "") pintarPlano(personas()); });
  inPersonas.addEventListener("blur", function () { setPersonas(personas()); });
  $("menos").addEventListener("click", function () { setPersonas(personas() - 1); });
  $("mas").addEventListener("click", function () { setPersonas(personas() + 1); });

  // ---------- Enlaces de WhatsApp ----------
  function pintarEnlaces() {
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = waLink(T(a.dataset.wa, a.dataset.waEn || a.dataset.wa)); a.target = "_blank"; a.rel = "noopener";
    });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-track]"); if (a) track(a.dataset.track);
  });

  // Botón flotante del teléfono: se esconde en la carta (ahí está la barra del pedido) y en el pie
  (function () {
    var f = document.querySelector(".flotante"); if (!f || !("IntersectionObserver" in window)) return;
    var tapan = new Set();
    new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) tapan.add(x.target); else tapan.delete(x.target); });
      f.classList.toggle("oculto", tapan.size > 0);
    }).observe($("carta"));
    new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) tapan.add(x.target); else tapan.delete(x.target); });
      f.classList.toggle("oculto", tapan.size > 0);
    }).observe(document.querySelector(".pie"));
  })();

  // ---------- Inicio ----------
  $("dia").min = hoyISO();
  $("dia").value = hoyISO();
  pintarEstado(); setInterval(pintarEstado, 60000);
  pintarHoras(); pintarBoton();
  setPersonas(personas());
  pintarFavoritos(); pintarCats(); pintarCarta(); pintarEnlaces(); espiarCats();
  cargarTasa().then(pintarCarta);

  // ---------- Botón ES / EN: se vuelve a pintar lo que arma el código ----------
  document.addEventListener("cambio-idioma", function () {
    pintarEstado(); pintarTasa(tasa, tasaFecha); pintarHoras(); pintarBoton(); setPersonas(personas());
    pintarFavoritos(); pintarCats(); pintarCarta(); pintarEnlaces(); catMarcada = null; espiarCats();
  });
})();
