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
  var fmtUsd = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var fmtBs = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function usd(n) { return "$" + fmtUsd.format(n); }
  function bs(n) { return "Bs " + fmtBs.format(n); }
  function waLink(msg) {
    return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  // ---------- Estado abierto / cerrado ----------
  function horaVenezuela() {
    var now = new Date();
    var utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc - 4 * 3600000);
  }
  function pintarEstado() {
    var el = document.getElementById("estado");
    var h = CONFIG.horario;
    var d = horaVenezuela();
    var hora = d.getHours() + d.getMinutes() / 60;
    var abierto = h.dias.indexOf(d.getDay()) !== -1 && hora >= h.abre && hora < h.cierra;
    el.classList.toggle("is-open", abierto);
    if (abierto) {
      el.textContent = "Abierto ahora. Cierra a las 8:00 pm";
    } else if (h.dias.indexOf(d.getDay()) !== -1 && hora < h.abre) {
      el.textContent = "Cerrado ahora. Abre hoy a las 8:00 am";
    } else {
      var manana = (d.getDay() + 1) % 7;
      el.textContent = h.dias.indexOf(manana) !== -1
        ? "Cerrado ahora. Abre mañana a las 8:00 am"
        : "Cerrado ahora. Abre el lunes a las 8:00 am";
    }
  }

  // ---------- Tasa BCV ----------
  function pintarTasa(t, fecha) {
    var el = document.getElementById("tasa");
    if (!t) {
      el.textContent = "Precios en bolívares a la tasa BCV del día, consúltalos en el local.";
      return;
    }
    var f = fecha ? new Date(fecha) : new Date();
    el.textContent = "Tasa BCV del " + f.toLocaleDateString("es-VE", { day: "numeric", month: "long" }) + ": " + bs(t) + " por dólar";
  }
  function cargarTasa() {
    var cache = store("smooth_tasa");
    if (cache && Date.now() - cache.guardada < CONFIG.tasaHoras * 3600000) {
      tasa = cache.valor;
      pintarTasa(tasa, cache.fecha);
      return Promise.resolve();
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
        if (cache) { tasa = cache.valor; pintarTasa(tasa, cache.fecha); }
        else pintarTasa(null);
      });
  }

  // ---------- Menú ----------
  var MENU = window.SMOOTH_MENU || [];
  var activa = MENU[0] ? MENU[0].id : null;
  var chips = document.getElementById("chips");
  var lista = document.getElementById("menu-list");
  var buscar = document.getElementById("buscar");
  var vacio = document.getElementById("menu-empty");

  function precioHTML(it, grupoSinPrecios) {
    if (it.usd == null) return grupoSinPrecios ? '<span class="price"></span>' : '<span class="price price-na">Consultar</span>';
    var b = tasa ? '<span class="price-bs">' + bs(it.usd * tasa) + "</span>" : "";
    return '<span class="price"><span class="price-usd">' + usd(it.usd) + "</span>" + b + "</span>";
  }

  function pintarChips() {
    chips.innerHTML = MENU.map(function (c) {
      return '<button role="tab" class="chip" style="--c:' + c.color + '" data-cat="' + c.id + '" aria-selected="' + (c.id === activa) + '">' + c.nombre + "</button>";
    }).join("");
  }

  function norm(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  function itemHTML(it, key, grupoSinPrecios) {
    var qty = pedido[key] ? pedido[key].qty : 0;
    return '<li class="item">' +
      '<div class="item-name"><span>' + it.n + "</span>" +
        (it.tag ? '<em class="tag">' + it.tag + "</em>" : "") +
        (it.desc ? '<p class="item-desc">' + it.desc + "</p>" : "") +
      "</div>" +
      precioHTML(it, grupoSinPrecios) +
      '<button class="add' + (qty ? " has" : "") + '" data-key="' + key + '" aria-label="Agregar ' + it.n + ' al pedido">' +
        (qty ? qty : "+") + "</button>" +
    "</li>";
  }

  function pintarLista() {
    var q = norm(buscar.value.trim());
    var html = "";
    var hay = false;
    MENU.forEach(function (c) {
      if (!q && c.id !== activa) return;
      var bloques = "";
      c.grupos.forEach(function (g, gi) {
        var items = g.items.map(function (it) { return { it: it, key: c.id + "|" + gi + "|" + it.n }; });
        if (q) items = items.filter(function (x) { return norm(x.it.n + " " + (x.it.desc || "") + " " + g.titulo + " " + c.nombre).indexOf(q) !== -1; });
        if (!items.length) return;
        hay = true;
        var sinPrecios = g.items.every(function (it) { return it.usd == null; });
        var nota = [g.nota && !q ? g.nota : "", sinPrecios ? "Precios en el local." : ""].filter(Boolean).join(" ");
        bloques += '<div class="grupo">' +
          (g.titulo ? '<h4 class="grupo-title">' + g.titulo + "</h4>" : "") +
          (nota ? '<p class="grupo-nota">' + nota + "</p>" : "") +
          "<ul>" + items.map(function (x) { return itemHTML(x.it, x.key, sinPrecios); }).join("") + "</ul></div>";
      });
      if (bloques) {
        html += '<div class="cat" style="--c:' + c.color + '">' +
          (q ? '<h3 class="cat-title">' + c.nombre + "</h3>" : "") + bloques + "</div>";
      }
    });
    chips.hidden = !!q;
    vacio.hidden = hay;
    lista.innerHTML = html;
  }

  chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    activa = b.dataset.cat;
    pintarChips();
    pintarLista();
    track("menu_categoria", { categoria: activa });
  });
  var tBuscar;
  buscar.addEventListener("input", function () {
    pintarLista();
    clearTimeout(tBuscar);
    var q = buscar.value.trim();
    if (q.length > 2) tBuscar = setTimeout(function () { track("menu_busqueda", { termino: q }); }, 1200);
  });

  // ---------- Pedido ----------
  var pedido = store("smooth_pedido") || {};
  var orderEl = document.getElementById("order");
  var toggle = document.getElementById("order-toggle");
  var panel = document.getElementById("order-panel");

  function buscarItem(key) {
    var p = key.split("|");
    var c = MENU.filter(function (x) { return x.id === p[0]; })[0];
    var g = c && c.grupos[Number(p[1])];
    return g && g.items.filter(function (i) { return i.n === p[2]; })[0];
  }

  function pintarPedido() {
    var keys = Object.keys(pedido);
    var cant = 0, total = 0, sinPrecio = false;
    keys.forEach(function (k) {
      cant += pedido[k].qty;
      if (pedido[k].usd == null) sinPrecio = true; else total += pedido[k].usd * pedido[k].qty;
    });
    orderEl.hidden = cant === 0;
    document.getElementById("order-count").textContent = cant + (cant === 1 ? " producto" : " productos");
    document.getElementById("order-total").textContent = total
      ? usd(total) + (tasa ? "  /  " + bs(total * tasa) : "") + (sinPrecio ? " + por confirmar" : "")
      : "Precio por confirmar";
    document.getElementById("order-items").innerHTML = keys.map(function (k) {
      var it = pedido[k];
      return '<li><span>' + it.qty + " × " + it.n + "</span>" +
        '<span class="qty"><button data-dec="' + k + '" aria-label="Quitar uno de ' + it.n + '">−</button>' +
        '<button data-inc="' + k + '" aria-label="Agregar otro ' + it.n + '">+</button></span></li>';
    }).join("");
    var msg = "Hola Smooth, quiero hacer este pedido:\n" + keys.map(function (k) {
      var it = pedido[k];
      return "• " + it.qty + " × " + it.n + (it.usd != null ? " (" + usd(it.usd) + ")" : "");
    }).join("\n") + (total ? "\nTotal aprox.: " + usd(total) : "") + "\n\n¿Es para retirar o para comer allá?";
    document.getElementById("order-send").href = waLink(msg);
    store("smooth_pedido", pedido);
  }

  function cambiar(key, delta) {
    var it = buscarItem(key);
    if (!it) return;
    if (!pedido[key]) pedido[key] = { n: it.n, usd: it.usd, qty: 0 };
    pedido[key].qty += delta;
    if (pedido[key].qty <= 0) delete pedido[key];
    if (delta > 0) track("agregar_al_pedido", { producto: it.n });
    pintarPedido();
    pintarLista();
  }

  lista.addEventListener("click", function (e) {
    var b = e.target.closest(".add");
    if (!b) return;
    cambiar(b.dataset.key, 1);
    orderEl.classList.remove("bump");
    void orderEl.offsetWidth;
    orderEl.classList.add("bump");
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
  document.getElementById("order-clear").addEventListener("click", function () {
    pedido = {};
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    pintarPedido();
    pintarLista();
  });

  // ---------- Enlaces de WhatsApp, mapas y llamadas ----------
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    if (a.id !== "order-send") {
      a.href = waLink(a.dataset.msg || "Hola Smooth, vengo de su página web.");
    }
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
  pintarChips();
  pintarLista();
  pintarPedido();
  cargarTasa().then(function () { pintarLista(); pintarPedido(); });
})();
