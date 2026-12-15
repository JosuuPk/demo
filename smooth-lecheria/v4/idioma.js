/* ============================================================
   Botón ES / EN (Vitrina)
   ------------------------------------------------------------
   La página se escribe en español. Las traducciones al inglés
   van en un diccionario aparte: window.EN = { "texto": "text" }
   (archivo js/en.js, se carga ANTES que este).

   - Traduce cualquier texto o atributo (aria-label, placeholder,
     alt, title, meta description) que esté en el diccionario.
   - Lo que la página agrega después (menús, resultados) se
     traduce solo.
   - La primera visita usa el idioma del navegador; después
     recuerda lo que eligió la persona.
   - Para textos que cambian (WhatsApp, "abierto ahora"):
     usa window.T("español", "english") y escucha el evento
     "cambio-idioma" para volver a pintarlos.
   - Un elemento con translate="no" no se toca.
   ============================================================ */
(function () {
  var CLAVE = "idioma";
  var dic = window.EN || {};
  var ATRIBUTOS = ["aria-label", "placeholder", "alt", "title", "content"];
  var original = new WeakMap(); /* nodo de texto -> español */
  var puesto = new WeakMap();   /* nodo de texto -> lo que pusimos */
  var attrOriginal = new WeakMap();

  var guardado = null;
  try { guardado = localStorage.getItem(CLAVE); } catch (e) {}
  var nav = (navigator.language || "es").toLowerCase();
  var idioma = guardado || (nav.indexOf("es") === 0 ? "es" : "en");

  window.T = function (es, en) { return idioma === "en" ? en : es; };
  window.idiomaActual = function () { return idioma; };
  /* Devuelve el español de un texto que ya está traducido (útil al leer el DOM) */
  var inverso = null;
  window.enEspanol = function (t) {
    if (!inverso) { inverso = {}; for (var k in dic) inverso[dic[k]] = k; }
    var n = String(t).replace(/\s+/g, " ").trim();
    return inverso[n] || t;
  };

  function normal(s) { return s.replace(/\s+/g, " ").trim(); }
  function saltar(el) {
    return !el || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(el.tagName) ||
      el.closest("[translate=no]");
  }

  function texto(nodo) {
    if (saltar(nodo.parentElement)) return;
    if (!original.has(nodo)) {
      if (!normal(nodo.nodeValue)) return;
      original.set(nodo, nodo.nodeValue);
    }
    var es = original.get(nodo);
    var nuevo = es;
    if (idioma === "en") {
      var en = dic[normal(es)];
      if (en == null) return poner(nodo, es);
      var m = es.match(/^(\s*)[\s\S]*?(\s*)$/);
      nuevo = m[1] + en + m[2];
    }
    poner(nodo, nuevo);
  }
  function poner(nodo, valor) {
    if (nodo.nodeValue !== valor) nodo.nodeValue = valor;
    puesto.set(nodo, valor);
  }

  function atributos(el) {
    if (!el || el.closest("[translate=no]")) return;
    var guard = attrOriginal.get(el);
    ATRIBUTOS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      if (a === "content" && el.tagName !== "META") return;
      if (!guard) { guard = {}; attrOriginal.set(el, guard); }
      /* Si la página cambió el atributo por su cuenta, ese es el nuevo español */
      if (!(a in guard) || el.getAttribute(a) !== guard["_" + a]) guard[a] = el.getAttribute(a);
      var es = guard[a];
      var valor = idioma === "en" && dic[normal(es)] != null ? dic[normal(es)] : es;
      guard["_" + a] = valor;
      if (el.getAttribute(a) !== valor) el.setAttribute(a, valor);
    });
  }

  function recorrer(raiz) {
    if (raiz.nodeType === 3) return texto(raiz);
    if (raiz.nodeType !== 1) return;
    atributos(raiz);
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) texto(n); else atributos(n);
    }
  }

  function aplicar() {
    document.documentElement.lang = idioma;
    recorrer(document.documentElement);
    document.querySelectorAll("[data-idioma]").forEach(function (b) {
      b.setAttribute("aria-pressed", idioma === "en" ? "true" : "false");
      b.querySelectorAll("[data-l]").forEach(function (s) {
        s.classList.toggle("activo", s.getAttribute("data-l") === idioma);
      });
    });
  }

  /* Lo que la página cambie después también se traduce */
  new MutationObserver(function (cambios) {
    cambios.forEach(function (c) {
      if (c.type === "characterData") {
        var n = c.target;
        if (n.nodeValue !== puesto.get(n)) { original.delete(n); texto(n); }
      } else if (c.type === "attributes") {
        atributos(c.target);
      } else {
        c.addedNodes.forEach(recorrer);
      }
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });

  function cambiar(nuevo) {
    idioma = nuevo;
    try { localStorage.setItem(CLAVE, idioma); } catch (e) {}
    aplicar();
    document.dispatchEvent(new CustomEvent("cambio-idioma", { detail: idioma }));
  }
  window.cambiarIdioma = cambiar;

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-idioma]");
    if (!b) return;
    var l = e.target.closest("[data-l]");
    cambiar(l ? l.getAttribute("data-l") : (idioma === "en" ? "es" : "en"));
  });

  aplicar();
})();
