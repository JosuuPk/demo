/* Movimiento de Smooth v4 (GSAP + ScrollTrigger). Si no cargan, la página se ve completa igual. */
(function () {
  "use strict";
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (quieto || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var raiz = document.documentElement;

  // 1. Portada: el titular sube línea por línea cuando se levanta la tapa de la carta
  function entrarPortada() {
    gsap.from(".portada h1 > span", { yPercent: 60, opacity: 0, duration: .8, stagger: .09, ease: "power3.out" });
    gsap.from(".video-plato", { y: 40, rotate: 6, opacity: 0, duration: 1, ease: "power3.out", delay: .1 });
    gsap.from(".sticker", { scale: 0, rotate: -90, duration: .9, ease: "back.out(1.6)", delay: .45 });
  }
  if (document.getElementById("carga")) document.addEventListener("carga-lista", entrarPortada, { once: true });
  else entrarPortada();

  // 2. Computadora: "Lo que más se pide" corre de lado mientras se baja (la sección se queda fija)
  var mm = gsap.matchMedia();
  mm.add("(min-width: 1000px) and (pointer: fine)", function () {
    var pista = document.getElementById("pista");
    var fijo = document.querySelector(".favoritos__fijo");
    raiz.classList.add("pista-con-scroll");
    function distancia() { return Math.max(0, pista.scrollWidth - pista.clientWidth); }
    var t = gsap.to(pista, {
      x: function () { return -distancia(); }, ease: "none",
      scrollTrigger: {
        trigger: fijo, start: "top top+=" + (document.getElementById("barra").offsetHeight - 1), end: function () { return "+=" + distancia(); },
        pin: true, scrub: .6, invalidateOnRefresh: true,
        onUpdate: function (s) { document.getElementById("pista-avance").style.transform = "scaleX(" + Math.max(.08, s.progress) + ")"; }
      }
    });
    return function () { raiz.classList.remove("pista-con-scroll"); t.kill(); gsap.set(pista, { x: 0 }); };
  });

  // 3. Cada banda roja de la carta entra como si la pegaran (un poco torcida, luego recta)
  gsap.utils.toArray(".pagina__cabeza").forEach(function (c) {
    gsap.from(c.querySelector(".banda"), { x: -40, rotate: -4, opacity: 0, duration: .7, ease: "power3.out", scrollTrigger: { trigger: c, start: "top 85%" } });
  });
  document.addEventListener("cambio-idioma", function () { ScrollTrigger.refresh(); });
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
