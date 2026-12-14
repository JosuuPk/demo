/* Jalula: pantalla de carga, recorrido por zonas, carta y reserva por WhatsApp */
(function () {
  "use strict";
  var WHATSAPP = "584128327942";
  var raiz = document.documentElement;
  var calma = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function soltar() { if (window.soltarCarga) window.soltarCarga(); }

  /* ---------- Pantalla de carga: se va cuando cargan las fotos de la portada ---------- */
  var carga = document.getElementById("carga");
  if (carga && raiz.classList.contains("sin-carga")) {
    carga.remove();
  } else if (carga) {
    var inicio = Date.now();
    var fotos = Array.prototype.slice.call(document.querySelectorAll(".plato-foto"));
    var esperas = fotos.map(function (img) {
      return img.complete ? Promise.resolve() : new Promise(function (ok) { img.addEventListener("load", ok); img.addEventListener("error", ok); });
    });
    var listo = false;
    var quitar = function () {
      if (listo) return; listo = true;
      setTimeout(function () {
        carga.classList.add("lista");
        soltar();
        try { sessionStorage.setItem("jalula-carga", "1"); } catch (e) {}
        setTimeout(function () { carga.remove(); }, 700);
      }, Math.max(0, 1400 - (Date.now() - inicio)));
    };
    Promise.all(esperas).then(quitar);
    setTimeout(quitar, 3000);
  }

  /* ---------- Barra sólida al bajar ---------- */
  var barra = document.getElementById("barra");
  function revisarBarra() { barra.classList.toggle("solida", scrollY > 40); }
  addEventListener("scroll", revisarBarra, { passive: true });
  revisarBarra();

  /* ---------- Abierto o cerrado (hora de Venezuela) ---------- */
  var estado = document.getElementById("estado");
  try {
    var partes = new Intl.DateTimeFormat("es-VE", { timeZone: "America/Caracas", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var h = 0, m = 0;
    partes.forEach(function (p) { if (p.type === "hour") h = +p.value % 24; if (p.type === "minute") m = +p.value; });
    var minutos = h * 60 + m;
    var abierto = minutos >= 12 * 60 && minutos < 23 * 60 + 30;
    estado.classList.toggle("abierto", abierto);
    document.getElementById("estado-texto").textContent = abierto ? "Abierto ahora · hasta las 11:30 p.m." : "Cerrado ahora · abrimos a las 12:00 m."; /* en.js lo traduce */
  } catch (e) {}

  /* ---------- Fotos de la portada siguen al mouse ---------- */
  var platos = document.getElementById("platos");
  if (platos && !calma && matchMedia("(pointer: fine)").matches) {
    var giros = [-7, 6, -3];
    platos.addEventListener("pointermove", function (e) {
      var r = platos.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      platos.querySelectorAll(".plato-foto").forEach(function (img, i) {
        var f = (i + 1) * 14;
        img.style.transform = "translate(" + (x * f) + "px," + (y * f) + "px) rotate(" + (giros[i] + x * 4) + "deg)";
      });
    });
    platos.addEventListener("pointerleave", function () {
      platos.querySelectorAll(".plato-foto").forEach(function (img) { img.style.transform = ""; });
    });
  }

  /* ---------- Recorrido: de lado en escritorio, hacia abajo en teléfono ---------- */
  var recorrido = document.getElementById("recorrido");
  var pista = document.getElementById("pista");
  var zonas = Array.prototype.slice.call(pista.querySelectorAll(".zona"));
  var mapa = document.getElementById("mapa-zonas");
  var horizontal = matchMedia("(min-width: 900px) and (prefers-reduced-motion: no-preference)");
  recorrido.style.setProperty("--zonas", zonas.length);

  var botones = zonas.map(function (zona, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = zona.dataset.zona;
    b.addEventListener("click", function () {
      var arriba = recorrido.offsetTop + i * (recorrido.offsetHeight - innerHeight) / (zonas.length - 1);
      scrollTo({ top: arriba + 2, behavior: calma ? "auto" : "smooth" });
    });
    mapa.appendChild(b);
    return b;
  });

  var actual = -1;
  function marcar(i) {
    if (i === actual) return;
    actual = i;
    botones.forEach(function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); });
    zonas[i].classList.add("visible");
  }

  function mover() {
    if (!horizontal.matches) { pista.style.transform = ""; return; }
    var total = recorrido.offsetHeight - innerHeight;
    var avance = Math.min(1, Math.max(0, (scrollY - recorrido.offsetTop) / total));
    pista.style.transform = "translate3d(" + (-avance * (zonas.length - 1) * innerWidth) + "px,0,0)";
    marcar(Math.round(avance * (zonas.length - 1)));
  }
  var pendiente = false;
  addEventListener("scroll", function () {
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(function () { pendiente = false; mover(); });
  }, { passive: true });
  addEventListener("resize", mover);
  mover();

  /* En teléfono cada zona se activa al entrar en pantalla */
  var vigia = new IntersectionObserver(function (entradas) {
    entradas.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        if (en.target.classList.contains("sube")) vigia.unobserve(en.target);
      }
    });
  }, { threshold: .3 });
  zonas.forEach(function (z) { if (!horizontal.matches) vigia.observe(z); });

  document.querySelectorAll(".zona__texto, .carta__cabeza, .reserva__texto, .formulario, .visita__datos, .mapa").forEach(function (el) {
    if (horizontal.matches && el.classList.contains("zona__texto")) return;
    el.classList.add("sube");
    vigia.observe(el);
  });

  /* ---------- Carta: pestañas ---------- */
  var pestanas = Array.prototype.slice.call(document.querySelectorAll('.categorias [role="tab"]'));
  function abrir(tab, enfocar) {
    pestanas.forEach(function (t) {
      var sel = t === tab;
      t.setAttribute("aria-selected", sel ? "true" : "false");
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !sel;
    });
    if (enfocar) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "center", behavior: calma ? "auto" : "smooth" });
  }
  pestanas.forEach(function (t, i) {
    t.addEventListener("click", function () { abrir(t, false); });
    t.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!n) return;
      e.preventDefault();
      abrir(pestanas[(i + n + pestanas.length) % pestanas.length], true);
    });
  });

  /* ---------- WhatsApp ---------- */
  function enlaceWA(texto) { return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto); }
  var EN = window.EN || {}, T = window.T || function (es) { return es; };
  function enlacesWA() { document.querySelectorAll("[data-wa]").forEach(function (a) { a.href = enlaceWA(T(a.dataset.wa, EN[a.dataset.wa] || a.dataset.wa)); }); }
  enlacesWA();
  document.addEventListener("cambio-idioma", enlacesWA);

  var form = document.getElementById("formulario");
  var fecha = form.elements.fecha;
  var hoy = new Date(); hoy.setMinutes(hoy.getMinutes() - hoy.getTimezoneOffset());
  fecha.min = hoy.toISOString().slice(0, 10);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var d = form.elements;
    var dia = new Date(d.fecha.value + "T12:00").toLocaleDateString(T("es-VE", "en-US"), { weekday: "long", day: "numeric", month: "long" });
    var hora = d.hora.value.replace(/\.$/, "");
    var zonasEN = { "el salón": "the dining room", "la terraza": "the terrace", "cerca del parque infantil": "near the kids' playground", "el café concert": "the live music café", "la zona VIP": "the VIP area" };
    var texto = T(
      "Hola Jalula! Quiero reservar en " + d.zona.value + " para " + d.personas.value + " personas, el " + dia + " a las " + hora + ".",
      "Hi Jalula! I'd like to book " + (zonasEN[d.zona.value] || d.zona.value) + " for " + d.personas.value + " people on " + dia + " at " + (hora === "12:00 m" ? "12:00 p.m" : hora) + ".");
    if (d.ocasion.value.trim()) texto += T(" Celebramos: ", " We're celebrating: ") + d.ocasion.value.trim() + ".";
    window.open(enlaceWA(texto), "_blank", "noopener");
  });
})();
