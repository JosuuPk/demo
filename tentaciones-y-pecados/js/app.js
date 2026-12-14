// Tentaciones y Pecados · demo
(function () {
  const N = window.NEGOCIO || {};
  const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Métricas ----------
  window.medir = function (evento, datos) {
    if (window.gtag) gtag("event", evento, datos || {});
    if (window.clarity) clarity("event", evento);
  };
  if (N.ga4) {
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + N.ga4;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", N.ga4);
  }
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-medir]");
    if (el) medir(el.dataset.medir, { seccion: el.dataset.seccion || "", producto: el.dataset.producto || "" });
  });

  // ---------- Enlaces: pedir va a su PideFácil ----------
  const urlPedir = N.pidefacil || N.instagram;
  document.querySelectorAll("[data-pedir]").forEach(a => {
    a.href = urlPedir; a.target = "_blank"; a.rel = "noopener";
  });
  if (N.direccion) document.querySelectorAll("[data-direccion]").forEach(el => el.textContent = N.direccion);

  // ---------- Pantalla de carga ----------
  const carga = document.getElementById("carga");
  const inicio = performance.now();
  function quitarCarga() {
    const espera = Math.max(0, 1200 - (performance.now() - inicio));
    setTimeout(() => {
      carga.classList.add("lista");
      if (window.soltarCarga) soltarCarga();
      try { sessionStorage.setItem("typ-carga", "1"); } catch (e) {}
    }, espera);
  }
  if (document.documentElement.classList.contains("sin-carga")) carga.classList.add("lista");
  else {
    const fotos = [...document.querySelectorAll(".mitad img")];
    Promise.all(fotos.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })))
      .then(quitarCarga);
    setTimeout(quitarCarga, 2600);
  }

  // ---------- Barra sólida al bajar ----------
  const barra = document.getElementById("barra");
  const marcarBarra = () => barra.classList.toggle("barra--solida", scrollY > innerHeight * .6);
  addEventListener("scroll", marcarBarra, { passive: true }); marcarBarra();

  // ---------- Portada: el corte sigue al mouse o al dedo ----------
  const escena = document.getElementById("escena");
  const titulo = document.getElementById("titulo");
  let objetivo = 50, actual = 50, tocando = false, ultimoToque = 0;
  const fino = matchMedia("(pointer: fine)").matches;

  function poner(x) {
    escena.style.setProperty("--corte", x.toFixed(2) + "%");
    const pt = Math.min(1, Math.max(0, (x - 20) / 60)); // 0..1: cuánto espacio tiene "tentación"
    titulo.style.setProperty("--pt", pt.toFixed(3));
    titulo.style.setProperty("--pp", (1 - pt).toFixed(3));
  }
  function aPorcentaje(clientX) {
    const r = escena.getBoundingClientRect();
    return Math.min(88, Math.max(12, (clientX - r.left) / r.width * 100));
  }
  if (fino) {
    escena.addEventListener("pointermove", e => { objetivo = aPorcentaje(e.clientX); });
    escena.addEventListener("pointerleave", () => { objetivo = 50; });
  } else {
    escena.addEventListener("touchstart", e => { tocando = true; objetivo = aPorcentaje(e.touches[0].clientX); }, { passive: true });
    escena.addEventListener("touchmove", e => { objetivo = aPorcentaje(e.touches[0].clientX); }, { passive: true });
    escena.addEventListener("touchend", () => { tocando = false; ultimoToque = performance.now(); }, { passive: true });
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(escena);

  function cuadro(t) {
    if (visible) {
      // En el teléfono, si nadie toca, la línea se mece sola para invitar a deslizar
      if (!fino && !tocando && t - ultimoToque > 2500) objetivo = 50 + Math.sin(t / 1400) * 22;
      actual += (objetivo - actual) * 0.09;
      poner(actual);
    }
    requestAnimationFrame(cuadro);
  }
  if (menosMovimiento) poner(50); else requestAnimationFrame(cuadro);

  // ---------- Menú: hamburguesas o sushi ----------
  const menu = document.getElementById("menu");
  const tabs = [...menu.querySelectorAll('[role="tab"]')];
  function elegir(tab, enfocar) {
    tabs.forEach(t => {
      const activo = t === tab;
      t.setAttribute("aria-selected", activo);
      t.tabIndex = activo ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !activo;
    });
    menu.dataset.lado = tab.dataset.lado;
    if (enfocar) tab.focus();
    medir("ver_menu", { lado: tab.textContent });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => elegir(t));
    t.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        elegir(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
      }
    });
  });

  // ---------- Celebra: solicitud por WhatsApp o Instagram ----------
  const form = document.getElementById("reserva");
  const nota = document.getElementById("reserva-nota");
  const fecha = form.elements.fecha;
  fecha.min = new Date().toISOString().slice(0, 10);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = form.elements;
    const T = window.T || (es => es);
    const dia = new Date(d.fecha.value + "T12:00").toLocaleDateString(T("es-VE", "en-US"), { weekday: "long", day: "numeric", month: "long" });
    const texto = T(`Hola! Vengo de su página web. Quiero organizar: ${d.ocasion.value}, el ${dia}, para ${d.personas.value} personas.`,
      `Hi! I found you through your website. I'd like to plan: ${d.ocasion.value}, on ${dia}, for ${d.personas.value} people.`);
    medir("reserva", { ocasion: d.ocasion.value, personas: d.personas.value });
    if (N.whatsapp) {
      open("https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    } else {
      // Sin WhatsApp: se copia el mensaje y se abre el chat de Instagram
      if (navigator.clipboard) navigator.clipboard.writeText(texto).catch(() => {});
      nota.textContent = "Copiamos tu mensaje. Pégalo en el chat de Instagram que se acaba de abrir.";
      open("https://ig.me/m/" + N.usuarioInstagram, "_blank", "noopener");
    }
  });
})();
