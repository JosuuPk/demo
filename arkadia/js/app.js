// Arkadia · demo: carga, portada interactiva, monedas escondidas, menú y cumpleaños
(function () {
  const N = window.NEGOCIO || {};
  const raiz = document.documentElement;
  const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fino = matchMedia("(pointer: fine)").matches;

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

  // ---------- Dibujos pixelados en CSS ----------
  raiz.style.setProperty("--moneda", `url(${SPRITES.url("moneda")})`);
  document.querySelectorAll("[data-spr]").forEach(el => el.style.setProperty("--img", `url(${SPRITES.url(el.dataset.spr)})`));

  // ---------- Sonido 8 bits (apagado por defecto) ----------
  let audio = null, conSonido = false;
  const botonSonido = document.getElementById("sonido");
  botonSonido.addEventListener("click", () => {
    conSonido = !conSonido;
    botonSonido.setAttribute("aria-pressed", conSonido);
    botonSonido.setAttribute("aria-label", conSonido ? "Apagar sonido" : "Activar sonido");
    if (conSonido) window.pitido([523, 784], .07);
  });
  window.pitido = function (notas, dur, tipo) {
    if (!conSonido) return;
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    let t = audio.currentTime;
    [].concat(notas).forEach(f => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = tipo || "square"; o.frequency.value = f;
      g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
      t += dur;
    });
  };

  // ---------- Pantalla de carga ----------
  const carga = document.getElementById("carga");
  if (raiz.classList.contains("sin-carga")) carga.classList.add("lista");
  else {
    const num = document.getElementById("carga-num"), relleno = document.getElementById("carga-relleno");
    const inicio = performance.now(), duracion = 1500;
    let listo = false;
    addEventListener("load", () => { listo = true; });
    setTimeout(() => { listo = true; }, 2600);
    (function paso(t) {
      let p = Math.min(1, (t - inicio) / duracion);
      if (!listo) p = Math.min(p, .9);
      const n = Math.floor(p * 100);
      num.textContent = String(n).padStart(2, "0");
      relleno.style.width = n + "%";
      if (p < 1) return requestAnimationFrame(paso);
      setTimeout(() => {
        carga.classList.add("lista");
        if (window.soltarCarga) soltarCarga();
        try { sessionStorage.setItem("ark-carga", "1"); } catch (e) {}
      }, 250);
    })(inicio);
  }

  // ---------- Barra ----------
  const barra = document.getElementById("barra");
  const marcar = () => barra.classList.toggle("barra--solida", scrollY > 40);
  addEventListener("scroll", marcar, { passive: true }); marcar();

  // ---------- Abierto ahora (hora de Venezuela) ----------
  (function () {
    const hora = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "America/Caracas" }).format(new Date())) % 24;
    const estado = document.getElementById("estado"), texto = document.getElementById("estado-texto");
    if (hora >= N.abre && hora < N.cierra) {
      estado.classList.add("abierto");
      texto.textContent = "Abierto ahora · hasta las 11:00 p.m.";
    } else {
      texto.textContent = "Cerrado ahora · abrimos a las 4:00 p.m.";
    }
  })();

  // ---------- Portada: rejilla de puntos que se enciende con el cursor ----------
  const lienzo = document.getElementById("puntos");
  const ctx = lienzo.getContext("2d");
  const portada = document.getElementById("inicio");
  let ancho, alto, dpr, cursor = { x: -999, y: -999 }, ondas = [];
  const PASO = 22;
  const colores = ["184,255,60", "39,227,242", "162,75,255", "255,63,164"];
  function medirLienzo() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    ancho = portada.clientWidth; alto = portada.clientHeight;
    lienzo.width = ancho * dpr; lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  medirLienzo(); addEventListener("resize", medirLienzo);
  portada.addEventListener("pointermove", e => {
    const r = portada.getBoundingClientRect();
    cursor.x = e.clientX - r.left; cursor.y = e.clientY - r.top;
  });
  portada.addEventListener("pointerleave", () => { cursor.x = cursor.y = -999; });
  portada.addEventListener("pointerdown", e => {
    if (e.target.closest("a,button")) return;
    const r = portada.getBoundingClientRect();
    ondas.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), c: colores[ondas.length % colores.length] });
    window.pitido(330 + Math.random() * 300, .06);
  });
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(portada);

  function dibujar(t) {
    ctx.clearRect(0, 0, ancho, alto);
    // En el teléfono, sin cursor: una onda sola cada tanto
    if (!fino && t - (dibujar.ultima || 0) > 2200) {
      dibujar.ultima = t;
      ondas.push({ x: Math.random() * ancho, y: alto * (.2 + Math.random() * .5), t, c: colores[Math.floor(Math.random() * 4)] });
    }
    ondas = ondas.filter(o => t - o.t < 1600);
    for (let y = PASO / 2; y < alto; y += PASO) {
      for (let x = PASO / 2; x < ancho; x += PASO) {
        let a = .08, c = "255,255,255", tam = 2;
        const d = Math.hypot(x - cursor.x, y - cursor.y);
        if (d < 160) { const k = 1 - d / 160; a = .08 + k * .85; c = colores[0]; tam = 2 + k * 3; }
        for (const o of ondas) {
          const radio = (t - o.t) * .5, dd = Math.abs(Math.hypot(x - o.x, y - o.y) - radio);
          if (dd < 18) { const k = (1 - dd / 18) * (1 - (t - o.t) / 1600); if (k * .9 > a - .08) { a = .08 + k * .9; c = o.c; tam = 2 + k * 3; } }
        }
        ctx.fillStyle = `rgba(${c},${a})`;
        ctx.fillRect(Math.round(x - tam / 2), Math.round(y - tam / 2), Math.round(tam), Math.round(tam));
      }
    }
  }
  function cuadro(t) { if (visible) dibujar(t); requestAnimationFrame(cuadro); }
  if (menosMovimiento) dibujar(0); else requestAnimationFrame(cuadro);

  // ---------- Título con falla de pantalla ----------
  const marca = document.querySelector(".portada__marca");
  function falla() {
    marca.classList.remove("falla"); void marca.offsetWidth; marca.classList.add("falla");
  }
  if (!menosMovimiento) {
    marca.addEventListener("pointerenter", falla);
    (function cadaRato() { setTimeout(() => { if (visible) falla(); cadaRato(); }, 3000 + Math.random() * 3000); })();
  }

  // ---------- Monedas escondidas ----------
  const hud = document.getElementById("hud-monedas");
  const logro = document.getElementById("logro");
  const tomadas = new Set();
  document.querySelectorAll(".moneda").forEach(m => m.addEventListener("click", () => {
    if (tomadas.has(m.dataset.moneda)) return;
    tomadas.add(m.dataset.moneda);
    m.classList.add("tomada");
    m.setAttribute("aria-label", "Moneda encontrada");
    hud.textContent = tomadas.size;
    const caja = hud.parentElement; caja.classList.remove("sube"); void caja.offsetWidth; caja.classList.add("sube");
    window.pitido([988, 1319], .08);
    medir("moneda", { numero: m.dataset.moneda });
    if (tomadas.size === 5) setTimeout(() => {
      logro.hidden = false;
      window.pitido([523, 659, 784, 1047], .1);
      medir("logro_monedas");
    }, 500);
  }));
  document.getElementById("logro-cerrar").addEventListener("click", () => { logro.hidden = true; });

  // ---------- Menú por niveles ----------
  const tabs = [...document.querySelectorAll('.niveles [role="tab"]')];
  function elegir(nombre, enfocar) {
    tabs.forEach(t => {
      const activo = t.dataset.tab === nombre;
      t.setAttribute("aria-selected", activo);
      t.tabIndex = activo ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !activo;
      if (activo && enfocar) t.focus();
    });
    medir("ver_menu", { parte: nombre });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { elegir(t.dataset.tab); window.pitido(660, .05); });
    t.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const j = (i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      elegir(tabs[j].dataset.tab, true);
    });
  });

  // ---------- Elige tu modo ----------
  document.querySelectorAll(".modo").forEach(m => {
    m.addEventListener("pointerenter", () => window.pitido(440, .04));
    m.addEventListener("click", () => {
      document.querySelectorAll(".modo").forEach(x => x.classList.toggle("activo", x === m));
      if (m.dataset.tab) elegir(m.dataset.tab);
      window.pitido([523, 784], .06);
      medir("elegir_modo", { modo: m.querySelector(".modo__nombre").textContent });
    });
  });

  // ---------- Cumpleaños ----------
  const form = document.getElementById("formulario");
  const nota = document.getElementById("formulario-nota");
  const invitados = form.elements.invitados;
  form.elements.fecha.min = new Date().toISOString().slice(0, 10);
  form.querySelectorAll("[data-paso]").forEach(b => b.addEventListener("click", () => {
    invitados.value = Math.min(200, Math.max(1, (Number(invitados.value) || 0) + Number(b.dataset.paso)));
    window.pitido(b.dataset.paso > 0 ? 880 : 440, .04);
  }));
  form.addEventListener("change", e => { if (e.target.name === "ocasion") window.pitido(660, .04); });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = form.elements;
    const T = window.T || (es => es);
    const dia = new Date(d.fecha.value + "T12:00").toLocaleDateString(T("es-VE", "en-US"), { weekday: "long", day: "numeric", month: "long" });
    const texto = T(`Hola Arkadia! Vengo de su página web. Quiero organizar: ${d.ocasion.value}, el ${dia}, para ${d.invitados.value} personas. ¿Qué opciones tienen?`,
      `Hi Arkadia! I found you through your website. I'd like to plan: ${(window.EN || {})[d.ocasion.value] || d.ocasion.value}, on ${dia}, for ${d.invitados.value} people. What options do you have?`);
    medir("solicitud_fiesta", { ocasion: d.ocasion.value, invitados: d.invitados.value });
    window.pitido([523, 659, 784], .08);
    if (N.whatsapp) {
      open("https://wa.me/" + N.whatsapp + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    } else {
      if (navigator.clipboard) navigator.clipboard.writeText(texto).catch(() => {});
      nota.textContent = "Copiamos tu mensaje. Pégalo en el chat de Instagram que se acaba de abrir.";
      open("https://ig.me/m/" + N.usuarioInstagram, "_blank", "noopener");
    }
  });
})();
