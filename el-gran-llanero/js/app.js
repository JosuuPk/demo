/* El Gran Llanero R&F: carga, brasas, menú que arma el pedido, mesa de granito, sedes y reseñas */
(function () {
  "use strict";
  var raiz = document.documentElement;
  var calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EN = window.EN || {};
  var T = window.T || function (es) { return es; };
  function tr(t) { return T(t, EN[t] || t); }

  var SEDES = {
    fa: {
      nombre: "Av. Fuerzas Armadas", whatsapp: "584248423937", tel: "+58 424-842 3937",
      lugar: "ChIJ-xcZE0BzLYwR1iWMgysYSAE", mapa: "10.1261347,-64.6814134",
      titulo: "Mapa de la sede de El Gran Llanero en la Av. Fuerzas Armadas"
    },
    cumanagoto: {
      nombre: "Cumanagoto", whatsapp: "584120410991", tel: "+58 412-041 0991",
      lugar: "ChIJRzpql_VzLYwRz42NZOsV4r4", mapa: "10.142933,-64.6978772",
      titulo: "Mapa de la sede de El Gran Llanero en Cumanagoto"
    }
  };
  function enlaceWA(numero, texto) { return "https://wa.me/" + numero + (texto ? "?text=" + encodeURIComponent(texto) : ""); }
  function precio(n) {
    var t = (Math.round(n * 100) / 100).toString();
    return "$" + (T(",", ".") === "," ? t.replace(".", ",") : t);
  }

  /* ---------- Pantalla de carga ---------- */
  var carga = document.getElementById("carga");
  if (carga && raiz.classList.contains("sin-carga")) {
    carga.remove();
  } else if (carga) {
    var inicio = Date.now(), listo = false;
    var foto = document.querySelector(".circulo--grande img");
    var espera = foto && !foto.complete ? new Promise(function (ok) { foto.addEventListener("load", ok); foto.addEventListener("error", ok); }) : Promise.resolve();
    var quitar = function () {
      if (listo) return; listo = true;
      setTimeout(function () {
        carga.classList.add("lista");
        if (window.soltarCarga) window.soltarCarga();
        try { sessionStorage.setItem("llanero-carga", "1"); } catch (e) {}
        setTimeout(function () { carga.remove(); }, 700);
      }, Math.max(0, 1700 - (Date.now() - inicio)));
    };
    espera.then(quitar);
    setTimeout(quitar, 3000);
  }

  /* ---------- Barra ---------- */
  var barra = document.getElementById("barra");
  function revisarBarra() { barra.classList.toggle("solida", scrollY > 40); }
  addEventListener("scroll", revisarBarra, { passive: true });
  revisarBarra();

  /* ---------- Abierto o cerrado (hora de Venezuela, de 10 a.m. a 10 p.m.) ---------- */
  var estado = document.getElementById("estado");
  var estadoTexto = document.getElementById("estado-texto");
  function revisarHorario() {
    try {
      var partes = new Intl.DateTimeFormat("en-US", { timeZone: "America/Caracas", hour: "numeric", hour12: false }).formatToParts(new Date());
      var h = 0;
      partes.forEach(function (p) { if (p.type === "hour") h = +p.value % 24; });
      var abierto = h >= 10 && h < 22;
      estado.classList.toggle("abierto", abierto);
      estado.classList.toggle("cerrado", !abierto);
      estadoTexto.textContent = abierto ? "Abierto ahora · hasta las 10:00 p.m." : "Cerrado ahora · abrimos a las 10:00 a.m.";
    } catch (e) {}
  }
  revisarHorario();

  /* ---------- Brasas que suben en la portada ---------- */
  (function () {
    var lienzo = document.getElementById("brasas");
    if (!lienzo || calma) return;
    var ctx = lienzo.getContext("2d");
    var chispas = [], ancho = 0, alto = 0, visible = true, dpr = Math.min(devicePixelRatio || 1, 2);
    function medir() {
      ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
      lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nueva(arranque) {
      return {
        x: Math.random() * ancho, y: arranque ? Math.random() * alto : alto + 10,
        r: .8 + Math.random() * 2.4, v: .35 + Math.random() * 1.1,
        fase: Math.random() * 6.28, vida: .4 + Math.random() * .6
      };
    }
    medir();
    var cuantas = ancho < 700 ? 45 : 90;
    for (var i = 0; i < cuantas; i++) chispas.push(nueva(true));
    addEventListener("resize", medir);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(lienzo);
    (function cuadro(t) {
      requestAnimationFrame(cuadro);
      if (!visible) return;
      ctx.clearRect(0, 0, ancho, alto);
      ctx.globalCompositeOperation = "lighter";
      chispas.forEach(function (c, k) {
        c.y -= c.v; c.x += Math.sin(t / 900 + c.fase) * .45;
        var alto01 = c.y / alto;
        var a = Math.max(0, Math.min(1, alto01 * 1.4)) * c.vida;
        if (c.y < -10 || a <= 0.01) { chispas[k] = nueva(false); return; }
        var g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 4);
        g.addColorStop(0, "rgba(255, 210, 120," + a + ")");
        g.addColorStop(.35, "rgba(255, 122, 26," + a * .6 + ")");
        g.addColorStop(1, "rgba(215, 38, 45, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 4, 0, 6.283); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
    })(0);
  })();

  /* ---------- Menú ---------- */
  var MENU = window.MENU || [];
  var porId = {}; MENU.forEach(function (s) { porId[s.id] = s; });
  var cajaPestanas = document.getElementById("pestanas");
  var lista = document.getElementById("platos");
  var nombreSec = document.getElementById("menu-nombre");
  var notaSec = document.getElementById("menu-nota");
  var fotoSec = document.getElementById("menu-foto");
  var actual = MENU.length ? MENU[0].id : "";

  var botones = MENU.map(function (sec) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab"); b.id = "tab-" + sec.id;
    b.setAttribute("aria-controls", "seccion-menu");
    b.textContent = sec.nombre;
    b.addEventListener("click", function () { mostrar(sec.id); });
    cajaPestanas.appendChild(b);
    return b;
  });
  cajaPestanas.addEventListener("keydown", function (e) {
    var i = MENU.findIndex(function (s) { return s.id === actual; });
    var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!n || i < 0) return;
    e.preventDefault();
    var sig = MENU[(i + n + MENU.length) % MENU.length];
    mostrar(sig.id); document.getElementById("tab-" + sig.id).focus();
  });

  function mostrar(id) {
    actual = id;
    var sec = porId[id];
    botones.forEach(function (b, i) {
      var sel = MENU[i].id === id;
      b.setAttribute("aria-selected", sel ? "true" : "false"); b.tabIndex = sel ? 0 : -1;
      if (sel && b.scrollIntoView && cajaPestanas.scrollWidth > cajaPestanas.clientWidth) {
        cajaPestanas.scrollTo({ left: b.offsetLeft - 16, behavior: calma ? "auto" : "smooth" });
      }
    });
    document.getElementById("seccion-menu").setAttribute("aria-labelledby", "tab-" + id);
    nombreSec.textContent = sec.nombre;
    notaSec.textContent = sec.nota || "";
    notaSec.hidden = !sec.nota;
    if (sec.foto) {
      fotoSec.hidden = false;
      fotoSec.querySelector("img").src = "https://images.unsplash.com/photo-" + sec.foto + "?w=300&h=300&q=70&auto=format&fit=crop";
    } else {
      fotoSec.hidden = true;
    }
    lista.innerHTML = "";
    sec.platos.forEach(function (p, i) {
      var li = document.createElement("li");
      li.style.animationDelay = Math.min(i, 10) * 35 + "ms";
      var nombre = document.createElement("span"); nombre.className = "plato__nombre"; nombre.textContent = p[0];
      if (p[1]) { var d = document.createElement("span"); d.className = "plato__desc"; d.textContent = p[1]; nombre.appendChild(d); }
      var et = document.createElement("span"); et.className = "etiqueta"; et.textContent = precio(p[2]);
      var mas = document.createElement("button"); mas.type = "button"; mas.className = "sumar"; mas.textContent = "+";
      mas.setAttribute("aria-label", T("Sumar al pedido: ", "Add to order: ") + tr(p[0]));
      mas.addEventListener("click", function () {
        sumar(id, i);
        mas.classList.add("listo"); mas.textContent = "✓";
        setTimeout(function () { mas.classList.remove("listo"); mas.textContent = "+"; }, 700);
      });
      li.appendChild(nombre); li.appendChild(et); li.appendChild(mas);
      lista.appendChild(li);
    });
  }
  if (MENU.length) mostrar(actual);

  /* ---------- Pedido (la comanda): es el paso 1 del carrito ---------- */
  var listaPedido = document.getElementById("pedido-lista");
  var vacio = document.getElementById("pedido-vacio");
  var total = document.getElementById("pedido-total");
  var nota = document.getElementById("pedido-nota");
  var Carrito = window.Carrito;
  function sumar(sec, i) { var p = porId[sec].platos[i]; Carrito.sumar(p[0], p[2]); }

  function pintarPedido() {
    listaPedido.innerHTML = "";
    var items = Carrito.items();
    items.forEach(function (l) {
      var li = document.createElement("li");
      var nom = document.createElement("span"); nom.className = "linea__nombre"; nom.textContent = tr(l.nombre);
      var cant = document.createElement("span"); cant.className = "cantidad";
      var menos = document.createElement("button"); menos.type = "button"; menos.textContent = "−"; menos.setAttribute("aria-label", T("Quitar uno", "Remove one"));
      var n = document.createElement("span"); n.textContent = l.n;
      var mas = document.createElement("button"); mas.type = "button"; mas.textContent = "+"; mas.setAttribute("aria-label", T("Sumar uno", "Add one"));
      menos.addEventListener("click", function () { Carrito.cambiar(l.nombre, -1); });
      mas.addEventListener("click", function () { Carrito.cambiar(l.nombre, 1); });
      cant.appendChild(menos); cant.appendChild(n); cant.appendChild(mas);
      var pr = document.createElement("span"); pr.className = "linea__precio"; pr.textContent = precio(l.precio * l.n);
      li.appendChild(nom); li.appendChild(cant); li.appendChild(pr);
      listaPedido.appendChild(li);
    });
    vacio.hidden = items.length > 0;
    total.textContent = precio(Carrito.total());
    if (items.length) nota.textContent = "";
  }
  document.addEventListener("carrito-cambio", pintarPedido);
  pintarPedido();

  document.getElementById("pedido-seguir").addEventListener("click", function () {
    if (!Carrito.items().length) {
      nota.textContent = T("Primero agrega algo del menú con el botón +.", "First add something from the menu with the + button.");
      document.getElementById("menu").scrollIntoView({ behavior: calma ? "auto" : "smooth" });
      return;
    }
    Carrito.abrir(2);
  });

  /* Los platos de la mesa se suman al pedido */
  document.querySelectorAll("[data-sumar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var partes = b.dataset.sumar.split(":");
      sumar(partes[0], +partes[1]);
      b.classList.remove("sumado"); void b.offsetWidth; b.classList.add("sumado");
    });
  });

  /* ---------- Mesa de granito (dibujada) ---------- */
  (function () {
    var caja = document.getElementById("granito");
    if (!caja) return;
    var lienzo = document.createElement("canvas");
    caja.insertBefore(lienzo, caja.firstChild);
    function pintar() {
      var w = caja.clientWidth, h = caja.clientHeight;
      lienzo.width = w; lienzo.height = h;
      var ctx = lienzo.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#6a382f"); g.addColorStop(.5, "#56291f"); g.addColorStop(1, "#6e3c31");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      var colores = ["rgba(20,10,8,.55)", "rgba(240,200,190,.35)", "rgba(150,70,60,.6)", "rgba(255,255,255,.25)", "rgba(40,20,18,.4)"];
      var n = Math.round(w * h / 90);
      for (var i = 0; i < n; i++) {
        ctx.fillStyle = colores[i % colores.length];
        var r = Math.random() < .9 ? Math.random() * 1.6 + .3 : Math.random() * 4 + 1.5;
        ctx.beginPath(); ctx.ellipse(Math.random() * w, Math.random() * h, r, r * (.5 + Math.random() * .6), Math.random() * 3, 0, 6.283); ctx.fill();
      }
      var brillo = ctx.createLinearGradient(0, 0, w, 0);
      brillo.addColorStop(0, "rgba(255,255,255,0)"); brillo.addColorStop(.45, "rgba(255,255,255,.07)"); brillo.addColorStop(.55, "rgba(255,255,255,0)");
      ctx.fillStyle = brillo; ctx.fillRect(0, 0, w, h);
    }
    pintar();
    var espera;
    addEventListener("resize", function () { clearTimeout(espera); espera = setTimeout(pintar, 200); });
  })();

  /* ---------- Sedes ---------- */
  var botonesSede = document.querySelectorAll(".sede[data-sede]");
  var sedeActual = "fa";
  function elegirSede(id, enfocar) {
    sedeActual = id;
    var s = SEDES[id];
    botonesSede.forEach(function (b) {
      var sel = b.dataset.sede === id;
      b.setAttribute("aria-selected", sel ? "true" : "false"); b.tabIndex = sel ? 0 : -1;
      if (sel && enfocar) b.focus();
    });
    var tel = document.getElementById("sede-tel");
    tel.textContent = s.tel; tel.href = "tel:+" + s.whatsapp;
    document.getElementById("sede-llegar").href = "https://www.google.com/maps/search/?api=1&query=El+Gran+Llanero+R%26F&query_place_id=" + s.lugar;
    document.getElementById("sede-wa").href = enlaceWA(s.whatsapp, T("Hola El Gran Llanero! Vengo de su página web.", "Hi El Gran Llanero! I found you through your website."));
    var iframe = document.getElementById("sede-iframe");
    iframe.title = s.titulo;
    iframe.src = "https://maps.google.com/maps?q=" + s.mapa + "&z=16&output=embed";
  }
  botonesSede.forEach(function (b, i) {
    b.addEventListener("click", function () { elegirSede(b.dataset.sede); });
    b.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var otro = botonesSede[(i + 1) % botonesSede.length];
      elegirSede(otro.dataset.sede, true);
    });
  });
  document.getElementById("sede-wa").href = enlaceWA(SEDES.fa.whatsapp, T("Hola El Gran Llanero! Vengo de su página web.", "Hi El Gran Llanero! I found you through your website."));
  botonesSede.forEach(function (b) { b.tabIndex = b.dataset.sede === "fa" ? 0 : -1; });

  /* ---------- Reseñas: según la sede ---------- */
  var chips = document.querySelectorAll("[data-resena-sede]");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      var url = "https://search.google.com/local/writereview?placeid=" + SEDES[c.dataset.resenaSede].lugar;
      document.querySelectorAll("a[data-resena]").forEach(function (a) { a.href = url; });
    });
  });

  /* ---------- Cuando cambia el idioma ---------- */
  document.addEventListener("cambio-idioma", function () {
    if (MENU.length) mostrar(actual);
    pintarPedido();
    elegirSede(sedeActual);
  });

  /* ---------- Aparecer al bajar ---------- */
  if ("IntersectionObserver" in window) {
    var vigia = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visible"); vigia.unobserve(x.target); } });
    }, { threshold: .15 });
    document.querySelectorAll(".menu__cabeza, .mesa__texto, .mesa__datos li, .sedes__cabeza, .sede, .mapa, .resenas > *").forEach(function (el) {
      el.classList.add("sube"); vigia.observe(el);
    });
  }
})();
