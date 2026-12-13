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
    // Cuántas personas por mesa se dibujan en el plano
    porMesa: 4,
    maxPersonas: 80
  };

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
  var tasa = null;
  var fmt = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function usd(n) { return "$" + fmt.format(n); }
  function bs(n) { return "Bs " + fmt.format(n); }
  function waLink(msg) { return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function $(id) { return document.getElementById(id); }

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
    if (abreEse(dia) && h >= H.abre && h < H.cierra) { abierto = true; texto = "Abierto ahora, hasta las " + fmtHora(H.cierra); }
    else if (abreEse(dia) && h < H.abre) texto = "Cerrado ahora. Abre hoy a las " + fmtHora(H.abre);
    else {
      var n = 1; while (!abreEse((dia + n) % 7)) n++;
      texto = "Cerrado ahora. Abre " + (n === 1 ? "mañana" : "el lunes") + " a las " + fmtHora(H.abre);
    }
    el.classList.toggle("abierto", abierto);
    el.textContent = texto;
  }

  // ---------- Tasa BCV ----------
  function pintarTasa(t, fecha) {
    var el = $("tasa");
    if (!t) { el.textContent = "Precios en dólares. El monto en bolívares se calcula en el local a la tasa BCV del día."; return; }
    var f = fecha ? new Date(fecha).toLocaleDateString("es-VE", { day: "numeric", month: "long" }) : "hoy";
    el.textContent = "Tasa BCV del " + f + ": " + bs(t) + " por dólar";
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
    var ancho = svg.getBoundingClientRect().width > 560;
    var w = Math.max(cols * U, (ancho ? 4.2 : 4) * U), h = Math.max(filas * U, (ancho ? 3 : 1.6) * U);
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
      gm.appendChild(el("rect", { x: cx - 19, y: cy - 16, width: 40, height: 40, rx: 20, "class": "mesa-sombra" }));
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
    $("plano-cartel").textContent = n + (n === 1 ? " persona" : " personas") + " · " + mesas + (mesas === 1 ? " mesa" : " mesas");
  }

  // ---------- Formulario ----------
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
    $("boton-texto").textContent = comer ? "Reservar mi mesa por WhatsApp" : "Pedir mi evento por WhatsApp";
    form.querySelector(".nota").textContent = comer
      ? "Smooth te confirma la mesa por WhatsApp."
      : "Smooth te responde con opciones de menú y espacio para tu grupo.";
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
    if (f && !abreEse(f.getDay())) { sel.innerHTML = '<option value="">Los domingos está cerrado</option>'; return; }
    var esHoy = $("dia").value === hoyISO();
    var a = horaVenezuela(), ahora = a.getHours() + a.getMinutes() / 60;
    var html = "";
    for (var h = H.abre; h <= H.cierra - 1; h += 0.5) {
      if (esHoy && h < ahora + 0.5) continue;
      html += '<option value="' + h + '">' + fmtHora(h) + "</option>";
    }
    sel.innerHTML = html || '<option value="">Sin horas hoy, elige otro día</option>';
    if (prev && esHoy && sel.querySelector('option[value="' + prev + '"]')) sel.value = prev;
    else if (sel.querySelector('option[value="12"]')) sel.value = "12";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("error"), nom = $("nombre");
    nom.removeAttribute("aria-invalid");
    var nombre = nom.value.trim();
    if (!nombre) { nom.setAttribute("aria-invalid", "true"); err.textContent = "Escribe tu nombre o el de la empresa."; err.hidden = false; nom.focus(); return; }
    if (!$("dia").value) { err.textContent = "Elige el día."; err.hidden = false; $("dia").focus(); return; }
    if (!$("hora").value) { err.textContent = "Ese día no hay horas disponibles. Elige otro día."; err.hidden = false; $("dia").focus(); return; }
    err.hidden = true;
    var t = tipo(), n = personas(), f = fechaElegida();
    var dia = f.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" });
    var msg;
    if (t === "Mesa para comer") {
      msg = "Hola Smooth, quiero reservar una mesa.\nNombre: " + nombre + "\nDía: " + dia + "\nHora: " + fmtHora(+$("hora").value) + "\nPersonas: " + n;
    } else {
      msg = "Hola Smooth, quiero organizar un evento.\nTipo: " + t + "\nNombre o empresa: " + nombre + "\nDía: " + dia + "\nHora: " + fmtHora(+$("hora").value) + "\nPersonas: " + n +
        "\n\n¿Qué opciones de menú y espacio tienen para nosotros?";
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

  // ---------- Menú ----------
  var MENU = window.SMOOTH_MENU || [];
  var catActual = MENU[0] ? MENU[0].id : null;
  function pintarCats() {
    $("cats").innerHTML = MENU.map(function (c) {
      return '<button type="button" aria-pressed="' + (c.id === catActual) + '" data-cat="' + c.id + '">' + esc(c.nombre) + "</button>";
    }).join("");
  }
  function precio(n) {
    if (n == null) return '<span class="item-p sin">En el local</span>';
    return '<span class="item-p">' + usd(n) + (tasa ? "<small>" + bs(n * tasa) + "</small>" : "") + "</span>";
  }
  var grupoActual = 0;
  function pintarLista() {
    var c = MENU.filter(function (x) { return x.id === catActual; })[0]; if (!c) return;
    if (grupoActual >= c.grupos.length) grupoActual = 0;
    var varios = c.grupos.length > 1;
    var sub = varios ? '<div class="sub" aria-label="Tipo en ' + esc(c.nombre) + '">' + c.grupos.map(function (g, gi) {
      return '<button type="button" aria-pressed="' + (gi === grupoActual) + '" data-grupo="' + gi + '">' + esc(g.titulo || c.nombre) + "</button>";
    }).join("") + "</div>" : "";
    $("lista").innerHTML = sub + c.grupos.map(function (g, gi) {
      if (varios && gi !== grupoActual) return "";
      return '<div class="grupo"><h3>' + esc(g.titulo || c.nombre) + '</h3><ul class="items">' +
        g.items.map(function (it) {
          return '<li class="item"><span class="item-n">' + esc(it.n) + "</span>" + precio(it.usd) +
            (it.desc ? '<p class="item-d">' + esc(it.desc) + "</p>" : "") + "</li>";
        }).join("") + "</ul></div>";
    }).join("");
  }
  $("cats").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cat]"); if (!b) return;
    catActual = b.dataset.cat; grupoActual = 0; pintarCats(); pintarLista(); alInicioDeLista();
    track("menu_categoria", { categoria: catActual });
  });
  $("lista").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-grupo]"); if (!b) return;
    grupoActual = +b.dataset.grupo; pintarLista(); alInicioDeLista();
    var cont = $("lista").querySelector(".sub"), on = cont && cont.querySelector('[aria-pressed="true"]');
    if (on) cont.scrollLeft = on.offsetLeft - cont.offsetLeft - (cont.clientWidth - on.offsetWidth) / 2;
    track("menu_grupo", { categoria: catActual, grupo: grupoActual });
  });
  function alInicioDeLista() {
    var l = $("lista"), tope = (document.querySelector(".tira") || {}).offsetHeight || 0;
    var cats = $("cats"); if (getComputedStyle(cats).position === "sticky" && innerWidth < 1000) tope += cats.offsetHeight;
    if (l.getBoundingClientRect().top < tope) {
      scrollTo({ top: scrollY + l.getBoundingClientRect().top - tope - 8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }

  // ---------- Enlaces ----------
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = waLink(a.dataset.wa); a.target = "_blank"; a.rel = "noopener";
  });
  document.querySelectorAll("[data-track]").forEach(function (a) {
    a.addEventListener("click", function () { track(a.dataset.track); });
  });

  // ---------- Inicio ----------
  $("dia").min = hoyISO();
  $("dia").value = hoyISO();
  pintarEstado(); setInterval(pintarEstado, 60000);
  pintarHoras(); pintarBoton();
  setPersonas(personas());
  pintarCats(); pintarLista();
  cargarTasa().then(pintarLista);
})();
