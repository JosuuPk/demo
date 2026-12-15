/* ============================================================
   Tentaciones y Pecados · versión 2 (la carta completa)
   - Pinta las 250 opciones de js/menu.js por secciones.
   - Buscador que mira toda la carta.
   - Barra de secciones que acompaña al bajar (categorias-fijas.js)
     y marca la sección en la que estás.
   - Botón + / − en cada plato, conectado al carrito (carrito.js).
   ============================================================ */
(function () {
  "use strict";
  var WHATSAPP = "584121495836";
  var MENU = window.TYP_MENU || [];
  var U = "https://images.unsplash.com/photo-";
  function foto(id, w) { return U + id + "?w=" + (w || 640) + "&q=70&auto=format&fit=crop"; }

  /* Fotos de ejemplo (Unsplash) hasta tener las del local */
  var FOTO_SECCION = {
    promos: ["1594212699903-ec8a3eca50f5", "Hamburguesa con papas fritas"],
    sushi: ["1730900737644-e146f78db8e7", "Roll de sushi tomado con palillos"],
    burgers: ["1586190848861-99aa4a171e90", "Hamburguesa con queso, lechuga y tomate"]
  };
  /* Los destacados que ellos marcan en su PideFácil */
  var DESTACADOS = [
    ["Promo Burger Special", "1603064752734-4c48eff53d05"],
    ["Promo Sushi", "1761314026068-f07ec1ce6e2b"],
    ["Sushi Boat Promo", "1553621042-f6e147245754"],
    ["Buffalo Wings"],
    ["Burger Promo", "1594212699903-ec8a3eca50f5"],
    ["La Italiana"],
    ["Fajitas Mixtas"],
    ["Catalana Frita"]
  ];

  /* ---------- Utilidades ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function plano(t) { return String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function precio(n) { return "$" + n.toFixed(2).replace(".", ","); }
  function wa(texto) { return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto); }

  /* Platos con el mismo nombre y distinto precio: el carrito los distingue por el precio */
  var precios = {};
  MENU.forEach(function (s) { s.grupos.forEach(function (g) { g.items.forEach(function (it) {
    (precios[it.n] = precios[it.n] || {})[it.usd] = 1;
  }); }); });
  function nombreCarrito(it) { return Object.keys(precios[it.n]).length > 1 ? it.n + " (" + precio(it.usd) + ")" : it.n; }
  function cantidad(nom) {
    if (!window.Carrito) return 0;
    var x = Carrito.items().filter(function (i) { return i.nombre === nom; })[0];
    return x ? x.n : 0;
  }
  function buscarPlato(nombre) {
    for (var a = 0; a < MENU.length; a++) for (var b = 0; b < MENU[a].grupos.length; b++) {
      var g = MENU[a].grupos[b];
      for (var c = 0; c < g.items.length; c++) if (g.items[c].n === nombre) return g.items[c];
    }
    return null;
  }

  /* Botón + o − n + según lo que haya en el pedido */
  function control(it) {
    var nom = nombreCarrito(it), n = cantidad(nom);
    if (!n) return '<button type="button" class="mas" data-sumar="' + esc(nom) + '" data-usd="' + it.usd + '" aria-label="Agregar ' + esc(it.n) + ' al pedido">+</button>';
    return '<span class="paso" role="group" aria-label="' + esc(it.n) + ' en tu pedido">' +
      '<button type="button" data-menos="' + esc(nom) + '" aria-label="Quitar uno">−</button>' +
      "<b>" + n + "</b>" +
      '<button type="button" data-sumar="' + esc(nom) + '" data-usd="' + it.usd + '" aria-label="Agregar otro">+</button></span>';
  }

  /* ---------- Total de platos en la portada ---------- */
  var total = MENU.reduce(function (s, x) { return s + x.grupos.reduce(function (t, g) { return t + g.items.length; }, 0); }, 0);
  if ($("#cuenta")) $("#cuenta").textContent = total;

  /* ---------- Lo más pedido ---------- */
  function pintarDestacados() {
    var pista = $("#pista"); if (!pista) return;
    pista.innerHTML = DESTACADOS.map(function (d, i) {
      var it = buscarPlato(d[0]); if (!it) return "";
      var img = d[1]
        ? '<img src="' + foto(d[1], 600) + '" alt="' + esc(it.n) + ' (foto de ejemplo)" loading="lazy" width="600" height="450">'
        : '<span class="dest__letra" aria-hidden="true">' + esc(it.n.charAt(0)) + "</span>";
      return '<li class="dest' + (d[1] ? "" : " dest--sin-foto") + '" data-tono="' + (i % 3) + '">' +
        '<figure class="dest__foto">' + img + (d[1] ? "<figcaption>Foto de ejemplo</figcaption>" : "") + "</figure>" +
        '<div class="dest__info"><h3>' + esc(it.n) + "</h3><p>" + esc(it.d) + "</p>" +
        '<div class="dest__pie"><b>' + precio(it.usd) + '</b><span class="ctl">' + control(it) + "</span></div></div></li>";
    }).join("");
  }

  /* ---------- La carta ---------- */
  var cuerpo = $("#cuerpo"), nav = $("#secciones");
  function pintarNav() {
    nav.innerHTML = MENU.map(function (s) {
      var n = s.grupos.reduce(function (t, g) { return t + g.items.length; }, 0);
      return '<a href="#s-' + s.id + '" data-sec="' + s.id + '">' + esc(s.nombre) + " <small>" + n + "</small></a>";
    }).join("");
  }
  function pintarCarta() {
    cuerpo.innerHTML = MENU.map(function (s) {
      var f = FOTO_SECCION[s.id];
      var n = s.grupos.reduce(function (t, g) { return t + g.items.length; }, 0);
      var chips = s.grupos.length > 1
        ? '<div class="sub" aria-label="Dentro de ' + esc(s.nombre) + '">' + s.grupos.map(function (g, gi) {
            return '<a href="#g-' + s.id + "-" + gi + '">' + esc(g.titulo) + "</a>"; }).join("") + "</div>"
        : "";
      return '<section class="sec sec--' + s.id + '" id="s-' + s.id + '" aria-labelledby="t-' + s.id + '">' +
        '<header class="sec__cabeza' + (f ? " sec__cabeza--foto" : "") + '">' +
          (f ? '<img src="' + foto(f[0], 1200) + '" alt="' + f[1] + ' (foto de ejemplo)" loading="lazy">' : "") +
          '<h3 id="t-' + s.id + '">' + esc(s.nombre) + "</h3><p><em>" + n + "</em> opciones</p></header>" +
        chips +
        s.grupos.map(function (g, gi) {
          return '<div class="grupo" id="g-' + s.id + "-" + gi + '">' +
            (s.grupos.length > 1 || g.nota ? '<h4 class="grupo__titulo">' + esc(g.titulo) + (g.nota ? " <small>" + esc(g.nota) + "</small>" : "") + "</h4>" : "") +
            '<ul class="platos">' + g.items.map(function (it, ii) {
              return '<li class="plato" data-buscar="' + esc(plano(it.n + " " + it.d + " " + g.titulo + " " + s.nombre)) + '" data-ref="' + s.id + "|" + gi + "|" + ii + '">' +
                '<div class="plato__txt"><h5>' + esc(it.n) + "</h5>" + (it.d ? "<p>" + esc(it.d) + "</p>" : "") + "</div>" +
                '<div class="plato__pie"><b>' + precio(it.usd) + '</b><span class="ctl">' + control(it) + "</span></div></li>";
            }).join("") + "</ul></div>";
        }).join("") + "</section>";
    }).join("");
  }
  function itemDe(ref) {
    var p = ref.split("|"), s = MENU.filter(function (x) { return x.id === p[0]; })[0];
    return s.grupos[+p[1]].items[+p[2]];
  }
  /* Al cambiar el pedido solo se repintan los botones */
  function repintarBotones() {
    document.querySelectorAll(".plato").forEach(function (li) { li.querySelector(".ctl").innerHTML = control(itemDe(li.dataset.ref)); });
    pintarDestacados();
  }

  /* ---------- Clics en + y − ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-sumar],[data-menos]");
    if (!b || !window.Carrito) return;
    if (b.dataset.sumar) {
      Carrito.sumar(b.dataset.sumar, parseFloat(b.dataset.usd));
      var li = b.closest(".plato,.dest"); if (li) { li.classList.remove("plato--sumado"); void li.offsetWidth; li.classList.add("plato--sumado"); }
    } else {
      var nom = b.dataset.menos;
      if (cantidad(nom) > 1) Carrito.cambiar(nom, -1); else Carrito.quitar(nom);
    }
    /* el foco vuelve al mismo plato después de repintar */
    var ref = b.closest(".plato") && b.closest(".plato").dataset.ref;
    if (ref) requestAnimationFrame(function () {
      var nuevo = document.querySelector('.plato[data-ref="' + ref + '"] .ctl button:last-child');
      if (nuevo) nuevo.focus({ preventScroll: true });
    });
  });
  document.addEventListener("carrito-cambio", repintarBotones);

  /* ---------- Saltar a una sección sin quedar tapado por las barras ---------- */
  var controlFijo = $("#control");
  function tope() {
    var barra = $("[data-cabecera]");
    return (barra ? barra.offsetHeight : 0) + (controlFijo ? controlFijo.offsetHeight : 0) + 8;
  }
  function irA(el) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - tope();
    window.scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#s-"], a[href^="#g-"]');
    if (!a) return;
    var el = document.getElementById(a.getAttribute("href").slice(1));
    if (!el) return;
    e.preventDefault();
    if (buscar.value) limpiarBusqueda();
    irA(el);
  });

  /* ---------- Marca la sección en la que estás ---------- */
  function marcar() {
    var y = tope() + 30, actual = null;
    document.querySelectorAll(".sec").forEach(function (s) { if (s.getBoundingClientRect().top <= y) actual = s.id.slice(2); });
    nav.querySelectorAll("a").forEach(function (a) {
      var si = a.dataset.sec === actual;
      if (si && a.getAttribute("aria-current") !== "true") {
        a.setAttribute("aria-current", "true");
        nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
      } else if (!si) a.removeAttribute("aria-current");
    });
  }
  var pend = false;
  window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; marcar(); }); } }, { passive: true });

  /* ---------- Buscador ---------- */
  var buscar = $("#buscar"), limpiar = $("#limpiar"), resultado = $("#resultado");
  function filtrar() {
    var q = plano(buscar.value.trim());
    limpiar.hidden = !q;
    var n = 0;
    document.querySelectorAll(".plato").forEach(function (li) {
      var si = !q || q.split(/\s+/).every(function (p) { return li.dataset.buscar.indexOf(p) > -1; });
      li.hidden = !si; if (si) n++;
    });
    document.querySelectorAll(".grupo").forEach(function (g) { g.hidden = !g.querySelector(".plato:not([hidden])"); });
    document.querySelectorAll(".sec").forEach(function (s) {
      s.hidden = !s.querySelector(".plato:not([hidden])");
      s.classList.toggle("sec--buscando", !!q);
    });
    resultado.hidden = !q;
    resultado.innerHTML = q ? (n ? n + (n === 1 ? " opción" : " opciones") + " con «" + esc(buscar.value.trim()) + "»" :
      "Nada con «" + esc(buscar.value.trim()) + "». <a href=\"" + wa("Hola, ¿tienen " + buscar.value.trim() + "?") + "\" target=\"_blank\" rel=\"noopener\">Pregúntales por WhatsApp</a>") : "";
  }
  function limpiarBusqueda() { buscar.value = ""; filtrar(); }
  var t;
  buscar.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () {
    filtrar();
    var c = $("#carta"); if (c.getBoundingClientRect().top > 0 && buscar.value) irA($("#cuerpo"));
  }, 120); });
  limpiar.addEventListener("click", function () { limpiarBusqueda(); buscar.focus(); });

  /* ---------- Menú 10/10 y estado, con la hora de Venezuela ---------- */
  function horaVE() {
    var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Caracas", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var h = 0, m = 0; p.forEach(function (x) { if (x.type === "hour") h = +x.value % 24; if (x.type === "minute") m = +x.value; });
    return h + m / 60;
  }
  function horario() {
    var h = horaVE(), luz = $("#diez-luz"), tarjeta = $("#diez-tarjeta"), estado = $("#estado");
    var vivo = h >= 12 && h < 17;
    tarjeta.classList.toggle("diez--vivo", vivo);
    luz.textContent = vivo ? "Disponible ahora · hasta las 5 pm" : (h < 12 ? "Hoy desde las 12 m" : "Mañana de 12 m a 5 pm");
    estado.textContent = h >= 5 && h < 12 ? "Hoy abre a las 12 m" : "Abierto todos los días desde las 12 m";
  }

  /* ---------- Enlaces de WhatsApp ---------- */
  document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = wa("Hola, vengo de su página web."); });
  if ($("#wa-pregunta")) $("#wa-pregunta").href = wa("Hola, quería preguntar si tienen ");

  pintarNav();
  pintarCarta();
  pintarDestacados();
  horario(); setInterval(horario, 60000);
  marcar();
})();
