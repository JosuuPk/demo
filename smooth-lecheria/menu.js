/*
  Menú de Smooth Lechería.
  Cada categoría tiene grupos y cada grupo tiene productos.
  Para cambiar un precio, edita "usd". Sin precio confirmado: usd: null (se muestra "Precio en el local").
  Fuente: Instagram @smooth_lecheria (destacadas "Menú" y publicaciones), revisado en diciembre 2026.
  Pollo a la plancha ($10) y pasta marinera ($16): precios dichos en su reel de Instagram.
  Los precios confirmados salen de la publicación "Conoce el menú de cafés" y de las promos.
*/
window.SMOOTH_MENU = [
  {
    id: "cafes", nombre: "Cafés", color: "#C98A4B",
    grupos: [
      { titulo: "Calientes", items: [
        { n: "Espresso", usd: 1.5 },
        { n: "Ristretto", usd: 1.5 },
        { n: "Doppio", usd: 1.5 },
        { n: "Lungo", usd: 1.99 },
        { n: "Americano", usd: 2.5 },
        { n: "Macchiato", usd: 2.5 },
        { n: "Cortado", usd: null },
        { n: "Carajillo", usd: null },
        { n: "Latte vainilla", usd: 3.5 },
        { n: "Latte", usd: null, desc: "Tradicional, caramelo o americano con crema chantilly" },
        { n: "Cappuccino", usd: 3.5, desc: "Tradicional, vainilla o canela" },
        { n: "Mocaccino", usd: 3.5 },
        { n: "Flat white", usd: null },
        { n: "Chocolate caliente", usd: null }
      ]},
      { titulo: "Premium", items: [
        { n: "Latte Smooth", usd: 4.99, desc: "Leche condensada, caramelo y crema chantilly" },
        { n: "Cappuccino americano", usd: 4.99, desc: "Con crema chantilly" },
        { n: "Choco Latte Smooth", usd: null, desc: "Leche achocolatada, sirope de chocolate, leche condensada y crema chantilly" }
      ]},
      { titulo: "Cafés postre", items: [
        { n: "Bombón", usd: 2.99, desc: "Leche condensada, espresso y crema chantilly" },
        { n: "Bombón 3 tonos", usd: null, desc: "Sirope de chocolate, leche condensada, espresso y crema chantilly" },
        { n: "Affogato", usd: null, desc: "Espresso y helado" }
      ]},
      { titulo: "Fríos", items: [
        { n: "Smooth Iced Coffee", usd: null, desc: "Espresso, leche, tapiocas, hielo y crema chantilly" },
        { n: "American Iced Coffee", usd: null },
        { n: "Frappuccino", usd: null, desc: "Frappu-latte o frappu-moca" },
        { n: "Cold brew", usd: null }
      ]}
    ]
  },
  {
    id: "promos", nombre: "Promos", color: "#F28C28",
    grupos: [
      { titulo: "", items: [
        { n: "Plato del día", usd: 6.99, desc: "El almuerzo cambia cada día. Pregunta cuál toca hoy." },
        { n: "Empanada + latte", usd: 4.5 }
      ]}
    ]
  },
  {
    id: "desayunos", nombre: "Desayunos", color: "#E8B04A",
    grupos: [
      { titulo: "", items: [
        { n: "Panquecas Smooth", usd: null, desc: "Tocineta, huevo, queso y miel" },
        { n: "Desayuno criollo", usd: null },
        { n: "Croissant de jamón y queso", usd: null },
        { n: "Sándwich de jamón y queso", usd: null, desc: "Con vegetales" },
        { n: "Sándwich Smooth", usd: null, desc: "Jamón, queso, tocineta, vegetales y gratinado de bechamel" },
        { n: "Huevos estrellados", usd: null, desc: "Con queso, tocineta y pan tostado" },
        { n: "Waffles Smooth", usd: null, desc: "Tocineta, huevo, queso y miel" },
        { n: "Waffles de jamón y queso", usd: null },
        { n: "Waffles dulces", usd: null, desc: "A tu gusto: Nutella, arequipe, helado, miel, frutas o crema chantilly" }
      ]},
      { titulo: "Empanadas y pastelitos", items: [
        { n: "Empanadas", usd: null, desc: "Carne mechada, jamón y queso, papa con queso, pabellón o pollo" },
        { n: "Pastelitos maracuchos", usd: null, desc: "Carne mechada, jamón y queso, papa con queso, pizza o pollo" }
      ]}
    ]
  },
  {
    id: "entradas", nombre: "Entradas", color: "#D9876E",
    grupos: [
      { titulo: "", items: [
        { n: "Bruschetta pomodoro", usd: null },
        { n: "Prosciutto e formaggio", usd: null, desc: "Jamón serrano, queso manchego y aceitunas negras" },
        { n: "Frutos del mar tempurizados", usd: null },
        { n: "Salpicón de mariscos", usd: null },
        { n: "Ceviche de la casa", usd: null },
        { n: "Carpaccio", usd: null, desc: "De lomito, pulpo o salmón" },
        { n: "Pulpo", usd: null, desc: "A la gallega, sorrentina o Pulpo Smooth" },
        { n: "Camarones", usd: null, desc: "Enchilados o al ajillo" },
        { n: "Tequeños especiales de la casa", usd: null, desc: "Raciones a partir de 4 unidades" },
        { n: "Papas fritas tradicionales", usd: null },
        { n: "Papas fritas trufadas", usd: null },
        { n: "Papas fritas Tex-Mex", usd: null, desc: "Carne molida picante" },
        { n: "Papas fritas americanas", usd: null, desc: "Queso cheddar con tocineta crocante" },
        { n: "Nuggets de pollo con papas fritas", usd: null }
      ]}
    ]
  },
  {
    id: "almuerzos", nombre: "Almuerzos y cenas", color: "#E0313F",
    grupos: [
      { titulo: "Menú ejecutivo", nota: "Todos incluyen 2 contornos y bebida.", items: [
        { n: "Pasticho", usd: null },
        { n: "Asado negro", usd: null },
        { n: "Pasta boloñesa", usd: null },
        { n: "Pasta de la granja", usd: null },
        { n: "Parrilla salteada mixta", usd: null },
        { n: "Parrilla de pollo", usd: null },
        { n: "Parrilla de carne", usd: null },
        { n: "Milanesas gratinadas", usd: null },
        { n: "Pollo a la plancha", usd: 10, desc: "Con papas y ensalada fresca" },
        { n: "Filet de pescado", usd: null },
        { n: "Pabellón criollo", usd: null }
      ]},
      { titulo: "Carnes y aves", items: [
        { n: "Cartoccio de lomito", usd: null, desc: "Lomito en salsa de champiñones y jamón serrano, con vermicelli cuatro quesos" },
        { n: "Steak de lomito a la romana", usd: null, desc: "En salsa cremosa de pimienta, con puré de vegetales" },
        { n: "Cordon bleu de pollo", usd: null },
        { n: "Pechuga de pollo al faro", usd: null, desc: "Medallones con queso mozzarella y tomates al pesto, con puré gratinado" },
        { n: "Suprema de pollo", usd: null, desc: "Rellena de jamón de pavo, gratinada, con papas salteadas" },
        { n: "Pollo a la plancha", usd: null, desc: "Con dos contornos: puré de papas y vegetales salteados" }
      ]},
      { titulo: "Pescados y mariscos", items: [
        { n: "Sopa de mariscos", usd: null },
        { n: "Asopado", usd: null },
        { n: "Fosforera", usd: null },
        { n: "Churrasco Bella Menier", usd: null }
      ]},
      { titulo: "Pastas y arroz", items: [
        { n: "Pasta marinera", usd: 16, desc: "Con camarones enteros y salsa de la casa" },
        { n: "Lingüini al filetto Betina", usd: null, desc: "Salsa al filetto con tiras de lomito" },
        { n: "Vermicelli frutti di mare", usd: null, desc: "Calamares, camarones y pulpo en salsa blanca" },
        { n: "Vermicelli a la tailandesa", usd: null, desc: "Cebollín, calabacín y zanahoria salteados con pollo y lomito en salsa de soya" },
        { n: "Pasta carbonara", usd: null },
        { n: "Pasta Alfredo con pollo y camarones", usd: null },
        { n: "Pasta al pesto", usd: null },
        { n: "Risotto de ajo porro y camarones", usd: null },
        { n: "Risotto frutti di mare", usd: null, desc: "Calamares, camarones y pulpo en salsa blanca" },
        { n: "Risotto de lomito y tomate seco", usd: null, desc: "Tiras de lomito, tomate seco y queso parmesano" }
      ]},
      { titulo: "Ensaladas", items: [
        { n: "César tradicional", usd: null },
        { n: "César con pollo", usd: null },
        { n: "César con pollo y camarones", usd: null },
        { n: "Caprese de la casa", usd: null, desc: "Tomate, queso de búfala y jamón serrano con salsa de pesto" },
        { n: "Ensalada de la granja", usd: null, desc: "Lechuga, tomate, cebolla morada, aceitunas, maíz, mozzarella y pollo crispy con aderezo de mostaza y miel" }
      ]},
      { titulo: "Hamburguesas", items: [
        { n: "Clásica de carne", usd: null },
        { n: "Clásica de pollo", usd: null, desc: "Pollo crispy o a la plancha" },
        { n: "Smooth Burger mixta", usd: null, desc: "Carne y pollo crispy, carne y chuleta ahumada, pollo crispy y chuleta, doble carne, doble pollo o doble chuleta" },
        { n: "Club house con papas fritas", usd: null }
      ]}
    ]
  },
  {
    id: "bebidas", nombre: "Bebidas", color: "#79B84A",
    grupos: [
      { titulo: "Smoothies", items: [
        { n: "Criminal", usd: null, desc: "Fresa, piña y parchita" },
        { n: "Advance", usd: null, desc: "Fresa, cambur y parchita" },
        { n: "Passion Energy", usd: null, desc: "Zanahoria, remolacha, parchita y naranja" },
        { n: "Tropicana", usd: null, desc: "Fresa, durazno, parchita y naranja" },
        { n: "Limón Pink", usd: null },
        { n: "Mega Mora", usd: null, desc: "Mora, naranja y limón" },
        { n: "Mango Sun", usd: null, desc: "Mango, cambur y parchita" },
        { n: "3 en 1", usd: null, desc: "Zanahoria, remolacha y naranja" },
        { n: "Piña colada", usd: null }
      ]},
      { titulo: "Jugos naturales", items: [
        { n: "Fresa", usd: null }, { n: "Limón", usd: null }, { n: "Parchita", usd: null },
        { n: "Durazno", usd: null }, { n: "Piña", usd: null }, { n: "Cambur", usd: null },
        { n: "Naranja", usd: null }, { n: "Patilla", usd: null }, { n: "Melón", usd: null },
        { n: "Melocotón", usd: null }, { n: "Guanábana", usd: null }
      ]},
      { titulo: "Milkshakes", items: [
        { n: "Milkshake Flips", usd: null },
        { n: "Milkshake Oreo", usd: null },
        { n: "Milkshake Samba", usd: null },
        { n: "Milkshake Hershey's", usd: null }
      ]},
      { titulo: "Milkshakes kids", items: [
        { n: "Milkshake kids Oreo", usd: null },
        { n: "Milkshake kids Samba", usd: null },
        { n: "Milkshake kids Pirulín", usd: null }
      ]},
      { titulo: "Batidos", items: [
        { n: "Toddy", usd: null },
        { n: "Cerelac", usd: null },
        { n: "Cerelac fresa", usd: null },
        { n: "Cerelac cambur", usd: null }
      ]},
      { titulo: "Detox by Epse", items: [
        { n: "Jugo verde", usd: null, desc: "Pepino, limón, piña y céleri" },
        { n: "Hidratante", usd: null }
      ]},
      { titulo: "Infusiones frías y calientes", items: [
        { n: "Té verde", usd: null },
        { n: "Té negro", usd: null },
        { n: "Té de Jamaica", usd: null },
        { n: "Té frutos rojos", usd: null },
        { n: "Té de limón y jengibre", usd: null }
      ]},
      { titulo: "Refrescos y otros", items: [
        { n: "Nestea", usd: null, desc: "Limón o durazno" },
        { n: "Refresco", usd: null },
        { n: "Gatorade", usd: null },
        { n: "Agua", usd: null }
      ]}
    ]
  },
  {
    id: "postres", nombre: "Postres", color: "#B07A5A",
    grupos: [
      { titulo: "Minicakes", items: [
        { n: "Minicake de Nutella", usd: null },
        { n: "Minicake de arequipe", usd: null },
        { n: "Minicake de limón", usd: null },
        { n: "Minicake de zanahoria", usd: null },
        { n: "Minicake marmoleada", usd: null },
        { n: "Minicake de piña", usd: null }
      ]},
      { titulo: "Muffins", items: [
        { n: "Muffin de cambur y pasas", usd: null },
        { n: "Muffin de naranja y almendras", usd: null },
        { n: "Muffin de limón y arándanos", usd: null },
        { n: "Muffin marmoleado", usd: null }
      ]},
      { titulo: "Cheesecake", items: [
        { n: "Cheesecake Oreo Nutella", usd: null },
        { n: "Cheesecake de fresa", usd: null },
        { n: "Cheesecake choco Nutella", usd: null },
        { n: "Cheesecake de parchita", usd: null },
        { n: "Cheesecake de caramelo", usd: null }
      ]},
      { titulo: "Postres fríos", items: [
        { n: "Pie de limón", usd: null },
        { n: "Pie de parchita", usd: null },
        { n: "Quesillo", usd: null },
        { n: "Tres leches", usd: null },
        { n: "Red velvet", usd: null },
        { n: "Torta de chocolate", usd: null },
        { n: "Tiramisú", usd: null },
        { n: "Profiteroles", usd: null }
      ]},
      { titulo: "Helados en copa", items: [
        { n: "Mantecado", usd: null },
        { n: "Chocolate", usd: null },
        { n: "Choco-brownie", usd: null },
        { n: "Fresa", usd: null },
        { n: "Torta suiza", usd: null },
        { n: "Ron con pasas", usd: null },
        { n: "Coco", usd: null }
      ]}
    ]
  },
  {
    id: "bar", nombre: "Bar", color: "#8E5BA8",
    grupos: [
      { titulo: "Cócteles", items: [
        { n: "Piña colada (cóctel)", usd: null },
        { n: "Caipiriña / Caipiroska", usd: null },
        { n: "Daiquiri", usd: null },
        { n: "Mojito", usd: null, desc: "Tradicional o combinado con fresa, parchita o piña" },
        { n: "Margarita", usd: null },
        { n: "Tinto de verano", usd: null },
        { n: "Vinos", usd: null, desc: "En botella y por copa" },
        { n: "Vodka tonic", usd: null },
        { n: "Gin tonic", usd: null },
        { n: "Sunshine cup", usd: null },
        { n: "Kamikaze", usd: null }
      ]},
      { titulo: "Cervezas nacionales", items: [
        { n: "Polar Pilsen", usd: null }, { n: "Polar Light", usd: null },
        { n: "Solera Reserva", usd: null }, { n: "Solera Light", usd: null },
        { n: "Solera Verde", usd: null }, { n: "Solera Kriek", usd: null },
        { n: "Solera IPA", usd: null }, { n: "Zulia", usd: null }, { n: "Zulia Tercio", usd: null }
      ]},
      { titulo: "Internacionales", items: [
        { n: "Red Bull", usd: null }, { n: "Monster", usd: null },
        { n: "Coronita Extra", usd: null }, { n: "Corona Light", usd: null },
        { n: "Heineken", usd: null }, { n: "Budweiser", usd: null }, { n: "Modelo", usd: null }
      ]}
    ]
  }
];

/* Portadas de cada categoría (fotos reales de su Instagram) e ilustraciones donde no hay foto */
(function () {
  var portadas = {
    cafes: { img: "img/cover-cafes.webp" },
    desayunos: { img: "img/cover-desayunos.webp" },
    almuerzos: { img: "img/cover-almuerzos.webp" },
    promos: { img: "img/cover-promos.webp", alt: "Plato del día: pollo frito, ensalada y arepitas" },
    entradas: { ilus: "entradas" },
    bebidas: { ilus: "bebidas" },
    postres: { img: "img/cover-postres.webp" },
    bar: { img: "img/coctel.webp" }
  };
  var orden = ["cafes", "desayunos", "almuerzos", "promos", "entradas", "bebidas", "postres", "bar"];
  window.SMOOTH_MENU.forEach(function (c) { c.portada = portadas[c.id] || {}; });
  window.SMOOTH_MENU.sort(function (a, b) { return orden.indexOf(a.id) - orden.indexOf(b.id); });
  var postres = window.SMOOTH_MENU.filter(function (c) { return c.id === "postres"; })[0];
  postres.grupos.forEach(function (g) { if (g.titulo === "Muffins") g.img = "img/muffins.webp"; });
})();
