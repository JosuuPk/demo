/*
  Barra de categorías que acompaña al bajar por el menú (Vitrina).

  Uso: ponle data-fija a la barra de categorías (pestañas) del menú.
    <div class="pestanas" role="tablist" data-fija> ... </div>
  y carga este archivo al final de la página:
    <script src="js/categorias-fijas.js" defer></script>

  Qué hace:
  - La barra se queda pegada arriba (debajo de la barra de la página) mientras la persona
    baja por el menú, y se va sola cuando termina el menú (CSS position: sticky).
  - Al tocar otra categoría estando abajo, sube al comienzo del menú para leerla desde el inicio.
    Si el menú muestra todas las categorías seguidas y cada botón salta a la suya, usa
    data-fija="anclas": así este archivo no mueve el scroll (lo hace la página).
  - Cuando está pegada lleva la clase .fija--pegada, para darle fondo y sombra desde el CSS de la página.

  En el CSS de la página (con los colores de esa página):
    [data-fija] { position: sticky; top: var(--alto-barra, 64px); z-index: 30; }
    [data-fija].fija--pegada { background: <color de fondo>; box-shadow: ...; }
  Ojo: no funciona si un contenedor del menú tiene overflow: hidden.
*/
(function () {
  "use strict";
  var barras = document.querySelectorAll("[data-fija]");
  if (!barras.length) return;
  var raiz = document.documentElement;

  // Alto de la barra de arriba de la página (la que siempre se ve)
  function cabecera() {
    var c = document.querySelector("[data-cabecera]") || document.querySelector(".barra, header");
    if (!c) return 0;
    var p = getComputedStyle(c).position;
    return p === "fixed" || p === "sticky" ? c.getBoundingClientRect().height : 0;
  }
  function medir() { raiz.style.setProperty("--alto-barra", Math.round(cabecera()) + "px"); }
  medir();
  addEventListener("resize", medir);
  addEventListener("load", medir);

  barras.forEach(function (barra) {
    // Marca invisible donde empieza la barra: sirve para saber si ya está pegada
    var marca = document.createElement("div");
    marca.setAttribute("aria-hidden", "true");
    marca.style.cssText = "height:1px;margin-bottom:-1px;pointer-events:none";
    barra.parentNode.insertBefore(marca, barra);

    function revisar() {
      var alto = parseFloat(getComputedStyle(raiz).getPropertyValue("--alto-barra")) || 0;
      barra.classList.toggle("fija--pegada", marca.getBoundingClientRect().top < alto - 1);
    }
    addEventListener("scroll", revisar, { passive: true });
    revisar();

    // Al cambiar de categoría estando abajo, volver al comienzo del menú
    barra.addEventListener("click", function (e) {
      if (barra.getAttribute("data-fija") === "anclas") return; // la página mueve el scroll ella misma
      if (!e.target.closest("button, a, [role=tab]")) return;
      if (!barra.classList.contains("fija--pegada")) return;
      var alto = parseFloat(getComputedStyle(raiz).getPropertyValue("--alto-barra")) || 0;
      var destino = marca.getBoundingClientRect().top + scrollY - alto;
      var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(function () {
        if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(destino, { immediate: quieto });
        else scrollTo({ top: destino, behavior: quieto ? "auto" : "smooth" });
      }, 0);
    });
  });
})();
