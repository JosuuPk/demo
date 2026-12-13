/* Smooth v3 · movimiento y carrusel de antojos. La página se lee completa sin este archivo. */
(function () {
  "use strict";
  var raiz = document.documentElement;
  var menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;

  // 1. Pantalla de carga: se quita al terminar su animación CSS (o a los 3 s).
  var carga = document.getElementById("carga");
  function quitarCarga() { if (carga && carga.parentNode) carga.parentNode.removeChild(carga); if (window.soltarCarga) soltarCarga(); }
  if (carga) {
    carga.addEventListener("animationend", function (e) { if (e.target === carga && e.animationName === "carga-abrir") quitarCarga(); });
    setTimeout(quitarCarga, 3000);
  }
  var conCarga = !raiz.classList.contains("sin-carga");

  // 2. Botón fijo "Arma tu evento" (teléfono): aparece cuando el formulario quedó atrás.
  var fijo = document.getElementById("fijo-evento"), form = document.getElementById("plan");
  if (fijo && form && "IntersectionObserver" in window) {
    // Se esconde donde ya hay botones propios, para no taparlos.
    var paso = false, tapando = {};
    var pintar = function () {
      var alguna = Object.keys(tapando).some(function (k) { return tapando[k]; });
      fijo.classList.toggle("ver", paso && !alguna);
    };
    new IntersectionObserver(function (en) {
      paso = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; pintar();
    }).observe(form);
    var vigia = new IntersectionObserver(function (en) {
      en.forEach(function (e) { tapando[e.target.id] = e.isIntersecting; }); pintar();
    }, { rootMargin: "-82% 0px 0px 0px" });
    ["antojos", "menu", "visitanos", "pie"].forEach(function (id) { var el = document.getElementById(id); if (el) vigia.observe(el); });
  }

  // 3. Antojos: un plato a la vez; el fondo de la sección toma su color.
  var sec = document.getElementById("antojos");
  var items = [].slice.call(document.querySelectorAll(".antojo"));
  var puntos = document.getElementById("antojo-puntos");
  var actual = -1, reloj = null, visible = false, quieto = false;

  items.forEach(function (li, i) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "tab");
    b.setAttribute("aria-label", li.querySelector("h3").textContent);
    b.addEventListener("click", function () { ir(i); reiniciar(); });
    puntos.appendChild(b);
  });

  function ir(i) {
    i = (i + items.length) % items.length;
    if (i === actual) return;
    var antes = items[actual];
    actual = i;
    var li = items[i];
    items.forEach(function (x, k) { x.classList.toggle("activa", k === i); x.setAttribute("aria-hidden", k === i ? "false" : "true"); });
    [].forEach.call(puntos.children, function (b, k) { b.setAttribute("aria-selected", k === i ? "true" : "false"); });
    sec.style.setProperty("--tinte-fondo", li.dataset.fondo);
    sec.style.setProperty("--tinte-letra", li.dataset.letra);
    if (gsap && !menosMovimiento && antes) {
      gsap.fromTo(li.querySelector("img"), { clipPath: "inset(0 0 0 35% round 22px)", scale: 1.06 }, { clipPath: "inset(0 0 0 0% round 22px)", scale: 1, duration: .8, ease: "expo.out" });
      gsap.from(li.querySelectorAll("h3, .antojo-texto p, .antojo-pedir"), { y: 24, opacity: 0, duration: .6, ease: "expo.out", stagger: .05 });
    }
  }
  function reiniciar() {
    clearInterval(reloj);
    if (menosMovimiento) return;
    reloj = setInterval(function () { if (visible && !quieto && !document.hidden) ir(actual + 1); }, 5000);
  }
  if (items.length) {
    ir(0); reiniciar();
    document.getElementById("antojo-prev").addEventListener("click", function () { ir(actual - 1); reiniciar(); });
    document.getElementById("antojo-sig").addEventListener("click", function () { ir(actual + 1); reiniciar(); });
    sec.addEventListener("mouseenter", function () { quieto = true; });
    sec.addEventListener("mouseleave", function () { quieto = false; });
    sec.addEventListener("focusin", function () { quieto = true; });
    sec.addEventListener("focusout", function () { quieto = false; });
    sec.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { ir(actual + 1); reiniciar(); }
      if (e.key === "ArrowLeft") { ir(actual - 1); reiniciar(); }
    });
    var x0 = null;
    sec.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") x0 = e.clientX; });
    sec.addEventListener("pointerup", function (e) {
      if (x0 === null) return;
      var d = e.clientX - x0; x0 = null;
      if (Math.abs(d) > 50) { ir(actual + (d < 0 ? 1 : -1)); reiniciar(); }
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: .4 }).observe(sec);
  }

  if (!gsap || menosMovimiento) return;
  if (ST) gsap.registerPlugin(ST);

  // 4. Scroll suave solo en computadora.
  if (matchMedia("(min-width: 1000px) and (pointer: fine)").matches && window.Lenis && ST) {
    var lenis = new Lenis({ lerp: 0.11 });
    if (raiz.classList.contains("cargando") && window.soltarCarga) {
      lenis.stop();
      var soltar = window.soltarCarga;
      window.soltarCarga = function () { soltar(); lenis.start(); };
    }
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href"), dest = id.length > 1 && document.querySelector(id);
        if (!dest) return;
        e.preventDefault();
        lenis.scrollTo(dest, { offset: -80 });
      });
    });
  }

  // 5. Entrada: el titular sube línea por línea, después llegan el piso y la mesa.
  var tl = gsap.timeline({ delay: conCarga ? 1.6 : 0.1, defaults: { ease: "expo.out" } });
  tl.fromTo(".evento h1 .linea", { clipPath: "inset(0 0 100% 0)", y: 40 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 1, stagger: .1 }, 0)
    .from(".piso", { y: 40, opacity: 0, duration: 1 }, .3)
    .from(".plan", { y: 50, opacity: 0, duration: 1 }, .42);

  if (!ST) return;
  // La foto de la fachada se acerca al llegar a "Visítanos".
  gsap.fromTo(".visita-foto img", { scale: 1.12 }, { scale: 1, ease: "none",
    scrollTrigger: { trigger: ".visita", start: "top bottom", end: "center center", scrub: true } });
})();
