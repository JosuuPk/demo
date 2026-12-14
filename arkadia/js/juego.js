// Minijuego "Atrapa el combo": la comida cae, la bandeja la atrapa, los fantasmas quitan vidas.
(function () {
  const cv = document.getElementById("lienzo");
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const W = cv.width, H = cv.height;
  const capa = document.getElementById("capa");
  const capaTitulo = document.getElementById("capa-titulo");
  const capaSub = document.getElementById("capa-sub");
  const botonJugar = document.getElementById("jugar");
  const elPuntos = document.getElementById("j-puntos");
  const elVidas = document.getElementById("j-vidas");
  const elTiempo = document.getElementById("j-tiempo");
  const elRecord = document.getElementById("record");
  const pitido = (...a) => window.pitido && window.pitido(...a);

  const ESCALA = 5;
  const comidas = ["hamburguesa", "pizza", "helado", "tequeno"];
  const bandeja = SPRITES.obtener("bandeja");
  const JW = bandeja.width * 8, JH = bandeja.height * 8;

  let record = 0;
  try { record = Number(localStorage.getItem("ark-record")) || 0; } catch (e) {}
  elRecord.textContent = record;

  let estado = "espera", puntos, vidas, tiempo, cosas, textos, jugadorX, objetivoX, siguiente, ultimo, enVista = true, teclas = {};

  function reiniciar() {
    puntos = 0; vidas = 3; tiempo = 30; cosas = []; textos = [];
    jugadorX = objetivoX = W / 2; siguiente = 0; ultimo = performance.now();
    pintarHud();
  }
  function pintarHud() {
    elPuntos.textContent = String(puntos).padStart(3, "0");
    elVidas.textContent = "♥".repeat(vidas) + "♡".repeat(3 - vidas);
    elTiempo.textContent = Math.ceil(tiempo);
  }

  function aparecer() {
    const r = Math.random();
    const tipo = r < .14 ? "moneda" : r < .34 ? "fantasma" : comidas[Math.floor(Math.random() * comidas.length)];
    const img = SPRITES.obtener(tipo);
    const avance = 1 - tiempo / 30; // se pone más difícil
    cosas.push({
      tipo, img, w: img.width * ESCALA, h: img.height * ESCALA,
      x: 30 + Math.random() * (W - 60 - img.width * ESCALA),
      y: -img.height * ESCALA,
      v: 150 + avance * 190 + Math.random() * 60,
      giro: (Math.random() - .5) * .6
    });
  }

  function paso(t) {
    if (estado !== "juego") return;
    const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
    if (!enVista) return requestAnimationFrame(paso);

    tiempo -= dt;
    if (teclas.ArrowLeft) objetivoX -= 520 * dt;
    if (teclas.ArrowRight) objetivoX += 520 * dt;
    objetivoX = Math.max(JW / 2, Math.min(W - JW / 2, objetivoX));
    jugadorX += (objetivoX - jugadorX) * Math.min(1, dt * 18);

    siguiente -= dt;
    if (siguiente <= 0) { aparecer(); siguiente = .75 - (1 - tiempo / 30) * .4; }

    const arriba = H - 40 - JH;
    for (const c of cosas) {
      c.y += c.v * dt;
      if (!c.fuera && c.y + c.h >= arriba + 6 && c.y + c.h <= arriba + JH + 10 &&
          c.x + c.w > jugadorX - JW / 2 + 6 && c.x < jugadorX + JW / 2 - 6) {
        c.fuera = true;
        if (c.tipo === "fantasma") {
          vidas--; textos.push({ x: c.x + c.w / 2, y: arriba, txt: "-1 ♥", col: "#ff3fa4", t: 0 });
          pitido([220, 150], .09, "sawtooth");
        } else {
          const p = c.tipo === "moneda" ? 25 : 10;
          puntos += p; textos.push({ x: c.x + c.w / 2, y: arriba, txt: "+" + p, col: c.tipo === "moneda" ? "#ffcf3a" : "#b8ff3c", t: 0 });
          pitido(c.tipo === "moneda" ? [988, 1319] : 660, .05);
        }
      }
      if (c.y > H) c.fuera = true;
    }
    cosas = cosas.filter(c => !c.fuera);
    textos.forEach(x => x.t += dt);
    textos = textos.filter(x => x.t < .8);

    dibujar();
    pintarHud();
    if (vidas <= 0 || tiempo <= 0) return terminar(vidas <= 0 ? "GAME OVER" : (window.T ? T("¡TIEMPO!", "TIME UP!") : "¡TIEMPO!"));
    requestAnimationFrame(paso);
  }

  function dibujar() {
    ctx.clearRect(0, 0, W, H);
    // piso
    ctx.fillStyle = "#7b12e0"; ctx.fillRect(0, H - 34, W, 4);
    ctx.fillStyle = "rgba(123,18,224,.25)"; ctx.fillRect(0, H - 30, W, 30);
    for (const c of cosas) {
      ctx.save();
      ctx.translate(Math.round(c.x + c.w / 2), Math.round(c.y + c.h / 2));
      ctx.rotate(Math.sin((c.y / 60)) * c.giro);
      ctx.drawImage(c.img, -c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    ctx.drawImage(bandeja, Math.round(jugadorX - JW / 2), H - 40 - JH, JW, JH);
    ctx.font = "700 22px Silkscreen, monospace";
    ctx.textAlign = "center";
    for (const x of textos) {
      ctx.globalAlpha = 1 - x.t / .8;
      ctx.fillStyle = x.col;
      ctx.fillText(x.txt, x.x, x.y - x.t * 60);
    }
    ctx.globalAlpha = 1;
  }

  function terminar(titulo) {
    estado = "fin";
    const nuevo = puntos > record;
    if (nuevo) { record = puntos; try { localStorage.setItem("ark-record", record); } catch (e) {} elRecord.textContent = record; }
    capaTitulo.textContent = titulo;
    const T = window.T || (es => es);
    capaSub.textContent = nuevo && puntos > 0
      ? T(`¡Nuevo récord: ${puntos} puntos! Ahora ven a probar las máquinas de verdad.`, `New high score: ${puntos} points! Now come try the real machines.`)
      : T(`Hiciste ${puntos} puntos. Tu récord es ${record}.`, `You scored ${puntos} points. Your best is ${record}.`);
    botonJugar.textContent = "JUGAR OTRA VEZ";
    capa.hidden = false;
    botonJugar.focus({ preventScroll: true });
    pitido(nuevo ? [523, 659, 784, 1047] : [392, 330, 262], .12);
    window.medir && medir("juego_fin", { puntos, record });
  }

  function empezar() {
    reiniciar();
    capa.hidden = true;
    estado = "juego";
    pitido([523, 784, 1047], .06);
    window.medir && medir("juego_inicio");
    requestAnimationFrame(t => { ultimo = t; paso(t); });
  }
  botonJugar.addEventListener("click", empezar);

  // Controles: mouse, dedo y flechas
  function mover(e) {
    const r = cv.getBoundingClientRect();
    objetivoX = (e.clientX - r.left) / r.width * W;
  }
  cv.addEventListener("pointermove", mover);
  cv.addEventListener("pointerdown", mover);
  addEventListener("keydown", e => {
    if (estado === "juego" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { teclas[e.key] = true; e.preventDefault(); }
  });
  addEventListener("keyup", e => { teclas[e.key] = false; });

  new IntersectionObserver(([e]) => { enVista = e.isIntersecting; }, { threshold: .3 }).observe(cv);

  // Pantalla de espera: dibujo de muestra
  reiniciar();
  (function muestra() {
    const ejemplo = [["hamburguesa", 90, 140], ["pizza", 300, 230], ["fantasma", 180, 330], ["moneda", 360, 120], ["helado", 70, 400]];
    cosas = ejemplo.map(([tipo, x, y]) => { const img = SPRITES.obtener(tipo); return { tipo, img, x, y, w: img.width * ESCALA, h: img.height * ESCALA, giro: 0 }; });
    dibujar(); cosas = [];
  })();
})();
