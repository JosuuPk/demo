/* Hera v3 · movimiento. La página funciona completa sin este archivo (y sin GSAP).
   Momento de autor: el letrero se enciende (CSS) y la banda de satén se anuda sobre el local. */
(function () {
  "use strict";
  var raiz = document.documentElement;
  var menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Pantalla de carga: se quita sola al terminar su animación CSS (o a los 3 s, pase lo que pase).
  var carga = document.getElementById("carga");
  function quitarCarga() { if (carga && carga.parentNode) carga.parentNode.removeChild(carga); if (window.soltarCarga) soltarCarga(); }
  if (carga) {
    carga.addEventListener("animationend", function (e) { if (e.target === carga) quitarCarga(); });
    setTimeout(quitarCarga, 3000);
  }
  var conCarga = !raiz.classList.contains("sin-carga");

  // 2. Botón fijo "Reservar mesa" en el teléfono: aparece cuando el formulario ya no se ve.
  var fijo = document.getElementById("fijo-reservar"), form = document.getElementById("reserva");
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
    ["carta", "celebra", "visitanos", "pie"].forEach(function (id) { var el = document.getElementById(id); if (el) vigia.observe(el); });
  }

  if (!window.gsap || menosMovimiento) return;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (ST) gsap.registerPlugin(ST);

  // 3. Scroll suave solo en computadora (en el teléfono el scroll nativo es mejor).
  var esEscritorio = matchMedia("(min-width: 1000px) and (pointer: fine)").matches;
  if (esEscritorio && window.Lenis && ST) {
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
        var id = a.getAttribute("href");
        var dest = id.length > 1 && document.querySelector(id);
        if (!dest) return;
        e.preventDefault();
        lenis.scrollTo(dest, { offset: id === "#reserva" ? -120 : -76 });
      });
    });
  }

  // 4. Entrada del primer pantallazo: las ventanas se encienden y la banda se anuda.
  var inicio = conCarga ? 1.75 : 0.1;
  var tl = gsap.timeline({ delay: inicio, defaults: { ease: "expo.out" } });
  tl.from(".ventana img", { scale: 1.14, filter: "brightness(.35)", duration: 1.6, stagger: 0.14 }, 0)
    .fromTo(".escena .banda",
      { clipPath: "inset(0 100% 0 0)", rotation: -10 },
      { clipPath: "inset(0 0% 0 0)", rotation: -4, duration: 1.1, ease: "power4.out",
        onComplete: function () { var b = document.getElementById("banda"); b.classList.remove("brilla"); void b.offsetWidth; b.classList.add("brilla"); } }, 0.35)
    .from(".escena-copy > *", { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.5)
    .from(".reserva", { y: 32, opacity: 0, duration: 0.9 }, 0.62);

  if (!ST) return;
  var mm = gsap.matchMedia();

  mm.add("(min-width: 1000px)", function () {
    // Parallax de las tres ventanas, cada una a su ritmo.
    [-6, 4, -2].forEach(function (y, i) {
      gsap.to(".ventana.v" + (i + 1) + " img", { yPercent: y, ease: "none",
        scrollTrigger: { trigger: ".escena", start: "top top", end: "bottom top", scrub: true } });
    });
    gsap.to(".escena .banda", { rotation: -2, yPercent: -40, ease: "none",
      scrollTrigger: { trigger: ".escena", start: "top top", end: "bottom top", scrub: true } });

    // Una noche: la pista de fotos avanza de lado mientras se baja.
    var sec = document.querySelector(".noche"), pista = document.querySelector(".noche-pista"), fotos = document.querySelector(".noche-fotos");
    pista.classList.add("fija");
    var recorrido = function () { return Math.max(0, fotos.scrollWidth - window.innerWidth); };
    gsap.to(fotos, {
      x: function () { return -recorrido(); }, ease: "none",
      scrollTrigger: {
        trigger: sec, pin: true, scrub: 0.6, invalidateOnRefresh: true,
        start: function () { return sec.offsetHeight > window.innerHeight ? "bottom bottom" : "top top"; },
        end: function () { return "+=" + recorrido(); }
      }
    });
    return function () { pista.classList.remove("fija"); };
  });

  // Celebraciones: la banda cruza las fotos al llegar.
  gsap.fromTo(".banda-mini", { clipPath: "inset(0 100% 0 0)" }, {
    clipPath: "inset(0 0% 0 0)", ease: "none",
    scrollTrigger: { trigger: ".celebra", start: "top 70%", end: "top 20%", scrub: 0.5 }
  });
  gsap.from(".celebra-fotos img", { rotation: 0, y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1,
    scrollTrigger: { trigger: ".celebra", start: "top 75%", once: true } });

  // La carta cambia de alto al elegir categoría: recalcular las posiciones de lo que viene después.
  var lista = document.getElementById("lista"), espera = null;
  if (lista && "ResizeObserver" in window) {
    new ResizeObserver(function () { clearTimeout(espera); espera = setTimeout(function () { ST.refresh(); }, 150); }).observe(lista);
  }
})();
