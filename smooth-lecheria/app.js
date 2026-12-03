(function () {
  "use strict";

  // ---------- Configuración ----------
  var CONFIG = {
    whatsapp: "584248688117",
    // ID de Google Analytics 4 (G-XXXXXXX). Vacío = sin analítica (demo).
    ga4: "",
    // Tasa BCV: se consulta en vivo y se guarda unas horas en el navegador.
    tasaUrl: "https://ve.dolarapi.com/v1/dolares/oficial",
    tasaHoras: 3,
    // Horario en hora de Venezuela (UTC-4). 0 = domingo.
    horario: { dias: [1, 2, 3, 4, 5, 6], abre: 8, cierra: 20 }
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
  function track(evento, datos) {
    if (CONFIG.ga4) gtag("event", evento, datos || {});
  }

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
  function norm(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function $(id) { return document.getElementById(id); }
  // "pedido" = pedidos para retirar o comer allá; "local" = reservas y aviso de llegada
  var MODO = document.body.dataset.modo || "pedido";

  // ---------- Estado abierto / cerrado ----------
  function horaVenezuela() {
    var now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 - 4 * 3600000);
  }
  function pintarEstado() {
    var el = $("estado"), h = CONFIG.horario, d = horaVenezuela();
    var hora = d.getHours() + d.getMinutes() / 60;
    var hoy = h.dias.indexOf(d.getDay()) !== -1;
    var abierto = hoy && hora >= h.abre && hora < h.cierra;
    el.classList.toggle("is-open", abierto);
    if (abierto) el.textContent = "Abierto ahora. Cierra a las 8:00 pm";
    else if (hoy && hora < h.abre) el.textContent = "Cerrado ahora. Abre hoy a las 8:00 am";
    else el.textContent = h.dias.indexOf((d.getDay() + 1) % 7) !== -1
      ? "Cerrado ahora. Abre mañana a las 8:00 am"
      : "Cerrado ahora. Abre el lunes a las 8:00 am";
  }

  // ---------- Tasa BCV ----------
  function pintarTasa(t, fecha) {
    var el = $("tasa");
    if (!t) { el.textContent = "Precios en bolívares a la tasa BCV del día, consúltalos en el local."; return; }
    var f = fecha ? new Date(fecha) : new Date();
    el.textContent = "Tasa BCV del " + f.toLocaleDateString("es-VE", { day: "numeric", month: "long" }) + ": " + bs(t) + " por dólar";
  }
  function cargarTasa() {
    var cache = store("smooth_tasa");
    if (cache && Date.now() - cache.guardada < CONFIG.tasaHoras * 3600000) {
      tasa = cache.valor; pintarTasa(tasa, cache.fecha); return Promise.resolve();
    }
    return fetch(CONFIG.tasaUrl, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var v = Number(j.promedio || j.venta || j.compra);
        if (!v) throw new Error("sin tasa");
        tasa = v;
        store("smooth_tasa", { valor: v, fecha: j.fechaActualizacion, guardada: Date.now() });
        pintarTasa(v, j.fechaActualizacion);
      })
      .catch(function () {
        if (cache) { tasa = cache.valor; pintarTasa(tasa, cache.fecha); } else pintarTasa(null);
      });
  }

  // ---------- Datos del menú ----------
  var MENU = window.SMOOTH_MENU || [];
  function cat(id) { return MENU.filter(function (c) { return c.id === id; })[0]; }
  function contar(c) { return c.grupos.reduce(function (n, g) { return n + g.items.length; }, 0); }
  function itemPorKey(key) {
    var p = key.split("|"), c = cat(p[0]), g = c && c.grupos[Number(p[1])];
    return g && g.items.filter(function (i) { return i.n === p[2]; })[0];
  }
  function esNube(g) {
    // Grupos sin precios ni descripciones se muestran como "fichas" compactas.
    return g.items.every(function (it) { return it.usd == null && !it.desc; });
  }

  // ---------- Pedido ----------
  var pedido = store("smooth_pedido") || {};
  Object.keys(pedido).forEach(function (k) { if (!itemPorKey(k)) delete pedido[k]; });
  function qty(key) { return pedido[key] ? pedido[key].qty : 0; }

  // ---------- Piezas de HTML ----------
  function precioHTML(it, ocultarSinPrecio) {
    if (it.usd == null) return ocultarSinPrecio ? "" : '<span class="price price-na">Consultar</span>';
    return '<span class="price"><span class="price-usd">' + usd(it.usd) + "</span>" +
      (tasa ? '<span class="price-bs">' + bs(it.usd * tasa) + "</span>" : "") + "</span>";
  }
  function addBtn(it, key) {
    var q = qty(key);
    return '<button class="add' + (q ? " has" : "") + '" data-key="' + key + '" aria-label="Agregar ' + it.n + ' al pedido">' + (q || "+") + "</button>";
  }
  function filaHTML(it, key, ocultarSinPrecio) {
    return '<li class="item"><div class="item-name"><span>' + it.n + "</span>" +
      (it.tag ? '<em class="tag">' + it.tag + "</em>" : "") +
      (it.desc ? '<p class="item-desc">' + it.desc + "</p>" : "") + "</div>" +
      precioHTML(it, ocultarSinPrecio) + addBtn(it, key) + "</li>";
  }
  function fichaHTML(it, key) {
    var q = qty(key);
    return '<button class="ficha add' + (q ? " has" : "") + '" data-key="' + key + '" aria-label="Agregar ' + it.n + ' al pedido">' +
      "<span>" + it.n + "</span><b>" + (q || "+") + "</b></button>";
  }
  function portadaHTML(c, clase) {
    var p = c.portada || {};
    if (p.img) return '<img class="' + clase + '" src="' + p.img + '" alt="' + (p.alt || "") + '" loading="lazy">';
    return '<div class="' + clase + ' ilus ilus-' + p.ilus + '" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
  }

  // ---------- Portadas (pantalla principal del menú) ----------
  var covers = $("covers");
  function pintarPortadas() {
    covers.innerHTML = MENU.map(function (c) {
      var subt = c.grupos.map(function (g) { return g.titulo; }).filter(Boolean).slice(0, 3).join(", ");
      return '<button class="cover" style="--c:' + c.color + '" data-open="' + c.id + '">' +
        portadaHTML(c, "cover-img") +
        '<span class="cover-text"><strong>' + c.nombre + "</strong>" +
        "<small>" + (subt || contar(c) + " opciones") + "</small></span></button>";
    }).join("");
  }
  covers.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open]");
    if (b) abrirCarta(b.dataset.open, true);
  });

  // ---------- Carta (hoja que se abre por categoría) ----------
  var carta = $("carta"), cartaTabs = $("carta-tabs"), cartaBody = $("carta-body");
  var abierta = null, grupoActivo = 0, ultimoFoco = null;

  function pintarCarta() {
    var c = cat(abierta);
    if (!c) return;
    carta.style.setProperty("--c", c.color);
    var hero = $("carta-hero");
    hero.querySelectorAll(".carta-img").forEach(function (n) { n.remove(); });
    hero.insertAdjacentHTML("afterbegin", portadaHTML(c, "carta-img"));
    $("carta-title").textContent = c.nombre;

    var multi = c.grupos.length > 1;
    cartaTabs.hidden = !multi;
    cartaTabs.innerHTML = multi ? c.grupos.map(function (g, i) {
      return '<button role="tab" class="tab" data-g="' + i + '" aria-selected="' + (i === grupoActivo) + '">' + g.titulo + "</button>";
    }).join("") : "";

    var g = c.grupos[grupoActivo], gi = grupoActivo;
    var sinPrecios = g.items.every(function (it) { return it.usd == null; });
    var notas = [g.nota, sinPrecios ? "Precios en el local o por WhatsApp." : ""].filter(Boolean).join(" ");
    var html = "";
    if (g.img) html += '<img class="grupo-img" src="' + g.img + '" alt="' + g.titulo + ' de Smooth" loading="lazy">';
    if (notas) html += '<p class="grupo-nota">' + notas + "</p>";
    if (esNube(g)) {
      html += '<div class="fichas">' + g.items.map(function (it) { return fichaHTML(it, c.id + "|" + gi + "|" + it.n); }).join("") + "</div>";
    } else {
      html += '<ul class="filas">' + g.items.map(function (it) { return filaHTML(it, c.id + "|" + gi + "|" + it.n, sinPrecios); }).join("") + "</ul>";
    }
    // Siguiente sección para no tener que volver arriba
    if (multi && gi < c.grupos.length - 1) {
      html += '<button class="siguiente" data-g="' + (gi + 1) + '">Seguir con ' + c.grupos[gi + 1].titulo + "</button>";
    }
    cartaBody.innerHTML = html;
  }

  function abrirCarta(id, empujarHistorial) {
    if (!cat(id)) return;
    ultimoFoco = document.activeElement;
    abierta = id; grupoActivo = 0;
    pintarCarta();
    carta.hidden = false;
    document.body.classList.add("no-scroll");
    cartaBody.scrollTop = 0;
    $("carta-close").focus();
    if (empujarHistorial) history.pushState({ carta: id }, "", "#carta-" + id);
    track("menu_categoria", { categoria: id });
  }
  function cerrarCarta() {
    if (carta.hidden) return;
    carta.hidden = true;
    abierta = null;
    document.body.classList.remove("no-scroll");
    if (ultimoFoco) ultimoFoco.focus();
  }
  function cerrarDesdeBoton() {
    if (history.state && history.state.carta) history.back(); else { cerrarCarta(); history.replaceState(null, "", "#menu"); }
  }

  $("carta-close").addEventListener("click", cerrarDesdeBoton);
  carta.addEventListener("click", function (e) { if (e.target === carta) cerrarDesdeBoton(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !carta.hidden) cerrarDesdeBoton(); });
  window.addEventListener("popstate", function () {
    var m = location.hash.match(/^#carta-(.+)$/);
    if (m && cat(m[1])) abrirCarta(m[1], false); else cerrarCarta();
  });
  cartaTabs.addEventListener("click", function (e) {
    var t = e.target.closest("[data-g]");
    if (!t) return;
    grupoActivo = Number(t.dataset.g);
    pintarCarta();
    cartaBody.scrollTop = 0;
    t.scrollIntoView({ inline: "center", block: "nearest" });
  });
  cartaBody.addEventListener("click", function (e) {
    var sig = e.target.closest(".siguiente");
    if (sig) {
      grupoActivo = Number(sig.dataset.g);
      pintarCarta();
      $("carta-hero").scrollIntoView({ block: "start" });
      cartaBody.closest(".carta-sheet").scrollTop = 0;
      var tab = cartaTabs.querySelector('[aria-selected="true"]');
      if (tab) tab.scrollIntoView({ inline: "center", block: "nearest" });
    }
  });

  // ---------- Buscador ----------
  var buscar = $("buscar"), resultados = $("resultados"), vacio = $("menu-empty"), tBuscar;
  function pintarResultados() {
    var q = norm(buscar.value.trim());
    covers.hidden = !!q;
    resultados.hidden = !q;
    if (!q) { vacio.hidden = true; return; }
    var html = "", n = 0;
    MENU.forEach(function (c) {
      var filas = "";
      c.grupos.forEach(function (g, gi) {
        g.items.forEach(function (it) {
          if (norm(it.n + " " + (it.desc || "") + " " + g.titulo + " " + c.nombre).indexOf(q) === -1) return;
          n++;
          filas += filaHTML(it, c.id + "|" + gi + "|" + it.n, false);
        });
      });
      if (filas) html += '<div class="res-cat" style="--c:' + c.color + '"><h3>' + c.nombre + '</h3><ul class="filas">' + filas + "</ul></div>";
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

  // ---------- Barra de pedido ----------
  var orderEl = $("order"), toggle = $("order-toggle"), panel = $("order-panel");

  function pintarPedido() {
    var keys = Object.keys(pedido), cant = 0, total = 0, sinPrecio = false;
    keys.forEach(function (k) {
      cant += pedido[k].qty;
      if (pedido[k].usd == null) sinPrecio = true; else total += pedido[k].usd * pedido[k].qty;
    });
    orderEl.hidden = cant === 0;
    document.body.classList.toggle("con-pedido", cant > 0);
    $("order-count").textContent = cant + (cant === 1 ? " producto" : " productos");
    $("order-total").textContent = total
      ? usd(total) + (tasa ? "  /  " + bs(total * tasa) : "") + (sinPrecio ? " + por confirmar" : "")
      : "Precio por confirmar";
    $("order-items").innerHTML = keys.map(function (k) {
      var it = pedido[k];
      return "<li><span>" + it.qty + " × " + it.n + "</span>" +
        '<span class="qty"><button data-dec="' + k + '" aria-label="Quitar uno de ' + it.n + '">−</button>' +
        '<button data-inc="' + k + '" aria-label="Agregar otro ' + it.n + '">+</button></span></li>';
    }).join("");
    var lineas = keys.map(function (k) {
      var it = pedido[k];
      return "• " + it.qty + " × " + it.n + (it.usd != null ? " (" + usd(it.usd) + ")" : "");
    }).join("\n") + (total ? "\nTotal aprox.: " + usd(total) : "");
    var marcado = document.querySelector('#order-opcion input:checked');
    var opcion = marcado ? marcado.value : "";
    var msg = MODO === "local"
      ? "Hola Smooth, voy en camino al local y me gustaría que me tengan listo:\n" + lineas + "\n\nLlego en aprox. " + opcion + "."
      : "Hola Smooth, quiero hacer este pedido:\n" + lineas + "\n\nEs para " + opcion + ".";
    $("order-send").href = waLink(msg);
    store("smooth_pedido", pedido);
  }

  function refrescar() {
    if (abierta) {
      var sheet = cartaBody.closest(".carta-sheet"), y = sheet.scrollTop;
      pintarCarta(); sheet.scrollTop = y;
    }
    if (buscar.value.trim()) pintarResultados();
  }

  function cambiar(key, delta) {
    var it = itemPorKey(key);
    if (!it) return;
    if (!pedido[key]) pedido[key] = { n: it.n, usd: it.usd, qty: 0 };
    pedido[key].qty += delta;
    if (pedido[key].qty <= 0) delete pedido[key];
    if (delta > 0) {
      track("agregar_al_pedido", { producto: it.n });
      orderEl.classList.remove("bump"); void orderEl.offsetWidth; orderEl.classList.add("bump");
    }
    pintarPedido();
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
  $("order-clear").addEventListener("click", function () {
    pedido = {};
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    pintarPedido();
    refrescar();
  });

  var opcionEl = $("order-opcion");
  if (opcionEl) opcionEl.addEventListener("change", pintarPedido);

  // ---------- Reserva de mesa (versión "local") ----------
  var form = $("reserva-form");
  if (form) {
    var personas = 2, salida = $("personas");
    var dia = form.elements.dia;
    var hoyVe = horaVenezuela();
    var iso = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
    dia.min = iso(hoyVe);
    dia.value = iso(hoyVe);
    form.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]");
      if (!b) return;
      personas = Math.min(30, Math.max(1, personas + Number(b.dataset.step)));
      salida.textContent = personas;
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nota = $("reserva-nota");
      var fecha = new Date(dia.value + "T12:00:00");
      if (fecha.getDay() === 0) {
        nota.hidden = false;
        nota.textContent = "Los domingos Smooth está cerrado. Elige otro día.";
        return;
      }
      nota.hidden = true;
      var f = fecha.toLocaleDateString("es-VE", { weekday: "long", day: "numeric", month: "long" });
      var msg = "Hola Smooth, quiero reservar una mesa.\n" +
        "Nombre: " + form.elements.nombre.value.trim() + "\n" +
        "Día: " + f + "\n" +
        "Hora: " + form.elements.hora.value + "\n" +
        "Personas: " + personas +
        (form.elements.motivo.value ? "\nMotivo: " + form.elements.motivo.value : "");
      track("reserva_enviada", { personas: personas });
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  // ---------- Enlaces de WhatsApp, mapas y llamadas ----------
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    if (a.id !== "order-send") a.href = waLink(a.dataset.msg || "Hola Smooth, vengo de su página web.");
    a.target = "_blank";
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
  pintarPortadas();
  pintarPedido();
  var inicial = location.hash.match(/^#carta-(.+)$/);
  if (inicial && cat(inicial[1])) {
    history.replaceState(null, "", "#menu");
    history.pushState({ carta: inicial[1] }, "", "#carta-" + inicial[1]);
    abrirCarta(inicial[1], false);
  }
  cargarTasa().then(function () { pintarPedido(); refrescar(); });
})();
