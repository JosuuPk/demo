/*
  Menú de Smooth Lechería.
  Para cambiar un precio, edita "usd". Si un producto no tiene precio confirmado, deja usd: null
  y la página mostrará "Precio en el local".
  Fuente: Instagram @smooth_lecheria (destacadas y publicaciones), diciembre 2026.
*/
window.SMOOTH_MENU = [
  {
    id: "cafes",
    nombre: "Cafés",
    color: "#C98A4B",
    items: [
      { n: "Espresso", usd: 1.5 },
      { n: "Ristretto", usd: 1.5 },
      { n: "Doppio", usd: 1.5 },
      { n: "Lungo", usd: 1.99 },
      { n: "Americano", usd: 2.5 },
      { n: "Macchiato", usd: 2.5 },
      { n: "Bombón", usd: 2.99 },
      { n: "Latte vainilla", usd: 3.5 },
      { n: "Cappuccino", usd: 3.5 },
      { n: "Mocaccino", usd: 3.5 },
      { n: "Latte Smooth", usd: 4.99, tag: "Premium" },
      { n: "Cappuccino americano", usd: 4.99, tag: "Premium" }
    ]
  },
  {
    id: "smoothies",
    nombre: "Smoothies",
    color: "#E0313F",
    items: [
      { n: "Criminal", usd: null },
      { n: "Advance", usd: null },
      { n: "Passion Energy", usd: null },
      { n: "Tropicana", usd: null },
      { n: "Limón Pink", usd: null },
      { n: "Mega Mora", usd: null },
      { n: "Mango Sun", usd: null },
      { n: "3 en 1", usd: null },
      { n: "Piña colada", usd: null }
    ]
  },
  {
    id: "jugos",
    nombre: "Jugos naturales",
    color: "#F4B23E",
    items: [
      { n: "Fresa", usd: null },
      { n: "Limón", usd: null },
      { n: "Parchita", usd: null },
      { n: "Durazno", usd: null },
      { n: "Piña", usd: null },
      { n: "Cambur", usd: null },
      { n: "Naranja", usd: null },
      { n: "Patilla", usd: null },
      { n: "Melón", usd: null },
      { n: "Melocotón", usd: null },
      { n: "Guanábana", usd: null }
    ]
  },
  {
    id: "batidos",
    nombre: "Batidos",
    color: "#B07A5A",
    items: [
      { n: "Toddy", usd: null },
      { n: "Cerelac", usd: null },
      { n: "Cerelac fresa", usd: null },
      { n: "Cerelac cambur", usd: null }
    ]
  },
  {
    id: "detox",
    nombre: "Detox by Epse",
    color: "#79B84A",
    items: [
      { n: "Jugo verde", usd: null },
      { n: "Hidratante", usd: null }
    ]
  },
  {
    id: "infusiones",
    nombre: "Infusiones",
    color: "#D9876E",
    items: [
      { n: "Té verde", usd: null },
      { n: "Té negro", usd: null },
      { n: "Té de Jamaica", usd: null },
      { n: "Té frutos rojos", usd: null },
      { n: "Té de limón y jengibre", usd: null }
    ]
  },
  {
    id: "promos",
    nombre: "Promos",
    color: "#F28C28",
    items: [
      { n: "Plato del día", usd: 6.99, desc: "El almuerzo cambia cada día. Pregunta cuál toca hoy." },
      { n: "Empanada + latte", usd: 4.5 }
    ]
  }
];
