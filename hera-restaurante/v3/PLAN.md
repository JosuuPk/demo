# Hera v3 · plan (skill web-premium-negocios v0.3)

- **Modo:** Persuadir. **Mundo:** la noche en la Marina: piedra, ratán, nichos encendidos y el letrero que se ilumina. Es de noche, así que el fondo es oscuro.
- **Paleta (de las fotos, la misma de la v2):** noche #1C1410, marfil #F3EBDD, ámbar #E8A54B, dorado #B8893C, yeso #D9C3A0 y nogal #3A2418.
- **Fuentes:** Italiana para los títulos (máximo 88 px) y Hanken Grotesk para el texto (16 px). Alojadas en `../v2/fonts`.
- **Momento de autor:** el letrero HERA se enciende letra por letra (1,6 s, solo la primera vez en la visita) y la banda de satén se anuda sobre el local (clip-path, 1,1 s, power4.out).
- **Movimiento de apoyo:**
  - escritorio: parallax de las tres ventanas, la galería "Una noche" fija avanzando de lado y la banda de cumpleaños que cruza las fotos;
  - teléfono: scroll nativo y deslizar.
- **Acción:** el formulario de reserva está en el primer pantallazo del escritorio. En el teléfono, el botón "Reservar" va en la barra y "Reservar mesa" queda fijo abajo cuando el formulario ya pasó.
- **SEO:**
  - h1 "Cocina mediterránea frente al agua, en Lechería";
  - title con restaurante + karaoke + Lechería;
  - platos estrella con precio en el HTML;
  - JSON-LD Restaurant con horario y amenidades;
  - `noindex` porque es un demo.
- **Revisión:** sin errores de consola, sin desborde lateral, fuentes cargadas. Se reutiliza `app.js` de la v2 (reserva, carta, BCV) sin cambios.
