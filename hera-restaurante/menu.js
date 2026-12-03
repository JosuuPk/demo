/* img con ia: true = imagen ilustrativa generada con IA (cambiar por fotos reales del local antes de publicar).
   Menú de Hera Restaurante (cartas en PDF de octubre de 2026, enlazadas en su Linktree).
   Formato: secciones > categorías > grupos > items {n, usd, desc, perfil, tag}
   usd: precio en dólares. Si un precio cambia, se edita solo aquí. */
window.HERA_MENU = [
  {
    id: "cocina", nombre: "Cocina",
    categorias: [
      {
        id: "entradas", nombre: "Entradas", img: "img/ia-entradas.webp", ia: true, emblema: "olivo",
        grupos: [
          { titulo: "Para compartir", items: [
            { n: "Sopa de mariscos", usd: 12, desc: "Frutos del mar salteados, bañados en su caldo." },
            { n: "Antojos de camarón", usd: 10, desc: "Camarones empanizados envueltos en tajadas de plátano con cebollín y queso crema, terminados con salsa de anguila." },
            { n: "Flipando", usd: 15, desc: "Pulpo a la brasa con cerdo horneado crocante, sobre espuma de papa con paprika ahumada y aceite de chorizo." },
            { n: "Dátiles", usd: 10, desc: "Rellenos de chistorra, envueltos en tocineta, sobre aderezo de yogurt, queso azul trufado y aceite de eneldo." },
            { n: "Camarones al ajillo", usd: 12, desc: "Salteados en ajo, aceite de oliva y perejil, con papas fritas." },
            { n: "Creta olímpica", usd: 12, desc: "Tacos mediterráneos con mariscos rebozados, pico de gallo, chimichurri y salsa Egeo." },
            { n: "Nachos de estadio", usd: 10, desc: "Nachos crocantes con chili, pico de gallo, guacamole y queso cheddar." },
            { n: "Alitas de la victoria", usd: 9.5, desc: "En salsa BBQ, ajonjolí y cebollín, con papas fritas y kétchup." },
            { n: "Hell's wings", usd: 11, desc: "En BBQ picante y mango habanero, con papas fritas trufadas.", tag: "Picante" },
            { n: "Tequeños (8 unid.)", usd: 7, desc: "Queso blanco semiduro en masa de trigo, con dip de tártara." }
          ]},
          { titulo: "Ceviches y crudos", items: [
            { n: "Ceviche clásico", usd: 10, desc: "Pesca blanca en salsa de ají rojo y rocoto, con huancaína y batata glaseada." },
            { n: "Ceviche peruano", usd: 12, desc: "Pesca blanca y pulpo acevichado con cebolla morada y batata glaseada." },
            { n: "Ceviche frutos del mar", usd: 14, desc: "Camarón, pulpo, calamar y pesca blanca con limón, cebolla y salsa tres ajíes, con chips de plátano." },
            { n: "Crudo de pesca blanca", usd: 14, desc: "Marinado en aderezo cítrico de tomate, emulsión de aceitunas negras y polvo de prosciutto." },
            { n: "Mil hojas de salmón", usd: 10, desc: "Láminas de salmón ahumado con picadillo cítrico y aderezo." },
            { n: "Tartar Neptuno", usd: 12, desc: "Atún rojo, aceite de sésamo, ponzu y mostaza Dijon, con ensalada dinamita y aguacate." }
          ]},
          { titulo: "Carpaccios y tartar", items: [
            { n: "Carpaccio de lomito", usd: 12, desc: "Con rúgula, parmesano crocante, tapenade, emulsión de pepinillos y pesto." },
            { n: "Carpaccio de roast beef", usd: 14, desc: "Punta nacional marinada en mostaza Dijon y pimienta negra, con queso azul trufado y cebolla caramelizada." },
            { n: "Carpaccio de pulpo", usd: 18, desc: "Pulpo ahumado con picadillo cítrico, paprika ahumada y aderezo." },
            { n: "Tartar de res", usd: 10, desc: "Lomito magro con mostaza antigua, cebollín, cebolla y yema de codorniz." }
          ]},
          { titulo: "Ensaladas", items: [
            { n: "Ensalada griega", usd: 8, desc: "Tomate al olivo, cebolla morada, aceitunas negras, tzatziki, rollos de pepino y fresas confit." },
            { n: "Ensalada burrata", usd: 10, desc: "Burrata fresca, tomate cherry, pesto y prosciutto crocante." },
            { n: "Ensalada mediterránea", usd: 10 },
            { n: "Ensalada César", usd: 10, desc: "Lechuga romana, salsa César, crotones y parmesano." },
            { n: "César con pollo", usd: 12, desc: "La César clásica con pollo a la plancha." },
            { n: "César con camarones", usd: 15, desc: "La César clásica con camarones." }
          ]}
        ]
      },
      {
        id: "principales", nombre: "Principales", img: "img/cordero.webp", emblema: "laurel",
        grupos: [
          { titulo: "Carnes y aves", items: [
            { n: "Rack de cordero", usd: 27, desc: "A la parrilla en su salsa, con puré de papa, crema de manzana y ensalada de rúgula con aderezo de naranja.", img: "img/cordero.webp" },
            { n: "Steak pimienta", usd: 22, desc: "Lomito a la plancha en salsa de crema, pimienta y demiglace, con papas bravas." },
            { n: "Vacío a la parrilla (350 g)", usd: 50, desc: "Con dos contornos a elegir." },
            { n: "Punta importada (350 g)", usd: 48, desc: "Con ensalada Tentación y papas rústicas." },
            { n: "Entraña importada (350 g)", usd: 45, desc: "A la brasa, con dos contornos a elegir." },
            { n: "Entre costilla", usd: 18, desc: "Cerdo prensado en demiglace con puré de berenjena, yogurt ahumado y mil hojas de papa." },
            { n: "Suprema de pollo mediterránea", usd: 15, desc: "Pechuga rellena de camarón y tocineta, glaseada con salsa aurora marinera." },
            { n: "Burger Hera", usd: 12, desc: "Con mermelada de tocineta, fondue de queso y tocineta laminada. Con papas fritas." }
          ]},
          { titulo: "Del mar", items: [
            { n: "Salmón Egeo", usd: 25, desc: "Con costra de frutos secos y aromáticos, pilpil fusión y vegetales salteados." },
            { n: "Pulpo al grill", usd: 25, desc: "220 gramos de pulpo con el contorno que prefieras." },
            { n: "Camarones al termidor", usd: 18, desc: "En crema termidor con vino blanco, con pan pita o ciabatta." },
            { n: "Camarones tempura", usd: 14, desc: "Con papas fritas y una ración de ensalada César." },
            { n: "Pesca pilpil", usd: 14, desc: "A la brasa con salsa pilpil, hummus, vegetales al grill y flor de alcachofa frita." },
            { n: "Pesca vasca", usd: 14, desc: "Lomo de pescado en salsa pilpil y aceite de oliva, con papas al vapor." }
          ]},
          { titulo: "Risottos", items: [
            { n: "Risotto de langostinos", usd: 24, desc: "En crema con bisque y napolé, con almendras fileteadas." },
            { n: "Risotto de lomito y champiñón", usd: 22, desc: "Cremoso, con láminas de lomito y champiñón natural." },
            { n: "Risotto sote de buff", usd: 15, desc: "Con estofado de cordero, tomates ahumados e higos." },
            { n: "Risotto cacio e pepe", usd: 10, desc: "Clásico trufado con parmesano y pimienta." }
          ]},
          { titulo: "Pastas", items: [
            { n: "Papardelle de res", usd: 26, desc: "Al olio con fondue de queso azul trufado, centro de lomito al grill y demiglace." },
            { n: "Hera di sepia", usd: 22, desc: "Pasta negra en beurre blanc de erizos y guacuco, con langostinos.", tag: "De la casa" },
            { n: "Pasta frutti di mare", usd: 18, desc: "Linguini con camarón, pulpo y calamar en salsa arrabiata." },
            { n: "Pasta calamarata", usd: 16.5, desc: "Con salsa pomodoro, salsa blanca y calamares." },
            { n: "Lomito al oporto", usd: 15, desc: "Fetuccine con lomito de res en reducción de vino tinto." },
            { n: "Carbonara", usd: 13.5, desc: "Bucatini en salsa cremosa de queso y pimienta con tocineta crocante." }
          ]},
          { titulo: "Para dos", items: [
            { n: "Parrilla mediterránea", usd: 38, desc: "Frutos del mar, corte de carne, pollo, champiñones y chistorra, con papas fritas o rústicas." },
            { n: "Arroz a la marinera", usd: 30, desc: "Con camarón, calamar, pulpo, mejillón y cangrejo." },
            { n: "Fideuá", usd: 30, desc: "Fetuccine con sofrito de tomate, camarón, calamar, pulpo y mejillones." },
            { n: "Paella mixta", usd: 28, desc: "Con camarones, calamares, mejillones, pulpo y pechuga de pollo." }
          ]}
        ]
      },
      {
        id: "nuevos", nombre: "Lo nuevo", img: "img/pollo.webp", emblema: "estrella",
        grupos: [
          { titulo: "Recién llegados a la carta", items: [
            { n: "Spare ribs Teseo", usd: 20, desc: "Costillar a la BBQ con maíz dulce al grill, aros de cebolla y papas fritas. Para dos." },
            { n: "Pollo a la canasta", usd: 12, desc: "Crocante, con papas fritas, kétchup y salsa tártara.", img: "img/pollo.webp" },
            { n: "Nuggets de pollo", usd: 12, desc: "Con papas fritas y kétchup." },
            { n: "Trío de titanes", usd: 11, desc: "Tacos de carne al pastor, pulled pork y chili, con guacamole y pico de gallo." },
            { n: "Hera Burger II", usd: 11, desc: "250 g de carne rellena de queso fundido, tomates secos, rúcula y mermelada de tocineta. Con papas fritas." },
            { n: "Club house real", usd: 10, desc: "Triple sándwich en pan artesanal con pollo, tocineta, jamón, queso y huevo. Con papas fritas." },
            { n: "Trío de bruschettas", usd: 9, desc: "Con jamón serrano, queso crema, bocconcini, aceitunas negras, aguacate y salmón." }
          ]}
        ]
      }
    ]
  },
  {
    id: "bar", nombre: "Bar",
    categorias: [
      {
        id: "cocteles", nombre: "Coctelería", img: "img/ia-cocteleria.webp", ia: true, emblema: "copa",
        nota: "Cada cóctel lleva el nombre de una figura de la mitología griega.",
        grupos: [
          { titulo: "Cócteles de autor", items: [
            { n: "Hugo Spritz", usd: 10, perfil: "Refrescante, floral", desc: "Licor de flor de saúco, vino espumante y manzana verde." },
            { n: "Eos", usd: 7, perfil: "Herbal, refrescante", desc: "Kombucha Pinky Promise, jarabe de romero, limón, albahaca y gin." },
            { n: "Nueva Hera", usd: 6, perfil: "Dulce, refrescante, picante", desc: "Cordial de frutos rojos, piña y jengibre, vodka Smirnoff Spicy Tamarind y toronja.", tag: "De la casa" },
            { n: "Ares", usd: 6, perfil: "Cálido, intenso, amargo", desc: "Johnnie Walker Black Label, vermouth rosso y amargo de angostura." },
            { n: "Adhar", usd: 6, perfil: "Herbal, dulce, cremoso", desc: "Cordial de piña y romero, leche de coco, parchita, ginger beer y tequila reposado." },
            { n: "Paloma Hera", usd: 6, perfil: "Refrescante, cítrico", desc: "Kombucha de parchita, agave, tequila y borde de tajín." },
            { n: "Mango spicy", usd: 6, perfil: "Picante, afrutado", desc: "Jarabe de mango picante, tequila, triple sec y limón." },
            { n: "Mai tai", usd: 5, perfil: "Fuerte, dulce, fresco", desc: "Horchata de almendras, limón, triple sec y ron añejo." },
            { n: "Kom-mule", usd: 5, perfil: "Especiado, cítrico", desc: "Kombucha de limón, jengibre y hierbabuena, vodka y jarabe de jengibre." },
            { n: "Caipiroska tamarindo spicy", usd: 5, perfil: "Cítrico, picante", desc: "Vodka Smirnoff Tamarindo Spicy, limón y jarabe simple." }
          ]},
          { titulo: "Mocktails", nota: "Sin alcohol.", items: [
            { n: "Afrodita", usd: 5, perfil: "Especiado, cítrico", desc: "Cordial de frutos rojos especiado, infusión de jamaica y parchita." },
            { n: "Selene", usd: 5, perfil: "Herbal, afrutado", desc: "Kombucha de parchita, cordial de piña y romero, leche de coco." },
            { n: "Ambrosía", usd: 5, perfil: "Refrescante, cítrico", desc: "Infusión de té negro, jarabe simple y limón." },
            { n: "Ocaso", usd: 5, perfil: "Cítrico, dulce", desc: "Infusión de jamaica, parchita y miel." },
            { n: "Elíxir", usd: 5, perfil: "Cítrico, refrescante", desc: "Kombucha de pea butterfly, té verde, limón y agave." }
          ]}
        ]
      },
      {
        id: "vinos", nombre: "Vinos", img: "img/ia-vinos.webp", ia: true, emblema: "racimo",
        grupos: [
          { titulo: "Por copa", items: [
            { n: "Costa Sauvignon Blanc", usd: 6 },
            { n: "Puerto Viejo Merlot", usd: 5 }
          ]},
          { titulo: "Tintos", items: [
            { n: "Misiones de Rengo", usd: 32 },
            { n: "Rosario Cabernet", usd: 25 },
            { n: "Terra Andina Merlot", usd: 25 },
            { n: "Terra Andina Cabernet", usd: 25 },
            { n: "Puerto Viejo Merlot", usd: 20 },
            { n: "Puerto Viejo Cabernet", usd: 20 }
          ]},
          { titulo: "Blancos y rosado", items: [
            { n: "Costa", usd: 25 },
            { n: "Terra Andina Sauvignon Blanc", usd: 25 },
            { n: "Rosario Sauvignon Blanc", usd: 25 },
            { n: "Puerto Viejo Sauvignon Blanc", usd: 25 },
            { n: "Talamanca Sauvignon Blanc", usd: 25 },
            { n: "Rosario Rosé", usd: 25 }
          ]},
          { titulo: "Espumantes", items: [
            { n: "María Codorníu", usd: 40 },
            { n: "María Codorníu Brut", usd: 40 },
            { n: "Messias Brut", usd: 40 }
          ]}
        ]
      },
      {
        id: "licores", nombre: "Tragos y botellas", img: "img/ia-tragos.webp", ia: true, emblema: "anfora",
        grupos: [
          { titulo: "Tragos", items: [
            { n: "Ron Santa Teresa 1796", usd: 8 },
            { n: "Ron Santa Teresa Linaje", usd: 4 },
            { n: "Ron Cacique 500", usd: 4 },
            { n: "Whisky Buchanan's 18 años", usd: 12 },
            { n: "Whisky Old Parr o Buchanan's 12 años", usd: 7 },
            { n: "Whisky Black & White 8 años", usd: 4 },
            { n: "Tequila Don Julio Añejo", usd: 11 },
            { n: "Tequila Don Julio Blanco", usd: 10 },
            { n: "Tequila José Cuervo Reposado", usd: 7 },
            { n: "Vodka Grey Goose", usd: 10 },
            { n: "Vodka Stolichnaya", usd: 6 },
            { n: "Gin Tanqueray London", usd: 8 },
            { n: "Gin Tanqueray Ten", usd: 8 },
            { n: "Gin Canaima", usd: 7 },
            { n: "Gin Bombay", usd: 7 }
          ]},
          { titulo: "Botellas", items: [
            { n: "Buchanan's 18 años", usd: 130, desc: "Complejo, elegante y de larga persistencia." },
            { n: "Don Julio Añejo", usd: 130, desc: "Añejado en barrica, con notas dulces." },
            { n: "Don Julio Blanco", usd: 100, desc: "Fresco, cítrico y elegante." },
            { n: "Grey Goose", usd: 90, desc: "Vodka francés premium." },
            { n: "Johnnie Walker Black Label", usd: 60, desc: "Blend escocés con notas ahumadas." },
            { n: "José Cuervo Reposado", usd: 60, desc: "Notas de agave y vainilla." },
            { n: "Buchanan's 12 años", usd: 55, desc: "Notas de miel, fruta y roble." },
            { n: "Santa Teresa 1796", usd: 55, desc: "Triple añejamiento, de perfil elegante." },
            { n: "Stolichnaya", usd: 50, desc: "Suave y equilibrado." },
            { n: "Cacique 500", usd: 40, desc: "Blend suave con notas tostadas." },
            { n: "Santa Teresa Linaje", usd: 30, desc: "Notas especiadas y de madera." },
            { n: "Black & White 8 años", usd: 25, desc: "Whisky escocés suave y equilibrado." }
          ]},
          { titulo: "Arguile", items: [
            { n: "Love 69", usd: 20, desc: "Mezcla dulce y tropical." },
            { n: "Blue melon", usd: 20, desc: "Melón fresco y notas afrutadas." },
            { n: "Doble manzana", usd: 20, desc: "El clásico sabor tradicional árabe." }
          ]}
        ]
      },
      {
        id: "bebidas", nombre: "Cervezas y bebidas", img: "img/ia-bebidas.webp", ia: true, emblema: "jarra",
        grupos: [
          { titulo: "Cervezas", items: [
            { n: "Polar Pilsen", usd: 1.5 },
            { n: "Polar Light", usd: 1.5 },
            { n: "Zulia", usd: 1.5 },
            { n: "Solera Verde", usd: 2 },
            { n: "Solera Azul", usd: 2 },
            { n: "Michelada", usd: 2.5 }
          ]},
          { titulo: "Jugos naturales", items: [
            { n: "Fresa", usd: 2 },
            { n: "Melocotón", usd: 2 },
            { n: "Piña", usd: 2 },
            { n: "Guanábana", usd: 2 },
            { n: "Mora", usd: 2 },
            { n: "Parchita", usd: 2 },
            { n: "Lechosa", usd: 1.5 },
            { n: "Limonada", usd: 2 },
            { n: "Limonada con hierbabuena", usd: 2.5 }
          ]},
          { titulo: "Refrescos y agua", items: [
            { n: "Red Bull", usd: 6 },
            { n: "Nevada con gas", usd: 2.9 },
            { n: "Sparkling (original, toronja o limón)", usd: 2.5 },
            { n: "Aguakina 355 ml", usd: 2.5 },
            { n: "Soda 355 ml", usd: 2 },
            { n: "Coca-Cola (original, Zero o Light)", usd: 2 },
            { n: "Frescolita", usd: 2 },
            { n: "Chinotto", usd: 2 },
            { n: "Agua Minalba 355 ml", usd: 1.6 }
          ]}
        ]
      }
    ]
  }
];
