// Dibujos pixelados hechos con texto: cada letra es un color, "." es vacío.
window.SPRITES = (function () {
  const C = {
    k: "#1b0f2e", // contorno
    y: "#f5a524", // pan / masa
    Y: "#ffd166", // brillo
    w: "#fff6d8", // ajonjolí / crema
    g: "#5bd94a", // lechuga
    r: "#ff4d4d", // tomate / pepperoni
    c: "#ffcc33", // queso
    b: "#7a3b16", // carne
    p: "#ff7ac8", // helado fresa
    m: "#c58b4e", // barquilla
    o: "#ffcf3a", // moneda
    O: "#c98a00", // moneda sombra
    v: "#8a2be2", // fantasma morado
    V: "#b673ff",
    e: "#ffffff", // ojos
    n: "#120a24"
  };
  const dibujos = {
    hamburguesa: [
      "...kkkkkk...",
      "..kyYyyyyk..",
      ".kyywyyywyk.",
      ".kyyyyyyyyk.",
      "kggggggggggk",
      "kcccrrrrccck",
      "kbbbbbbbbbbk",
      ".kyyyyyyyyk.",
      "..kkkkkkkk.."
    ],
    pizza: [
      "kkkkkkkkkkk",
      "kyyyyyyyyyk",
      ".kcrcccrck.",
      ".kcccrccck.",
      "..kcrccck..",
      "..kcccrck..",
      "...kccck...",
      "...kcrck...",
      "....kck....",
      ".....k....."
    ],
    helado: [
      "...kkkk...",
      "..kppwpk..",
      ".kpppppwk.",
      ".kppppppk.",
      ".kkkkkkkk.",
      "..kmmmmk..",
      "..kmkmmk..",
      "...kmmk...",
      "...kmkk...",
      "....kk...."
    ],
    tequeno: [
      "..........",
      ".kkkkkkkk.",
      "kyYyyYyyyk",
      "kywwwwwwyk",
      "kyyyYyyYyk",
      ".kkkkkkkk.",
      ".........."
    ],
    moneda: [
      "..kkkk..",
      ".kooook.",
      "kooOOook",
      "koOooOok",
      "koOooOok",
      "kooOOook",
      ".kooook.",
      "..kkkk.."
    ],
    fantasma: [
      "...kkkk...",
      "..kVvvvvk.",
      ".kVvvvvvvk",
      ".kveevveek",
      ".kvenvvenk",
      ".kvvvvvvvk",
      ".kvvvvvvvk",
      ".kvkvvkvvk",
      ".kk.kk.kk."
    ],
    bandeja: [
      "kkkkkkkkkkkkkkkk",
      "kVVVVVVVVVVVVVVk",
      ".kvvvvvvvvvvvvk.",
      "..kkkkkkkkkkkk.."
    ]
  };

  // Lienzo pequeño con el dibujo, para pintarlo escalado y sin suavizado
  function lienzo(nombre) {
    const d = dibujos[nombre], h = d.length, w = Math.max(...d.map(f => f.length));
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    d.forEach((fila, y) => [...fila].forEach((ch, x) => {
      if (C[ch]) { ctx.fillStyle = C[ch]; ctx.fillRect(x, y, 1, 1); }
    }));
    return cv;
  }
  const cache = {};
  function obtener(nombre) { return cache[nombre] || (cache[nombre] = lienzo(nombre)); }
  function url(nombre) { return obtener(nombre).toDataURL(); }
  return { obtener, url, nombres: Object.keys(dibujos) };
})();
