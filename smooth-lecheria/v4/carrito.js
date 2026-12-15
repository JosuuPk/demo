/* ============================================================
   Carrito con pasos (Vitrina)
   ------------------------------------------------------------
   1. Revisa tu pedido  ->  2. Tus datos, entrega y pago  ->  WhatsApp
   El mensaje llega al negocio ordenado: cliente, entrega, platos,
   total en $ y en Bs (tasa BCV del día), método y referencia.

   Se configura con window.CARRITO (antes de este archivo):
   {
     negocio: "Nombre",            // sale en el mensaje
     clave: "negocio-carrito",     // dónde se guarda el pedido en el teléfono
     sedes: [{ id, nombre, whatsapp }],   // una o varias
     entregas: ["retiro", "local", "delivery"],
     zonas: [{ nombre: "Centro, Las Garzas", usd: 2 }],  // delivery por zona con su precio
                                   // (también puede ir dentro de cada sede: sedes[i].zonas)
     pagos: [{ id, nombre, nombreEN, bs, ref, datos: [["Banco", "..."], ...] }],
     tasaBCV: 0,                   // respaldo si no carga la del día
     platos: { lista: "#menu li", nombre: "h3", precio: "b" }, // agrega el botón + solo
     abrir: ".barra__cta",         // botón que abre el carrito cuando hay algo
     contador: "#contador",        // número de platos (opcional)
     resumen: "#menu",             // barra "Ver pedido" pegada abajo SOLO mientras se ve esa sección
     ejemplo: true,                // marca los datos de pago como de ejemplo
     tema: "comanda",              // clase .carrito--comanda: cada página le da SU diseño en su CSS
     lateral: true,                // en computadora sale como panel a la derecha
     iconos: false,                // quita los emojis de la ventana (el mensaje los conserva)
     adorno: "<svg>…</svg>",       // dibujo propio junto al título (opcional)
     textos: { titulo1: ["Tu comanda", "Your order"], ... } // claves: titulo1-3, paso1-3, productos,
                                   // seguir, siguiente, entrega, entrega_retiro/local/delivery, zona,
                                   // direccion, pago, nota, enviar, listo, vacio
   }
   API: Carrito.sumar(nombre, precio), Carrito.abrir(), Carrito.items(),
        evento "carrito-cambio" en document.
   Usa T() de idioma.js si está: todo sale en español o inglés.
   ============================================================ */
(function () {
  "use strict";
  var C = window.CARRITO;
  if (!C) return;
  var EN = window.EN || {};
  function T(es, en) { return window.T ? window.T(es, en) : es; }
  function tr(t) { return T(t, EN[t] || t); }
  function enEs() { return !window.idiomaActual || window.idiomaActual() !== "en"; }
  var SEDES = C.sedes || [];
  var ENTREGAS = C.entregas || ["retiro", "local", "delivery"];
  var PAGOS = C.pagos || [];
  var CLAVE = C.clave || "vitrina-carrito";
  /* Textos que cada página puede cambiar para que el carrito hable como el negocio */
  var TEXTOS = C.textos || {};
  function X(k, es, en) { var t = TEXTOS[k]; return t ? T(t[0], t[1] || t[0]) : T(es, en); }
  var ICONOS = C.iconos === false ? {} : Object.assign({ productos: "🛍️", pago: "💳", info: "ⓘ", delivery: "🛵", zona: "📍", retiro: "🛍️", local: "🍽️" }, C.iconos || {});
  function ic(k) { return ICONOS[k] ? ICONOS[k] + " " : ""; }

  /* ---------- Estado ---------- */
  var items = [];
  try { items = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch (e) { items = []; }
  var datos = {};
  try { datos = JSON.parse(localStorage.getItem("vitrina-cliente")) || {}; } catch (e) { datos = {}; }
  var tasa = { valor: C.tasaBCV || 0, fecha: "" };

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch (e) {}
    avisar();
  }
  function avisar() {
    pintarContador();
    document.dispatchEvent(new CustomEvent("carrito-cambio", { detail: { items: items } }));
    if (caja && caja.open) pintar();
  }
  function cuantos() { return items.reduce(function (s, x) { return s + x.n; }, 0); }
  function subtotal() { return items.reduce(function (s, x) { return s + x.precio * x.n; }, 0); }

  /* ---------- Formatos ---------- */
  function usd(n) {
    var t = (Math.round(n * 100) / 100).toFixed(2);
    return "$" + (enEs() ? t.replace(".", ",") : t);
  }
  function bs(n) {
    return "Bs " + (n * tasa.valor).toLocaleString(enEs() ? "es-VE" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function precioDe(texto) {
    var t = String(texto).replace(/[^\d.,]/g, "");
    if (t.indexOf(",") > -1 && t.indexOf(".") > -1) t = t.replace(/\./g, "").replace(",", ".");
    else t = t.replace(",", ".");
    return parseFloat(t) || 0;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Tasa BCV del día (ve.dolarapi.com, gratis y sin clave) ---------- */
  (function () {
    try {
      var g = JSON.parse(localStorage.getItem("vitrina-tasa") || "null");
      if (g && Date.now() - g.t < 6 * 3600e3) { tasa = g.tasa; return; }
    } catch (e) {}
    if (!window.fetch) return;
    fetch("https://ve.dolarapi.com/v1/dolares/oficial").then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.promedio) return;
      tasa = { valor: j.promedio, fecha: (j.fechaActualizacion || "").slice(0, 10) };
      try { localStorage.setItem("vitrina-tasa", JSON.stringify({ t: Date.now(), tasa: tasa })); } catch (e) {}
      if (caja && caja.open) pintar();
    }).catch(function () {});
  })();

  /* ---------- API ---------- */
  function sumar(nombre, precio, n) {
    var x = items.filter(function (i) { return i.nombre === nombre; })[0];
    if (x) x.n += n || 1; else items.push({ nombre: nombre, precio: precio, n: n || 1 });
    guardar();
    var cont = C.contador && document.querySelector(C.contador);
    if (cont) { cont.classList.remove("salta"); void cont.offsetWidth; cont.classList.add("salta"); }
  }
  function cambiar(nombre, paso) {
    items.forEach(function (i) { if (i.nombre === nombre) i.n += paso; });
    items = items.filter(function (i) { return i.n > 0; });
    guardar();
  }
  function quitar(nombre) { items = items.filter(function (i) { return i.nombre !== nombre; }); guardar(); }

  /* ---------- Contador y botón que abre ---------- */
  var barra = null;
  function pintarContador() {
    var n = cuantos();
    var zona = C.resumen && document.querySelector(C.resumen);
    if (zona) {
      if (!barra) {
        barra = document.createElement("div"); barra.className = "carrito-barra";
        barra.innerHTML = '<button type="button" data-carrito></button>';
        zona.appendChild(barra);
      }
      barra.hidden = n === 0;
      barra.firstChild.innerHTML = '<span>🛍️ ' + n + (n === 1 ? T(" plato", " item") : T(" platos", " items")) + " · <b>" + usd(subtotal()) + "</b></span><span>" + T("Ver pedido", "View order") + " →</span>";
    }
    var cont = C.contador && document.querySelector(C.contador);
    if (cont) { cont.hidden = n === 0; cont.textContent = n; }
    document.querySelectorAll(C.abrir || "[data-carrito]").forEach(function (b) {
      if (b.closest(".carrito-barra")) return;
      b.classList.toggle("con-pedido", n > 0);
      var insignia = b.querySelector(".carrito-insignia");
      if (!cont) {
        if (!insignia) { insignia = document.createElement("b"); insignia.className = "carrito-insignia"; b.appendChild(insignia); }
        insignia.hidden = n === 0; insignia.textContent = n;
      }
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest((C.abrir || "[data-carrito]") + ", .carrito-barra button");
    if (!b) return;
    if (cuantos() > 0 || b.hasAttribute("data-carrito")) { e.preventDefault(); abrir(1); }
  });

  /* ---------- Botones + en el menú ---------- */
  function botonesMas() {
    if (!C.platos) return;
    document.querySelectorAll(C.platos.lista).forEach(function (li) {
      if (li.querySelector(".carrito-sumar")) return;
      var nom = li.querySelector(C.platos.nombre), pre = li.querySelector(C.platos.precio);
      if (!nom || !pre || !precioDe(pre.textContent)) return;
      li.classList.add("con-carrito");
      var b = document.createElement("button");
      b.type = "button"; b.className = "carrito-sumar"; b.textContent = "+";
      b.setAttribute("translate", "no");
      b.setAttribute("aria-label", T("Sumar al pedido: ", "Add to order: ") + nom.textContent.trim());
      li.appendChild(b);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".carrito-sumar");
    if (!b) return;
    var li = b.closest(".con-carrito");
    var nom = li.querySelector(C.platos.nombre), pre = li.querySelector(C.platos.precio);
    var visto = nom.cloneNode(true);
    visto.querySelectorAll("small, .plato__desc, .carrito-sumar").forEach(function (x) { x.remove(); });
    var nombre = visto.textContent.replace(/\s+/g, " ").trim();
    if (window.enEspanol) nombre = window.enEspanol(nombre);
    sumar(nombre, precioDe(pre.textContent));
    b.classList.add("listo"); b.textContent = "✓";
    setTimeout(function () { b.classList.remove("listo"); b.textContent = "+"; }, 700);
  });
  if (C.platos) {
    botonesMas();
    var lista = document.querySelector(C.platos.contenedor || "body");
    new MutationObserver(function () { botonesMas(); }).observe(lista, { childList: true, subtree: true });
  }

  /* ---------- La ventana ---------- */
  var caja, paso = 1, enviado = null;
  function crear() {
    caja = document.createElement("dialog");
    caja.className = "carrito" + (C.tema ? " carrito--" + C.tema : "") + (C.lateral ? " carrito--lateral" : "");
    caja.setAttribute("aria-labelledby", "carrito-titulo");
    caja.addEventListener("click", function (e) { if (e.target === caja) cerrar(); });
    caja.addEventListener("close", function () { document.documentElement.classList.remove("carrito-abierto"); });
    caja.addEventListener("click", acciones);
    caja.addEventListener("input", recordar);
    caja.addEventListener("change", function (e) { recordar(e); if (e.target.name === "entrega" || e.target.name === "pago" || e.target.name === "sede" || e.target.name === "zona") pintar(); });
    document.body.appendChild(caja);
  }
  function abrir(p) {
    if (!caja) crear();
    paso = p || 1; enviado = null;
    pintar();
    if (!caja.open) { caja.showModal(); document.documentElement.classList.add("carrito-abierto"); enfocar(); }
  }
  function cerrar() { if (caja && caja.open) caja.close(); }

  /* Recuerda lo que la persona escribe (solo en su teléfono) */
  function recordar(e) {
    var c = e.target;
    if (!c.name || !caja.contains(c)) return;
    datos[c.name] = c.type === "checkbox" ? c.checked : c.value;
    if (datos.recordar !== false) {
      // La referencia, el vuelto y la nota son de este pedido: no se guardan
      var copia = {};
      Object.keys(datos).forEach(function (k) { if (["ref", "vuelto", "nota"].indexOf(k) < 0) copia[k] = datos[k]; });
      try { localStorage.setItem("vitrina-cliente", JSON.stringify(copia)); } catch (er) {}
    } else {
      try { localStorage.removeItem("vitrina-cliente"); } catch (er) {}
    }
  }

  var NOMBRES_ENTREGA = {
    retiro: ["Retiro en tienda", "Pickup", "🛍️"],
    local: ["Comer en el local", "Eat in", "🍽️"],
    delivery: ["Delivery", "Delivery", "🛵"]
  };
  function pago() { return PAGOS.filter(function (p) { return p.id === datos.pago; })[0] || PAGOS[0]; }
  function sede() { return SEDES.filter(function (s) { return s.id === datos.sede; })[0] || SEDES[0]; }
  function entrega() { return ENTREGAS.indexOf(datos.entrega) > -1 ? datos.entrega : ENTREGAS[0]; }
  /* Zonas de delivery con su precio: el cliente ve el costo antes de pedir */
  function zonas() { var s = sede(); return (s && s.zonas) || C.zonas || []; }
  function zona() { return zonas().filter(function (z) { return z.nombre === datos.zona; })[0] || null; }
  function costoDelivery() { var z = zona(); return entrega() === "delivery" && z ? z.usd : 0; }
  function totalFinal() { return subtotal() + costoDelivery(); }

  function campo(nombre, etiqueta, tipo, extra) {
    return '<label class="carrito__campo' + (extra && extra.ancho ? " carrito__campo--ancho" : "") + '"><span>' + etiqueta + "</span>" +
      (tipo === "textarea"
        ? '<textarea name="' + nombre + '" rows="2"' + (extra && extra.ph ? ' placeholder="' + esc(extra.ph) + '"' : "") +
          (extra && extra.auto ? ' autocomplete="' + extra.auto + '"' : "") + (extra && extra.req ? " required" : "") + ">" + esc(datos[nombre] || "") + "</textarea>"
        : '<input name="' + nombre + '" type="' + tipo + '" value="' + esc(datos[nombre] || "") + '"' +
          (extra && extra.modo ? ' inputmode="' + extra.modo + '"' : "") +
          (extra && extra.auto ? ' autocomplete="' + extra.auto + '"' : "") +
          (extra && extra.ph ? ' placeholder="' + esc(extra.ph) + '"' : "") +
          (extra && extra.req ? " required" : "") + ">") +
      "</label>";
  }

  /* Vuelve a dibujar sin perder dónde estaba la persona (scroll y foco) */
  var pasoPintado = 0;
  function pintar() {
    var cu = caja.querySelector(".carrito__cuerpo"), st = cu ? cu.scrollTop : 0;
    var a = document.activeElement, foco = a && caja.contains(a) && a.name ? [a.name, a.type === "radio" ? a.value : null] : null;
    var mismo = pasoPintado === (enviado ? 3 : paso);
    dibujar();
    pasoPintado = enviado ? 3 : paso;
    if (!mismo) return;
    cu = caja.querySelector(".carrito__cuerpo"); if (cu) cu.scrollTop = st;
    if (foco) {
      var el = [].filter.call(caja.querySelectorAll('[name="' + foco[0] + '"]'), function (x) { return foco[1] === null || x.value === foco[1]; })[0];
      if (el) el.focus({ preventScroll: true });
    }
  }
  function dibujar() {
    var total = subtotal(), n = cuantos(), t = tasa.valor;
    var actual = enviado ? 3 : paso;
    var PASOS = [X("paso1", "Pedido", "Order"), X("paso2", "Datos y pago", "Details"), X("paso3", "WhatsApp", "WhatsApp")];
    var h = '<div class="carrito__cabeza">' + (C.adorno ? '<span class="carrito__adorno" aria-hidden="true">' + C.adorno + "</span>" : "") +
      '<h2 id="carrito-titulo">' +
      (enviado ? X("titulo3", "¡Pedido listo!", "Order ready!") : paso === 1 ? X("titulo1", "1. Revisa tu pedido", "1. Review your order") : X("titulo2", "2. Tus datos y el pago", "2. Your details and payment")) +
      '</h2><button type="button" class="carrito__x" data-c="cerrar" aria-label="' + T("Cerrar", "Close") + '">×</button></div>' +
      '<ol class="carrito__pasos" aria-label="' + T("Pasos", "Steps") + '">' + PASOS.map(function (nom, i) {
        var k = i + 1;
        return '<li class="' + (k < actual ? "hecho" : k === actual ? "actual" : "") + '"' + (k === actual ? ' aria-current="step"' : "") + '><span aria-hidden="true">' + k + "</span>" + nom + "</li>";
      }).join("") + "</ol>";

    if (enviado) {
      h += '<div class="carrito__cuerpo carrito__fin"><p class="carrito__fin-icono" aria-hidden="true">✓</p>' +
        "<p>" + X("listo", "Se abrió WhatsApp con tu pedido escrito. Solo tienes que enviarlo.", "WhatsApp opened with your order written out. Just hit send.") + "</p>" +
        '<p><a class="carrito__btn carrito__btn--wa" href="' + esc(enviado) + '" target="_blank" rel="noopener">' + T("¿No se abrió? Toca aquí", "Didn't open? Tap here") + "</a></p></div>" +
        '<div class="carrito__pie"><button type="button" class="carrito__btn carrito__btn--gris" data-c="cerrar">' + T("Cerrar", "Close") + "</button></div>";
      caja.innerHTML = h; return;
    }

    if (paso === 1) {
      if (!n) {
        h += '<div class="carrito__cuerpo carrito__vacio"><p>' + X("vacio", "Tu pedido está vacío.", "Your order is empty.") + "</p><p>" +
          T("Toca + en los platos del menú para agregarlos.", "Tap + on the menu items to add them.") + "</p></div>" +
          '<div class="carrito__pie"><button type="button" class="carrito__btn carrito__btn--gris" data-c="menu">' + T("Ver el menú", "See the menu") + "</button></div>";
        caja.innerHTML = h; return;
      }
      h += '<div class="carrito__cuerpo"><p class="carrito__sub">' + ic("productos") + X("productos", "Productos seleccionados", "Selected items") + '</p><ul class="carrito__lista">' +
        items.map(function (i) {
          var nom = esc(tr(i.nombre));
          return '<li><div><b>' + nom + "</b><small>" + usd(i.precio) + T(" c/u", " each") + "</small></div>" +
            '<div class="carrito__cant"><button type="button" data-c="menos" data-n="' + esc(i.nombre) + '" aria-label="' + T("Quitar uno de ", "Remove one ") + nom + '">−</button>' +
            "<span>" + i.n + '</span><button type="button" data-c="mas" data-n="' + esc(i.nombre) + '" aria-label="' + T("Sumar uno de ", "Add one ") + nom + '">+</button></div>' +
            '<b class="carrito__precio">' + usd(i.precio * i.n) + "</b>" +
            '<button type="button" class="carrito__borrar" data-c="borrar" data-n="' + esc(i.nombre) + '" aria-label="' + T("Quitar ", "Remove ") + nom + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button></li>';
        }).join("") + "</ul>" +
        '<dl class="carrito__cuentas"><div><dt>' + T("Subtotal", "Subtotal") + "</dt><dd>" + usd(total) + "</dd></div>" +
        (ENTREGAS.indexOf("delivery") > -1 ? "<div><dt>" + T("Delivery", "Delivery") + "</dt><dd>" + (zonas().length
          ? T("desde ", "from ") + usd(Math.min.apply(null, zonas().map(function (z) { return z.usd; }))) + T(" según tu zona", " depending on your area")
          : T("se confirma según tu zona", "confirmed by zone")) + "</dd></div>" : "") +
        '</dl><div class="carrito__total"><span>' + T("Total", "Total") + "</span><div><b>" + usd(total) + "</b>" + (t ? "<small>" + bs(total) + "</small>" : "") + "</div></div></div>" +
        '<div class="carrito__pie"><button type="button" class="carrito__btn carrito__btn--gris" data-c="cerrar">' + X("seguir", "Seguir viendo", "Keep browsing") + "</button>" +
        '<button type="button" class="carrito__btn carrito__btn--acento" data-c="siguiente">' + X("siguiente", "Siguiente", "Next") + " →</button></div>";
      caja.innerHTML = h;
      return;
    }

    /* Paso 2 */
    var e = entrega(), p = pago(), s = sede(), cd = costoDelivery(), tf = totalFinal();
    h += '<form class="carrito__cuerpo" id="carrito-form" novalidate>' +
      '<div class="carrito__resumen"><span>' + n + T(" producto(s)", " item(s)") +
      (cd ? "<small>" + usd(total) + " + " + usd(cd) + T(" de delivery", " delivery") + "</small>" : "") +
      '</span><div><b>' + usd(tf) + "</b>" + (t ? "<small>" + bs(tf) + "</small>" : "") + "</div></div>" +
      '<div class="carrito__rejilla">' +
      campo("nombre", T("Nombre *", "First name *"), "text", { auto: "given-name", req: true }) +
      campo("apellido", T("Apellido *", "Last name *"), "text", { auto: "family-name", req: true }) +
      campo("telefono", T("Teléfono WhatsApp *", "WhatsApp number *"), "tel", { modo: "tel", auto: "tel", req: true, ph: T("0412 000 0000", "+1 555 000 0000") }) +
      campo("documento", T("Cédula, RIF o pasaporte", "ID or passport number"), "text", { ph: T("Para la factura (opcional)", "For the receipt (optional)") }) +
      "</div>";

    if (SEDES.length > 1) {
      h += '<fieldset class="carrito__grupo"><legend>' + T("Sede", "Location") + '</legend><div class="carrito__opciones">' +
        SEDES.map(function (x) {
          return '<label><input type="radio" name="sede" value="' + x.id + '"' + (x.id === s.id ? " checked" : "") + "><span>" + esc(x.nombre) + "</span></label>";
        }).join("") + "</div></fieldset>";
    }

    h += '<fieldset class="carrito__grupo"><legend>' + X("entrega", "Tipo de entrega", "How do you want it?") + '</legend><div class="carrito__opciones">' +
      ENTREGAS.map(function (id) {
        var x = NOMBRES_ENTREGA[id];
        return '<label><input type="radio" name="entrega" value="' + id + '"' + (id === e ? " checked" : "") + '><span>' + (ICONOS[id] ? '<i aria-hidden="true">' + ICONOS[id] + "</i> " : "") + X("entrega_" + id, x[0], x[1]) + "</span></label>";
      }).join("") + "</div></fieldset>";
    if (e === "delivery") {
      var zs = zonas(), z = zona();
      if (zs.length) {
        h += '<fieldset class="carrito__grupo carrito__zonas"><legend>' + ic("zona") + X("zona", "Zona de delivery", "Delivery area") + "</legend><div>" +
          zs.map(function (x) {
            return '<label><input type="radio" name="zona" value="' + esc(x.nombre) + '"' + (z && z.nombre === x.nombre ? " checked" : "") + ">" +
              '<span class="carrito__zona-nombre" translate="no">' + esc(x.nombre) + '</span><b class="carrito__zona-precio">+' + usd(x.usd) + "</b></label>";
          }).join("") + "</div></fieldset>";
      }
      h += '<div class="carrito__rejilla">' +
        campo("direccion", X("direccion", "Dirección exacta *", "Exact address *"), "textarea", { auto: "street-address", req: true, ancho: true,
          ph: T("Calle, edificio o casa, y un punto de referencia", "Street, building or house, and a landmark") }) + "</div>" +
        (zs.length ? "" : '<p class="carrito__ayuda">' + ic("delivery") + T("El costo del delivery se confirma por WhatsApp según tu zona.", "The delivery fee is confirmed on WhatsApp based on your area.") + "</p>");
    }

    if (PAGOS.length) {
      h += '<fieldset class="carrito__grupo"><legend>' + ic("pago") + X("pago", "Método de pago", "Payment method") + '</legend><select name="pago" class="carrito__select">' +
        PAGOS.map(function (x) { return '<option value="' + x.id + '"' + (x.id === p.id ? " selected" : "") + ">" + esc(T(x.nombre, x.nombreEN || x.nombre)) + "</option>"; }).join("") +
        "</select></fieldset>";
      if (p.datos && p.datos.length) {
        h += '<div class="carrito__pago"><p class="carrito__pago-titulo"><span>' + ic("info") + T("Datos para el pago", "Payment details") + "</span>" +
          (p.bs && t ? "<em>" + T("En bolívares · Tasa BCV: Bs ", "In bolivars · BCV rate: Bs ") + t.toLocaleString(enEs() ? "es-VE" : "en-US", { maximumFractionDigits: 2 }) + "</em>" : "") + "</p><dl>" +
          p.datos.map(function (d) {
            return "<div><dt>" + esc(tr(d[0])) + "</dt><dd><span>" + esc(d[1]) + '</span><button type="button" data-c="copiar" data-v="' + esc(d[1]) + '">' + T("Copiar", "Copy") + "</button></dd></div>";
          }).join("") +
          (p.bs && t ? "<div><dt>" + T("Monto", "Amount") + "</dt><dd><span>" + bs(tf) + '</span><button type="button" data-c="copiar" data-v="' + (tf * t).toFixed(2) + '">' + T("Copiar", "Copy") + "</button></dd></div>" : "") +
          "</dl>" + (C.ejemplo ? '<p class="carrito__ejemplo">' + T("Datos de ejemplo: se cambian por los del negocio.", "Sample details: they will be replaced with the business's own.") + "</p>" : "") + "</div>";
      }
      if (p.ref) h += '<div class="carrito__rejilla">' + campo("ref", T("Número de referencia *", "Reference number *"), "text", { modo: "numeric", req: true, ancho: true }) + "</div>";
      if (p.vuelto) h += '<div class="carrito__rejilla">' + campo("vuelto", T("¿Con cuánto vas a pagar?", "How much will you pay with?"), "text", { modo: "decimal", ph: T("Para llevarte el vuelto", "So we can bring change"), ancho: true }) + "</div>";
    }

    h += '<div class="carrito__rejilla">' + campo("nota", X("nota", "Nota para la cocina", "Note for the kitchen"), "textarea", { ph: T("Ej.: sin cebolla, salsa aparte", "E.g. no onion, sauce on the side"), ancho: true }) + "</div>" +
      '<label class="carrito__recordar"><input type="checkbox" name="recordar"' + (datos.recordar === false ? "" : " checked") + "> " +
      T("Recordar mis datos en este teléfono", "Remember my details on this phone") + "</label>" +
      '<p class="carrito__error" role="alert"></p></form>' +
      '<div class="carrito__pie"><button type="button" class="carrito__btn carrito__btn--gris" data-c="cerrar">' + T("Cerrar", "Close") + "</button>" +
      '<span class="carrito__der"><button type="button" class="carrito__btn carrito__btn--borde" data-c="atras">← ' + T("Atrás", "Back") + "</button>" +
      '<button type="button" class="carrito__btn carrito__btn--wa" data-c="enviar">' + X("enviar", "Enviar pedido", "Send order") +
      ' <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 12 12 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2s.2-1.1.1-1.2z"/></svg></button></span></div>';
    caja.innerHTML = h;
  }

  function acciones(e) {
    var b = e.target.closest("[data-c]");
    if (!b) return;
    var c = b.dataset.c;
    if (c === "cerrar") cerrar();
    else if (c === "menu") { cerrar(); var m = document.querySelector(C.menu || "#menu"); if (m) m.scrollIntoView({ behavior: "smooth" }); }
    else if (c === "mas") cambiar(b.dataset.n, 1);
    else if (c === "menos") cambiar(b.dataset.n, -1);
    else if (c === "borrar") quitar(b.dataset.n);
    else if (c === "siguiente") { paso = 2; pintar(); enfocar(); }
    else if (c === "atras") { paso = 1; pintar(); enfocar(); }
    else if (c === "copiar") {
      var v = b.dataset.v;
      (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () {
        b.textContent = T("¡Copiado!", "Copied!");
        setTimeout(function () { b.textContent = T("Copiar", "Copy"); }, 1400);
      }).catch(function () {});
    }
    else if (c === "enviar") enviar();
  }
  function enfocar() { var x = caja.querySelector("h2"); if (x) { x.tabIndex = -1; x.focus(); } caja.scrollTop = 0; var cu = caja.querySelector(".carrito__cuerpo"); if (cu) cu.scrollTop = 0; }

  function enviar() {
    var f = caja.querySelector("#carrito-form");
    var err = caja.querySelector(".carrito__error");
    f.querySelectorAll(".falta").forEach(function (x) { x.classList.remove("falta"); });
    if (entrega() === "delivery" && zonas().length && !zona()) {
      var pz = f.querySelector('[name="zona"]');
      f.querySelector(".carrito__zonas").classList.add("falta");
      f.querySelector(".carrito__zonas").scrollIntoView({ block: "center" });
      err.textContent = T("Elige tu zona de delivery.", "Choose your delivery area.");
      if (pz) pz.focus({ preventScroll: true });
      return;
    }
    var faltan = [].filter.call(f.querySelectorAll("[required]"), function (i) { return !i.value.trim(); });
    f.querySelectorAll(".falta").forEach(function (x) { x.classList.remove("falta"); });
    if (faltan.length) {
      faltan.forEach(function (i) { i.classList.add("falta"); });
      err.textContent = T("Completa los campos marcados con *.", "Please fill in the fields marked with *.");
      faltan[0].focus();
      return;
    }
    var tel = (datos.telefono || "").replace(/\D/g, "");
    if (tel.length < 10) {
      var ct = f.querySelector('[name="telefono"]'); ct.classList.add("falta"); ct.focus();
      err.textContent = T("Revisa el teléfono: debe tener al menos 10 números.", "Check the phone number: it needs at least 10 digits.");
      return;
    }
    var s = sede(), e = entrega(), p = pago(), total = subtotal(), t = tasa.valor, z = zona(), tf = totalFinal();
    var L = [];
    L.push("*" + T("NUEVO PEDIDO", "NEW ORDER") + " · " + (C.negocio || "") + (SEDES.length > 1 ? " · " + s.nombre.toUpperCase() : "") + "*");
    if (!enEs()) L.push("🌎 _Customer is writing in English · El cliente habla inglés_");
    L.push("👤 *" + T("Cliente", "Customer") + ":* " + (datos.nombre || "").trim() + " " + (datos.apellido || "").trim());
    L.push("📱 *" + T("Telf", "Phone") + ":* " + datos.telefono.trim());
    if (datos.documento && datos.documento.trim()) L.push("🆔 *" + T("Doc", "ID") + ":* " + datos.documento.trim());
    L.push(NOMBRES_ENTREGA[e][2] + " *" + T("Entrega", "Order type") + ":* " + T(NOMBRES_ENTREGA[e][0], NOMBRES_ENTREGA[e][1]));
    if (e === "delivery") {
      if (z) L.push("📍 *" + T("Zona", "Area") + ":* " + z.nombre);
      L.push("🏠 *" + T("Dirección", "Address") + ":* " + datos.direccion.trim().replace(/\s+/g, " "));
    }
    L.push("-------------------------");
    // Los platos van con su nombre en español: así los reconoce la cocina
    items.forEach(function (i) { L.push("▪️ " + i.n + "x " + i.nombre + " (" + usd(i.precio * i.n) + ")"); });
    L.push("-------------------------");
    L.push(T("Subtotal", "Subtotal") + ": " + usd(total));
    if (e === "delivery") L.push("Delivery: " + (z ? usd(z.usd) : T("por confirmar", "to be confirmed")));
    L.push("*" + T("TOTAL A PAGAR", "TOTAL") + ": " + usd(tf) + "*" + (e === "delivery" && !z ? " + delivery" : ""));
    if (t) L.push("(" + bs(tf) + T(" · tasa BCV ", " · BCV rate ") + t.toLocaleString(enEs() ? "es-VE" : "en-US", { maximumFractionDigits: 2 }) + ")");
    if (p) {
      L.push("");
      L.push("💳 " + T("Método", "Payment") + ": " + T(p.nombre, p.nombreEN || p.nombre));
      if (p.ref) L.push("🔢 Ref: *" + datos.ref.trim() + "*");
      if (p.vuelto && datos.vuelto && datos.vuelto.trim()) L.push("💵 " + T("Paga con", "Pays with") + ": " + datos.vuelto.trim());
    }
    if (datos.nota && datos.nota.trim()) { L.push(""); L.push("📝 " + T("Nota", "Note") + ": " + datos.nota.trim()); }
    var url = "https://wa.me/" + s.whatsapp + "?text=" + encodeURIComponent(L.join("\n"));
    window.open(url, "_blank", "noopener");
    delete datos.ref; delete datos.vuelto; delete datos.nota;
    items = []; guardar();
    enviado = url; pintar();
  }

  document.addEventListener("cambio-idioma", function () { pintarContador(); if (caja && caja.open) pintar(); });
  pintarContador();
  window.Carrito = { sumar: sumar, cambiar: cambiar, quitar: quitar, abrir: abrir, cerrar: cerrar, items: function () { return items.slice(); }, total: subtotal, usd: usd };
})();
