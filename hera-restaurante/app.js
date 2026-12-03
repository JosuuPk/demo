(function () {
  "use strict";

  // ---------- Configuración ----------
  var CONFIG = {
    whatsapp: "584248785965",
    // ID de Google Analytics 4 (G-XXXXXXX). Vacío = sin analítica (demo).
    ga4: "",
    tasaUrl: "https://ve.dolarapi.com/v1/dolares/oficial",
    tasaHoras: 3,
    // Horario en hora de Venezuela (UTC-4). 0 = domingo. Horas decimales; más de 24 = madrugada del día siguiente.
    horario: { 0: [12.5, 21.5], 1: [15, 23], 2: [15, 23], 3: [15, 23], 4: [15, 23], 5: [12.5, 26], 6: [12.5, 26] },
    // Última reserva: esta cantidad de horas antes del cierre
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
  var tasa = null;
  var fmt = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function usd(n) { return "$" + fmt.format(n); }
  function bs(n) { return "Bs " + fmt.format(n); }
  function waLink(msg) {
    return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function norm(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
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
    var suf = hh < 12 ? "am" : "pm";
    var h12 = hh % 12 === 0 ? 12 : hh % 12;
    return h12 + ":" + String(mm).padStart(2, "0") + " " + suf;
  }
  function pintarEstado() {
    var el = $("estado"), H = CONFIG.horario, d = horaVenezuela();
    var h = d.getHours() + d.getMinutes() / 60, dia = d.getDay();
    var hoy = H[dia], ayer = H[(dia + 6) % 7], manana = H[(dia + 1) % 7];
    var texto, abierto = false;
    if (ayer[1] > 24 && h < ayer[1] - 24) {
      abierto = true; texto = "Abierto ahora. Cierra a las " + fmtHora(ayer[1]);
    } else if (h >= hoy[0] && h < hoy[1]) {
      abierto = true; texto = "Abierto ahora. Cierra a las " + fmtHora(hoy[1]);
    } else if (h < hoy[0]) {
      texto = "Cerrado ahora. Abre hoy a las " + fmtHora(hoy[0]);
    } else {
      texto = "Cerrado ahora. Abre mañana a las " + fmtHora(manana[0]);
    }
    el.classList.toggle("is-open", abierto);
    el.textContent = texto;
  }

  // ---------- Tasa BCV ----------
  function pintarTasa(t, fecha) {
    var el = $("tasa");
    if (!t) { el.textContent = "Precios en bolívares a la tasa BCV del día, consúltalos en el local."; return; }
    var f = fecha ? new Date(fecha) : new Date();
    el.textContent = "Tasa BCV del " + f.toLocaleDateString("es-VE", { day: "numeric", month: "long" }) + ": " + bs(t) + " por dólar";
  }
  function cargarTasa() {
    var cache = store("hera_tasa");
    if (cache && Date.now() - cache.guardada < CONFIG.tasaHoras * 3600000) {
      tasa = cache.valor; pintarTasa(tasa, cache.fecha); return Promise.resolve();
    }
    return fetch(CONFIG.tasaUrl, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var v = Number(j.promedio || j.venta || j.compra);
        if (!v) throw new Error("sin tasa");
        tasa = v;
        store("hera_tasa", { valor: v, fecha: j.fechaActualizacion, guardada: Date.now() });
        pintarTasa(v, j.fechaActualizacion);
      })
      .catch(function () {
        if (cache) { tasa = cache.valor; pintarTasa(tasa, cache.fecha); } else pintarTasa(null);
      });
  }

  // ---------- Emblemas (dibujos de línea por categoría) ----------
  var EMBLEMAS = {
    olivo: '<path d="M12 40 C22 30 32 22 44 10"/><path d="M20 32c-6-1-9-5-9-9 5 0 8 3 9 9z"/><path d="M27 26c-1-6 1-10 5-12 1 5-1 9-5 12z"/><path d="M30 23c6 0 10 3 11 7-5 1-9-2-11-7z"/><path d="M37 16c-1-5 1-8 4-10 1 4 0 7-4 10z"/><ellipse cx="18" cy="38" rx="3" ry="4"/>',
    laurel: '<path d="M24 44V14"/><path d="M24 38c-6-1-10-5-11-11 6 1 10 5 11 11z"/><path d="M24 30c-5-1-9-5-9-10 5 1 9 5 9 10z"/><path d="M24 22c-4-1-7-4-7-9 4 1 7 4 7 9z"/><path d="M24 38c6-1 10-5 11-11-6 1-10 5-11 11z"/><path d="M24 30c5-1 9-5 9-10-5 1-9 5-9 10z"/><path d="M24 22c4-1 7-4 7-9-4 1-7 4-7 9z"/>',
    estrella: '<path d="M24 6l4 12 13 .5-10 8 3.5 12.5L24 32l-10.5 7 3.5-12.5-10-8L20 18z"/>',
    copa: '<path d="M14 8h20l-3 14a7 7 0 0 1-14 0z"/><path d="M24 29v11"/><path d="M17 42h14"/><path d="M16 15h16"/>',
    racimo: '<path d="M24 6v6"/><path d="M24 9c4-3 8-3 11 0"/><circle cx="18" cy="17" r="4"/><circle cx="26" cy="17" r="4"/><circle cx="34" cy="17" r="4"/><circle cx="22" cy="25" r="4"/><circle cx="30" cy="25" r="4"/><circle cx="26" cy="33" r="4"/><circle cx="21" cy="40" r="3"/>',
    anfora: '<path d="M19 6h10"/><path d="M20 6v6c-6 3-9 9-9 16 0 8 6 14 13 14s13-6 13-14c0-7-3-13-9-16V6"/><path d="M20 12c-6 0-8 4-6 8"/><path d="M28 12c6 0 8 4 6 8"/><path d="M14 30h20"/>',
    jarra: '<path d="M12 12h20v26a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"/><path d="M32 17h4a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-4"/><path d="M12 12c0-4 3-6 6-5 2-3 7-3 9 0 3-1 6 1 5 5"/><path d="M18 20v14M24 20v14"/>'
  };
  function emblema(nombre, clase) {
    return '<svg class="' + (clase || "emblema") + '" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (EMBLEMAS[nombre] || "") + "</svg>";
  }

  // ---------- Datos del menú ----------
  var MENU = window.HERA_MENU || [];
  function seccion(id) { return MENU.filter(function (s) { return s.id === id; })[0]; }
  function categoria(id) {
    var r = null;
    MENU.forEach(function (s) { s.categorias.forEach(function (c) { if (c.id === id) r = c; }); });
    return r;
  }
  function itemPorKey(key) {
    var p = key.split("|"), c = categoria(p[0]), g = c && c.grupos[Number(p[1])];
    return g && g.items.filter(function (i) { return i.n === p[2]; })[0];
  }

  // ---------- Selección ("mi mesa") ----------
  var sel = store("hera_seleccion") || {};
  Object.keys(sel).forEach(function (k) { if (!itemPorKey(k)) delete sel[k]; });
  function qty(key) { return sel[key] ? sel[key].qty : 0; }

  // ---------- Carta en páginas ----------
  // Cada grupo del menú es una "página" que se pasa de lado, como una carta física.
  // Las filas muestran nombre y precio; la descripción se abre al tocar.
  var secActiva = "cocina", paginaActiva = 0;
  var secEl = $("secciones"), indiceEl = $("indice"), paginasEl = $("paginas"), libroEl = $("libro");
  var numEl = $("pagina-num"), prevBtn = $("prev"), nextBtn = $("next");

  function paginasDe(secId) {
    var out = [];
    seccion(secId).categorias.forEach(function (c) {
      c.grupos.forEach(function (g, gi) { out.push({ c: c, g: g, gi: gi }); });
    });
    return out;
  }
  function filaHTML(it, key) {
    var q = qty(key);
    var precio = '<span class="it-p"><b>' + usd(it.usd) + "</b>" + (tasa ? "<small>" + bs(it.usd * tasa) + "</small>" : "") + "</span>";
    var nombre = '<span class="it-n"><span>' + esc(it.n) + "</span>" +
      (it.perfil ? "<i>" + esc(it.perfil) + "</i>" : "") + "</span>";
    var cuerpo = it.desc
      ? '<details class="it-d"><summary>' + nombre + '<span class="leader" aria-hidden="true"></span>' + precio + "</summary>" +
        '<div class="it-mas">' + (it.img ? '<img src="' + it.img + '" alt="" loading="lazy">' : "") +
        "<p>" + esc(it.desc) + "</p>" + (it.tag ? '<em class="tag">' + esc(it.tag) + "</em>" : "") + "</div></details>"
      : '<div class="it-d it-sola">' + nombre + '<span class="leader" aria-hidden="true"></span>' + precio + "</div>";
    return '<li class="it">' + cuerpo +
      '<button class="add' + (q ? " has" : "") + '" data-key="' + esc(key) + '" aria-label="Agregar ' + esc(it.n) + ' a mi selección">' + (q || "+") + "</button></li>";
  }
  function paginaHTML(p, i, total) {
    var con = p.g.items.some(function (it) { return it.desc; });
    var sufijo = p.c.nombre === p.g.titulo ? "" : '<p class="pag-cat">' + p.c.nombre + "</p>";
    return '<article class="pagina" data-i="' + i + '" aria-label="' + esc(p.c.nombre + ", " + p.g.titulo) + '">' +
      '<header class="pag-head">' +
      (p.c.img ? '<img class="pag-img" src="' + p.c.img + '" alt="" loading="lazy">' : emblema(p.c.emblema, "pag-emb")) +
      "<div>" + sufijo + "<h3>" + p.g.titulo + "</h3>" +
      "<p class=\"pag-meta\">" + p.g.items.length + " opciones" + (con ? " · toca un plato para ver qué lleva" : "") + "</p></div></header>" +
      (p.c.nota && p.gi === 0 ? '<p class="pag-nota">' + p.c.nota + "</p>" : "") +
      (p.g.nota ? '<p class="pag-nota">' + p.g.nota + "</p>" : "") +
      '<ul class="filas">' + p.g.items.map(function (it) { return filaHTML(it, p.c.id + "|" + p.gi + "|" + it.n); }).join("") + "</ul>" +
      '<footer class="pag-pie">' + (i + 1) + " / " + total + "</footer></article>";
  }
  function pintarSecciones() {
    secEl.innerHTML = MENU.map(function (s) {
      return '<button role="tab" data-sec="' + s.id + '" aria-selected="' + (s.id === secActiva) + '">' + s.nombre + "</button>";
    }).join("");
  }
  function pintarLibro() {
    var pags = paginasDe(secActiva);
    indiceEl.innerHTML = pags.map(function (p, i) {
      var nuevaCat = i === 0 || pags[i - 1].c !== p.c;
      return (nuevaCat ? '<span class="ind-cat">' + emblema(p.c.emblema, "ind-emb") + p.c.nombre + "</span>" : "") +
        '<button class="ind" data-ir="' + i + '">' + p.g.titulo + "</button>";
    }).join("");
    paginasEl.innerHTML = pags.map(function (p, i) { return paginaHTML(p, i, pags.length); }).join("");
    marcar(paginaActiva, false);
  }
  function anchoPagina() {
    var p = paginasEl.querySelector(".pagina");
    return p ? p.offsetWidth + parseFloat(getComputedStyle(paginasEl).columnGap || 0) : 1;
  }
  function visibles() { return window.matchMedia("(min-width: 900px)").matches ? 2 : 1; }
  function ajustarAlto() {
    var pags = paginasEl.querySelectorAll(".pagina"), h = 0;
    for (var k = paginaActiva; k < Math.min(pags.length, paginaActiva + visibles()); k++) h = Math.max(h, pags[k].offsetHeight);
    if (h) paginasEl.style.height = h + "px";
  }
  function marcar(i, centrarIndice) {
    var total = paginasEl.children.length;
    paginaActiva = Math.max(0, Math.min(i, total - 1));
    numEl.textContent = "Página " + (paginaActiva + 1) + " de " + total;
    prevBtn.disabled = paginaActiva === 0;
    nextBtn.disabled = paginaActiva >= total - visibles();
    indiceEl.querySelectorAll(".ind").forEach(function (b) {
      var on = Number(b.dataset.ir) === paginaActiva;
      b.setAttribute("aria-current", on ? "true" : "false");
      if (on && centrarIndice) indiceEl.scrollTo({ left: b.offsetLeft - indiceEl.offsetWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
    });
    ajustarAlto();
    pintarVisual();
  }
  // Imagen grande de la categoría activa (solo se ve en computadora)
  var visualImg = $("carta-visual-img"), visualNota = $("carta-visual-nota");
  function pintarVisual() {
    var p = paginasDe(secActiva)[paginaActiva];
    if (!p || !p.c.img) return;
    if (visualImg.getAttribute("src") !== p.c.img) {
      visualImg.classList.add("cambiando");
      setTimeout(function () {
        visualImg.src = p.c.img;
        visualImg.classList.remove("cambiando");
      }, 180);
    }
    visualNota.hidden = !p.c.ia;
  }
  function irAPagina(i) {
    paginasEl.scrollTo({ left: i * anchoPagina(), behavior: "smooth" });
    marcar(i, true);
    var p = paginasDe(secActiva)[i];
    if (p) track("menu_categoria", { categoria: p.c.id + " / " + p.g.titulo });
  }
  var tScroll;
  paginasEl.addEventListener("scroll", function () {
    clearTimeout(tScroll);
    tScroll = setTimeout(function () {
      var i = Math.round(paginasEl.scrollLeft / anchoPagina());
      if (i !== paginaActiva) marcar(i, true);
    }, 80);
  }, { passive: true });
  paginasEl.addEventListener("toggle", function (e) {
    if (e.target.tagName === "DETAILS") {
      ajustarAlto();
      if (e.target.open) track("menu_detalle", { producto: e.target.querySelector(".it-n span").textContent });
    }
  }, true);
  window.addEventListener("resize", function () { marcar(paginaActiva, false); });
  prevBtn.addEventListener("click", function () { irAPagina(paginaActiva - 1); });
  nextBtn.addEventListener("click", function () { irAPagina(paginaActiva + 1); });
  indiceEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ir]");
    if (b) irAPagina(Number(b.dataset.ir));
  });
  secEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-sec]");
    if (!b || b.dataset.sec === secActiva) return;
    secActiva = b.dataset.sec; paginaActiva = 0;
    pintarSecciones(); pintarLibro();
    paginasEl.scrollTo({ left: 0 });
    indiceEl.scrollTo({ left: 0 });
  });
  $("ver-bar").addEventListener("click", function () {
    var otra = MENU.filter(function (x) { return x.id !== secActiva; })[0];
    secActiva = otra.id; paginaActiva = 0;
    pintarSecciones(); pintarLibro();
    paginasEl.scrollTo({ left: 0 }); indiceEl.scrollTo({ left: 0 });
    this.textContent = "Ver la carta de " + MENU.filter(function (x) { return x.id !== secActiva; })[0].nombre.toLowerCase();
    $("carta").scrollIntoView({ block: "start" });
  });

  // ---------- Buscador ----------
  var buscar = $("buscar"), resultados = $("resultados"), vacio = $("carta-empty"), tBuscar;
  function pintarResultados() {
    var q = norm(buscar.value.trim());
    libroEl.hidden = indiceEl.hidden = !!q;
    resultados.hidden = !q;
    if (!q) { vacio.hidden = true; ajustarAlto(); return; }
    var html = "", n = 0;
    MENU.forEach(function (s) {
      s.categorias.forEach(function (c) {
        var filas = "";
        c.grupos.forEach(function (g, gi) {
          g.items.forEach(function (it) {
            var texto = norm([it.n, it.desc, it.perfil, g.titulo, c.nombre].filter(Boolean).join(" "));
            if (texto.indexOf(q) === -1) return;
            n++;
            filas += filaHTML(it, c.id + "|" + gi + "|" + it.n);
          });
        });
        if (filas) html += '<section class="res-grupo"><h4>' + c.nombre + '</h4><ul class="filas">' + filas + "</ul></section>";
      });
    });
    resultados.innerHTML = html;
    vacio.hidden = n > 0;
  }
  buscar.addEventListener("input", function () {
    pintarResultados();
    clearTimeout(tBuscar);
    var q = buscar.value.trim();
    if (q.length > 2) tBuscar = setTimeout(function () { track("menu_busqueda", { termino: q }); }, 1200);
  });

  // ---------- Barra de selección ----------
  var mesaEl = $("mesa"), toggle = $("mesa-toggle"), panel = $("mesa-panel");
  function totales() {
    var cant = 0, total = 0;
    Object.keys(sel).forEach(function (k) { cant += sel[k].qty; total += sel[k].usd * sel[k].qty; });
    return { cant: cant, total: total };
  }
  function lineasSeleccion() {
    var t = totales();
    if (!t.cant) return "";
    return Object.keys(sel).map(function (k) {
      return "• " + sel[k].qty + " × " + sel[k].n + " (" + usd(sel[k].usd) + ")";
    }).join("\n") + "\nTotal aprox.: " + usd(t.total);
  }
  function pintarMesa() {
    var t = totales();
    mesaEl.hidden = t.cant === 0;
    document.body.classList.toggle("con-mesa", t.cant > 0);
    $("mesa-count").textContent = "Tu selección: " + t.cant + (t.cant === 1 ? " producto" : " productos");
    $("mesa-total").textContent = t.cant ? usd(t.total) + (tasa ? "  /  " + bs(t.total * tasa) : "") : "";
    $("mesa-items").innerHTML = Object.keys(sel).map(function (k) {
      var it = sel[k];
      return "<li><span>" + it.qty + " × " + esc(it.n) + "</span>" +
        '<span class="qty"><button data-dec="' + esc(k) + '" aria-label="Quitar uno de ' + esc(it.n) + '">−</button>' +
        '<button data-inc="' + esc(k) + '" aria-label="Agregar otro ' + esc(it.n) + '">+</button></span></li>';
    }).join("");
    var aviso = $("seleccion-aviso");
    aviso.hidden = !t.cant;
    aviso.textContent = t.cant ? "Tu selección de " + t.cant + (t.cant === 1 ? " producto" : " productos") + " (" + usd(t.total) + ") se agregará al mensaje." : "";
    store("hera_seleccion", sel);
  }
  function refrescar() {
    document.querySelectorAll(".add[data-key]").forEach(function (b) {
      var q = qty(b.dataset.key);
      b.classList.toggle("has", q > 0);
      b.textContent = q || "+";
    });
  }
  function repintarTodo() {
    var i = paginaActiva;
    pintarLibro();
    paginasEl.scrollTo({ left: i * anchoPagina() });
    if (buscar.value.trim()) pintarResultados();
  }
  function cambiar(key, delta) {
    var it = itemPorKey(key);
    if (!it) return;
    if (!sel[key]) sel[key] = { n: it.n, usd: it.usd, qty: 0 };
    sel[key].qty += delta;
    if (sel[key].qty <= 0) delete sel[key];
    if (delta > 0) {
      track("agregar_seleccion", { producto: it.n });
      mesaEl.classList.remove("bump"); void mesaEl.offsetWidth; mesaEl.classList.add("bump");
    }
    pintarMesa();
    refrescar();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".add");
    if (b && b.dataset.key) cambiar(b.dataset.key, 1);
  });
  panel.addEventListener("click", function (e) {
    var t = e.target;
    if (t.dataset.inc) cambiar(t.dataset.inc, 1);
    if (t.dataset.dec) cambiar(t.dataset.dec, -1);
  });
  toggle.addEventListener("click", function () {
    var open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  });
  function cerrarPanel() { panel.hidden = true; toggle.setAttribute("aria-expanded", "false"); }
  $("mesa-reservar").addEventListener("click", cerrarPanel);
  $("mesa-clear").addEventListener("click", function () {
    sel = {}; cerrarPanel(); pintarMesa(); refrescar();
  });

  // ---------- Reserva ----------
  var form = $("reserva-form"), horaSel = $("hora"), personas = 2;
  var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var hoyVe = horaVenezuela();
  form.elements.dia.min = iso(hoyVe);
  form.elements.dia.value = iso(hoyVe);

  function pintarHoras() {
    var valor = form.elements.dia.value;
    if (!valor) return;
    var fecha = new Date(valor + "T12:00:00"), rango = CONFIG.horario[fecha.getDay()];
    var ahora = horaVenezuela(), esHoy = valor === iso(ahora);
    var minimo = esHoy ? ahora.getHours() + ahora.getMinutes() / 60 + 0.5 : 0;
    var previa = horaSel.value, opciones = [];
    for (var h = rango[0]; h <= rango[1] - CONFIG.margenReserva; h += 0.5) {
      if (h >= minimo) opciones.push(h);
    }
    var nota = $("reserva-nota");
    if (!opciones.length) {
      horaSel.innerHTML = '<option value="">Sin horarios hoy</option>';
      nota.hidden = false;
      nota.textContent = "Para hoy ya no quedan horarios. Elige otro día.";
      return;
    }
    nota.hidden = true;
    horaSel.innerHTML = opciones.map(function (h) {
      var t = fmtHora(h);
      return '<option value="' + t + '">' + t + "</option>";
    }).join("");
    var preferida = opciones.indexOf(20) !== -1 ? fmtHora(20) : fmtHora(opciones[0]);
    horaSel.value = [].some.call(horaSel.options, function (o) { return o.value === previa; }) ? previa : preferida;
  }
  form.elements.dia.addEventListener("change", pintarHoras);

  form.addEventListener("click", function (e) {
    var b = e.target.closest("[data-step]");
    if (!b) return;
    personas = Math.min(40, Math.max(1, personas + Number(b.dataset.step)));
    $("personas").textContent = personas;
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nota = $("reserva-nota"), nombre = form.elements.nombre.value.trim();
    if (!nombre) {
      nota.hidden = false; nota.textContent = "Escribe a nombre de quién va la reserva.";
      form.elements.nombre.focus(); return;
    }
    if (!horaSel.value) {
      nota.hidden = false; nota.textContent = "Elige un día con horarios disponibles."; return;
    }
    nota.hidden = true;
    var fecha = new Date(form.elements.dia.value + "T12:00:00");
    var f = fecha.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" });
    var motivo = form.querySelector('input[name="motivo"]:checked').value;
    var lineas = lineasSeleccion();
    var msg = "Hola Hera, quiero reservar una mesa.\n" +
      "Nombre: " + nombre + "\n" +
      "Día: " + f + "\n" +
      "Hora: " + horaSel.value + "\n" +
      "Personas: " + personas +
      (motivo ? "\nOcasión: " + motivo : "") +
      (form.elements.mascota.checked ? "\nVamos con nuestro perro." : "") +
      (lineas ? "\n\nNos gustaría pedir:\n" + lineas : "");
    track("reserva_enviada", { personas: personas, ocasion: motivo || "ninguna", con_seleccion: !!lineas });
    window.open(waLink(msg), "_blank", "noopener");
  });

  // Botones que llevan a la reserva con una ocasión marcada
  document.querySelectorAll("[data-motivo]").forEach(function (a) {
    a.addEventListener("click", function () {
      var r = form.querySelector('input[name="motivo"][value="' + a.dataset.motivo + '"]');
      if (r) r.checked = true;
    });
  });

  // ---------- Enlaces de WhatsApp, mapas y redes ----------
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = waLink(a.dataset.msg || "Hola Hera, vengo de su página web.");
    a.target = "_blank";
    a.rel = "noopener";
    a.addEventListener("click", function () { track("whatsapp_click", { origen: a.dataset.wa }); });
  });
  document.querySelectorAll("[data-maps]").forEach(function (a) {
    a.addEventListener("click", function () { track("como_llegar_click", { origen: a.dataset.maps }); });
  });
  document.querySelectorAll("[data-track]").forEach(function (a) {
    a.addEventListener("click", function () { track(a.dataset.track); });
  });

  // ---------- Inicio ----------
  pintarEstado();
  setInterval(pintarEstado, 60000);
  pintarSecciones();
  pintarLibro();
  pintarHoras();
  pintarMesa();
  cargarTasa().then(function () { pintarMesa(); if (tasa) repintarTodo(); });
})();
