(function () {
  "use strict";

  // ---------- Configuración ----------
  var CONFIG = {
    whatsapp: "584248785965",
    // ID de Google Analytics 4 (G-XXXXXXX). Vacío = sin analítica (demo).
    ga4: "",
    tasaUrl: "https://ve.dolarapi.com/v1/dolares/oficial",
    tasaHoras: 3,
    // Hora de Venezuela (UTC-4). 0 = domingo. Más de 24 = madrugada del día siguiente.
    horario: { 0: [12.5, 21.5], 1: [15, 23], 2: [15, 23], 3: [15, 23], 4: [15, 23], 5: [12.5, 26], 6: [12.5, 26] },
    margenReserva: 1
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
  // T("español", "english"): idioma.js decide cuál se ve (botón ES / EN)
  function T(es, en) { return window.T ? window.T(es, en) : es; }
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
  function $(id) { return document.getElementById(id); }

  // ---------- Horario ----------
  function horaVenezuela() {
    var now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 - 4 * 3600000);
  }
  function fmtHora(h) {
    h = h % 24;
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    var h12 = hh % 12 === 0 ? 12 : hh % 12;
    return h12 + ":" + String(mm).padStart(2, "0") + " " + (hh < 12 ? "am" : "pm");
  }
  function pintarEstado() {
    var el = $("estado"), H = CONFIG.horario, d = horaVenezuela();
    var h = d.getHours() + d.getMinutes() / 60, dia = d.getDay();
    var hoy = H[dia], ayer = H[(dia + 6) % 7], manana = H[(dia + 1) % 7];
    var texto, abierto = false;
    if (ayer[1] > 24 && h < ayer[1] - 24) { abierto = true; texto = T("Abierto ahora, hasta las ", "Open now, until ") + fmtHora(ayer[1]); }
    else if (h >= hoy[0] && h < hoy[1]) { abierto = true; texto = T("Abierto ahora, hasta las ", "Open now, until ") + fmtHora(hoy[1]); }
    else if (h < hoy[0]) texto = T("Cerrado ahora. Abre hoy a las ", "Closed now. Opens today at ") + fmtHora(hoy[0]);
    else texto = T("Cerrado ahora. Abre mañana a las ", "Closed now. Opens tomorrow at ") + fmtHora(manana[0]);
    texto += T("", " (Venezuela time)");
    el.classList.toggle("abierto", abierto);
    el.textContent = texto;
  }

  // ---------- Tasa BCV ----------
  function pintarTasa(t, fecha) {
    var el = $("tasa");
    tasaFecha = fecha;
    if (!t) { el.textContent = T("Precios en dólares. El monto en bolívares se calcula en el local a la tasa BCV del día.", "Prices in US dollars. The amount in bolivars is worked out at the restaurant with the day's BCV rate."); return; }
    var f = fecha ? new Date(fecha).toLocaleDateString(loc(), { day: "numeric", month: "long" }) : T("hoy", "today");
    el.textContent = T("Tasa BCV del " + f + ": " + bs(t) + " por dólar", "BCV rate for " + f + ": " + bs(t) + " per dollar");
  }
  function cargarTasa() {
    var cache = store("hera_tasa");
    if (cache && Date.now() - cache.guardada < CONFIG.tasaHoras * 3600000) {
      tasa = cache.valor; pintarTasa(tasa, cache.fecha); return Promise.resolve();
    }
    return fetch(CONFIG.tasaUrl, { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var v = j && (j.promedio || j.precio);
        if (!v) throw new Error("sin tasa");
        tasa = v;
        store("hera_tasa", { valor: v, fecha: j.fechaActualizacion, guardada: Date.now() });
        pintarTasa(v, j.fechaActualizacion);
      })
      .catch(function () {
        if (cache) { tasa = cache.valor; pintarTasa(tasa, cache.fecha); } else pintarTasa(null);
      });
  }

  // ---------- La banda ----------
  var form = $("reserva");
  var personas = 2;
  var brilloTimer = null;
  var DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  var MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

  function ocasion() { var r = form.querySelector('input[name="ocasion"]:checked'); return r ? r.value : ""; }
  function nombre() { return $("nombre").value.trim(); }
  function fechaElegida() {
    var v = $("dia").value; if (!v) return null;
    var p = v.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function textoBanda() {
    var n = nombre(), o = ocasion();
    if (o === "Cumpleaños") return n ? T("Feliz cumpleaños, ", "Happy birthday, ") + n : T("Feliz cumpleaños", "Happy birthday");
    if (o === "Aniversario") return n ? T("Feliz aniversario, ", "Happy anniversary, ") + n : T("Feliz aniversario", "Happy anniversary");
    if (o === "Karaoke") return n ? T("Noche de karaoke de " + n, n + "'s karaoke night") : T("Noche de karaoke", "Karaoke night");
    if (o === "Reunión de trabajo") return n ? T("Mesa de trabajo de " + n, n + "'s work table") : T("Mesa de trabajo", "Work table");
    return n ? T("Mesa de " + n, n + "'s table") : T("Mesa para ", "Table for ") + personas;
  }
  function detalleBanda() {
    var partes = [];
    var f = fechaElegida();
    if (f) partes.push(T(DIAS[f.getDay()] + " " + f.getDate() + " " + MESES[f.getMonth()], f.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })));
    var h = $("hora").value; if (h) partes.push(fmtHora(+h));
    partes.push(personas + (personas === 1 ? T(" persona", " person") : T(" personas", " people")));
    return partes.length ? partes.join(" · ") : "Hera · Lechería";
  }
  function pintarBanda(conBrillo) {
    var t = textoBanda();
    var el = $("banda-texto");
    el.classList.toggle("larga", t.length > 20);
    if (el.textContent !== t) {
      el.textContent = t;
      if (conBrillo) {
        var b = $("banda");
        clearTimeout(brilloTimer);
        brilloTimer = setTimeout(function () {
          b.classList.remove("brilla"); void b.offsetWidth; b.classList.add("brilla");
        }, 220);
      }
    }
    $("banda-detalle").textContent = detalleBanda();
    $("nombre-label").textContent = ocasion() === "Cumpleaños" || ocasion() === "Aniversario"
      ? T("¿A quién celebramos?", "Who are we celebrating?") : T("Nombre para la reserva", "Name for the booking");
  }

  // ---------- Horas disponibles ----------
  function hoyISO() {
    var d = horaVenezuela();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function pintarHoras() {
    var sel = $("hora"), previo = sel.value;
    var f = fechaElegida() || horaVenezuela();
    var r = CONFIG.horario[f.getDay()];
    var esHoy = $("dia").value === hoyISO();
    var ahora = horaVenezuela(); var hAhora = ahora.getHours() + ahora.getMinutes() / 60;
    var html = "", hay = false;
    for (var h = r[0]; h <= r[1] - CONFIG.margenReserva; h += 0.5) {
      if (esHoy && h < hAhora + 0.5) continue;
      html += '<option value="' + h + '">' + fmtHora(h) + (h >= 24 ? T(" (madrugada)", " (after midnight)") : "") + "</option>";
      hay = true;
    }
    sel.innerHTML = hay ? html : '<option value="">' + T("Sin horas hoy, elige otro día", "No times left today, pick another day") + "</option>";
    if (previo && sel.querySelector('option[value="' + previo + '"]')) sel.value = previo;
    if ((!previo || !esHoy) && sel.querySelector('option[value="20"]')) sel.value = "20";
  }

  function pintarPersonas() {
    $("personas").textContent = personas;
    $("menos").disabled = personas <= 1;
    $("mas").disabled = personas >= 40;
  }

  // ---------- Carta ----------
  var MENU = window.HERA_MENU || [];
  var secActual = MENU[0] ? MENU[0].id : null;
  var catActual = null;
  // Nombres repetidos en la carta (p. ej. el mismo vino por copa y en botella): se distinguen con el grupo
  var vistos = {};
  MENU.forEach(function (s) { s.categorias.forEach(function (c) { c.grupos.forEach(function (g) { g.items.forEach(function (it) { vistos[it.n] = (vistos[it.n] || 0) + 1; }); }); }); });
  function nombrePedido(it, g, c) { return vistos[it.n] > 1 ? it.n + " (" + (g.titulo || c.nombre) + ")" : it.n; }
  function enPedido(nombre) { return !!(window.Carrito && Carrito.items().some(function (i) { return i.nombre === nombre; })); }

  function seccion() { for (var i = 0; i < MENU.length; i++) if (MENU[i].id === secActual) return MENU[i]; return null; }
  function itemPorClave(k) {
    var p = k.split("|");
    for (var i = 0; i < MENU.length; i++) for (var j = 0; j < MENU[i].categorias.length; j++) {
      var c = MENU[i].categorias[j];
      if (c.id === p[0]) {
        var g = c.grupos[+p[1]]; if (!g) return null;
        for (var x = 0; x < g.items.length; x++) if (g.items[x].n === p[2]) return g.items[x];
      }
    }
    return null;
  }
  var ICON_MAS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg>';
  var ICON_OK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>';

  function precioHTML(n) {
    if (n == null) return '<span class="item-p">' + T("Consultar", "Ask") + "</span>";
    return '<span class="item-p">' + usd(n) + (tasa ? "<small>" + bs(n * tasa) + "</small>" : "") + "</span>";
  }
  function pintarSecciones() {
    $("secciones").innerHTML = MENU.map(function (s) {
      return '<button type="button" role="tab" aria-selected="' + (s.id === secActual) + '" data-sec="' + s.id + '">' + esc(s.nombre) + "</button>";
    }).join("");
  }
  function pintarCats() {
    var s = seccion(); if (!s) return;
    if (!catActual || !s.categorias.some(function (c) { return c.id === catActual; })) catActual = s.categorias[0].id;
    $("cats").innerHTML = s.categorias.map(function (c) {
      return '<button type="button" aria-pressed="' + (c.id === catActual) + '" data-cat="' + c.id + '">' + esc(c.nombre) + "</button>";
    }).join("");
  }
  var grupoActual = 0;
  function medirBarra() {
    var b = document.querySelector(".barra");
    if (b) document.documentElement.style.setProperty("--alto-barra", b.offsetHeight + "px");
  }
  medirBarra(); window.addEventListener("resize", medirBarra);
  function pintarSub() {
    var s = seccion(); if (!s) return;
    var c = s.categorias.filter(function (x) { return x.id === catActual; })[0];
    var sub = $("subcats");
    if (!c || c.grupos.length < 2) { sub.innerHTML = ""; sub.hidden = true; grupoActual = 0; return; }
    if (grupoActual >= c.grupos.length) grupoActual = 0;
    sub.hidden = false;
    sub.innerHTML = c.grupos.map(function (g, gi) {
      return '<button type="button" aria-pressed="' + (gi === grupoActual) + '" data-grupo="' + gi + '">' + esc(g.titulo || c.nombre) +
        ' <span class="sub-n">' + g.items.length + "</span></button>";
    }).join("");
  }
  function centrarChip(cont) {
    var b = cont.querySelector('[aria-pressed="true"]'); if (!b) return;
    cont.scrollLeft = b.offsetLeft - (cont.clientWidth - b.offsetWidth) / 2;
  }
  function alInicioDeLista() {
    var l = $("lista"), nav = document.querySelector(".carta-nav"), barra = document.querySelector(".barra");
    var tope = (barra ? barra.offsetHeight : 0) + (nav ? nav.offsetHeight : 0);
    var top = l.getBoundingClientRect().top;
    if (top < tope) scrollTo({ top: scrollY + top - tope - 8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function pintarLista() {
    var s = seccion(); if (!s) return;
    var c = s.categorias.filter(function (x) { return x.id === catActual; })[0];
    var html = (c.nota ? '<p class="grupo-nota">' + esc(c.nota) + "</p>" : "");
    html += c.grupos.map(function (g, gi) {
      if (c.grupos.length > 1 && gi !== grupoActual) return "";
      return '<div class="grupo"><h3>' + esc(g.titulo || c.nombre) + "</h3>" +
        (g.nota ? '<p class="grupo-nota">' + esc(g.nota) + "</p>" : "") +
        '<ul class="items">' + g.items.map(function (it) {
          var key = c.id + "|" + gi + "|" + it.n;
          var on = enPedido(nombrePedido(it, g, c));
          return '<li class="item"><div><span class="item-n">' + esc(it.n) + "</span>" +
            (it.perfil ? '<span class="item-perfil">' + esc(it.perfil) + "</span>" : "") + "</div>" +
            precioHTML(it.usd) +
            (it.usd == null ? "" : '<button type="button" class="add" translate="no" data-key="' + esc(key) + '" aria-pressed="' + on + '" aria-label="' + (on ? T("Quitar del pedido: ", "Remove from order: ") : T("Sumar al pedido: ", "Add to order: ")) + esc(it.n) + '">' + (on ? ICON_OK : ICON_MAS) + "</button>") +
            (it.desc ? '<p class="item-d">' + esc(it.desc) + "</p>" : "") + "</li>";
        }).join("") + "</ul></div>";
    }).join("");
    $("lista").innerHTML = html;
  }
  function pintarCarta() { pintarSecciones(); pintarCats(); pintarSub(); pintarLista(); }

  $("secciones").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-sec]"); if (!b) return;
    secActual = b.dataset.sec; catActual = null; grupoActual = 0; pintarCarta(); alInicioDeLista();
    track("menu_categoria", { seccion: secActual });
  });
  $("cats").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cat]"); if (!b) return;
    catActual = b.dataset.cat; grupoActual = 0; pintarCats(); pintarSub(); pintarLista(); alInicioDeLista();
    track("menu_categoria", { categoria: catActual });
  });
  $("subcats").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-grupo]"); if (!b) return;
    grupoActual = +b.dataset.grupo; pintarSub(); pintarLista(); alInicioDeLista();
    centrarChip($("subcats"));
    track("menu_grupo", { categoria: catActual, grupo: grupoActual });
  });
  $("lista").addEventListener("click", function (e) {
    var b = e.target.closest(".add"); if (!b) return;
    if (!window.Carrito) return;
    var p = b.dataset.key.split("|"), c = null;
    MENU.forEach(function (s) { s.categorias.forEach(function (x) { if (x.id === p[0]) c = x; }); });
    var g = c && c.grupos[+p[1]], it = itemPorClave(b.dataset.key);
    if (!it || it.usd == null) return;
    var nom = nombrePedido(it, g, c);
    if (enPedido(nom)) Carrito.quitar(nom);
    else { Carrito.sumar(nom, it.usd); track("agregar_pedido", { item: it.n }); }
  });
  // Cuando el pedido cambia (aquí o dentro del carrito), se repinta la carta y el aviso de la reserva
  document.addEventListener("carrito-cambio", function () { pintarLista(); pintarMesa(); });

  function lineasSeleccion() {
    var total = 0, lineas = [];
    (window.Carrito ? Carrito.items() : []).forEach(function (i) {
      lineas.push("• " + i.n + "x " + i.nombre + " (" + usd(i.precio * i.n) + ")");
      total += i.precio * i.n;
    });
    return { lineas: lineas, total: total };
  }
  function pintarMesa() {
    var items = window.Carrito ? Carrito.items() : [];
    var n = items.reduce(function (s, i) { return s + i.n; }, 0);
    var aviso = $("seleccion-aviso");
    aviso.hidden = n === 0;
    aviso.textContent = n ? T("Va con " + n + (n === 1 ? " plato" : " platos") + " de tu pedido para tener listos.", "Includes " + n + (n === 1 ? " dish" : " dishes") + " from your order, ready when you arrive.") : "";
  }

  // ---------- Envío ----------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("error"), nom = $("nombre");
    nom.removeAttribute("aria-invalid");
    if (!nombre()) { nom.setAttribute("aria-invalid", "true"); err.textContent = T("Escribe un nombre para la reserva.", "Please write a name for the booking."); err.hidden = false; nom.focus(); return; }
    if (!$("dia").value) { err.textContent = T("Elige el día de tu reserva.", "Please pick the day of your booking."); err.hidden = false; $("dia").focus(); return; }
    if (!$("hora").value) { err.textContent = T("Ese día ya no quedan horas. Elige otro día.", "No times left that day. Please pick another day."); err.hidden = false; $("dia").focus(); return; }
    err.hidden = true;
    var f = fechaElegida(), o = ocasion();
    var OCASION_EN = { "Cumpleaños": "Birthday", "Aniversario": "Anniversary", "Karaoke": "Karaoke", "Reunión de trabajo": "Work meeting" };
    var msg = T("Hola Hera, quiero reservar una mesa.", "Hi Hera, I'd like to book a table. (Customer is writing in English · El cliente habla inglés)") + "\n" +
      T("Nombre: ", "Name: ") + nombre() + "\n" +
      T("Día: ", "Day: ") + f.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" }) + "\n" +
      T("Hora: ", "Time: ") + fmtHora(+$("hora").value) + "\n" +
      T("Personas: ", "People: ") + personas + "\n" +
      (o ? T("Ocasión: " + o, "Occasion: " + (OCASION_EN[o] || o)) + "\n" : "") +
      ($("mascota").checked ? T("Vamos con nuestro perro.", "We're bringing our dog.") + "\n" : "");
    var sel = lineasSeleccion();
    if (sel.lineas.length) {
      msg += "\n" + T("Nos gustaría pedir:", "We'd like to order:") + "\n" + sel.lineas.join("\n") + "\n" + T("Total aprox.: ", "Approx. total: ") + usd(sel.total) + "\n";
    }
    track("reserva_enviada", { personas: personas, ocasion: o || "ninguna", platos: sel.lineas.length });
    window.open(waLink(msg.trim()), "_blank", "noopener");
  });

  // ---------- Eventos del formulario ----------
  form.addEventListener("change", function (e) {
    if (e.target.id === "dia") pintarHoras();
    pintarBanda(e.target.name === "ocasion");
  });
  var tecleo = null;
  $("nombre").addEventListener("input", function () {
    $("nombre").removeAttribute("aria-invalid"); $("error").hidden = true;
    pintarBanda(false);
    clearTimeout(tecleo);
    tecleo = setTimeout(function () { var b = $("banda"); b.classList.remove("brilla"); void b.offsetWidth; b.classList.add("brilla"); }, 600);
  });
  $("menos").addEventListener("click", function () { if (personas > 1) { personas--; pintarPersonas(); pintarBanda(false); } });
  $("mas").addEventListener("click", function () { if (personas < 40) { personas++; pintarPersonas(); pintarBanda(false); } });

  document.querySelectorAll("[data-ocasion]").forEach(function (b) {
    b.addEventListener("click", function () {
      var r = form.querySelector('input[name="ocasion"][value="' + b.dataset.ocasion + '"]');
      if (r) r.checked = true;
      pintarBanda(true);
      document.getElementById("inicio").scrollIntoView({ behavior: "smooth" });
      setTimeout(function () { $("nombre").focus({ preventScroll: true }); }, 500);
    });
  });
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = waLink(a.dataset.wa);
    a.target = "_blank"; a.rel = "noopener";
  });
  document.querySelectorAll("[data-track]").forEach(function (a) {
    a.addEventListener("click", function () { track(a.dataset.track); });
  });

  // ---------- Inicio ----------
  $("dia").min = hoyISO();
  $("dia").value = hoyISO();
  pintarEstado(); setInterval(pintarEstado, 60000);
  pintarHoras(); pintarPersonas(); pintarBanda(false);
  pintarCarta(); pintarMesa();
  cargarTasa().then(function () { pintarLista(); pintarMesa(); });

  // ---------- Botón ES / EN: se vuelve a pintar lo que arma el código ----------
  document.addEventListener("cambio-idioma", function () {
    pintarEstado(); pintarTasa(tasa, tasaFecha); pintarHoras(); pintarBanda(false); pintarCarta(); pintarMesa();
  });
})();
