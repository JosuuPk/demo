---
name: Hera Restaurante · v2
description: Noche cálida frente al agua; la banda de satén nombra cada celebración.
colors:
  noche: "#1C1410"
  noche-2: "#261B15"
  nogal: "#3A2418"
  yeso: "#D9C3A0"
  tinta: "#2A1D14"
  marfil: "#F3EBDD"
  marfil-2: "#CDBBA0"
  ambar: "#E8A54B"
  dorado: "#B8893C"
  dorado-tinta: "#6B4718"
  teal: "#3A8086"
  mostaza: "#C9962E"
  ambar-2: "#F2BC6E"
  noche-3: "#33261D"
  yeso-2: "#CDB48C"
  tinta-2: "#5A4430"
  banda-letra: "#8A6022"
  banda-detalle: "#7A5A30"
  borde-campo: "#4A3A2C"
  nota: "#A8957C"
  aviso: "#120D0A"
typography:
  display:
    fontFamily: "Italiana, Didot, serif"
    fontSize: "clamp(28px, 7.6vw, 64px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0.01em"
  banda:
    fontFamily: "Italiana, Didot, serif"
    fontSize: "clamp(25px, 7.4vw, 60px)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0.06em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.12em"
rounded:
  card: "12px"
  field: "10px"
  pill: "999px"
spacing:
  gutter-mobile: "16px"
  gutter-tablet: "32px"
  section: "56px"
  section-desktop: "96px"
components:
  button-primary:
    backgroundColor: "{colors.ambar}"
    textColor: "{colors.noche}"
    rounded: "{rounded.pill}"
    height: "52px"
    padding: "0 22px"
  button-on-plaster:
    backgroundColor: "{colors.tinta}"
    textColor: "{colors.marfil}"
    rounded: "{rounded.pill}"
  chip:
    backgroundColor: "{colors.noche}"
    textColor: "{colors.marfil}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  chip-selected:
    backgroundColor: "{colors.ambar}"
    textColor: "{colors.noche}"
  input:
    backgroundColor: "{colors.noche-2}"
    textColor: "{colors.marfil}"
    rounded: "{rounded.field}"
---

# Design System: Hera Restaurante · v2

## Overview

**Creative North Star: "La banda de celebración"**

Hera de noche: yeso cálido, nichos iluminados, lámparas de ratán y la marina al fondo. La página se lee como una mesa reservada para una ocasión, y la banda de satén marfil con laureles dorados (la misma que se pone quien cumple años) es el objeto que la cuenta. Al elegir una ocasión y escribir un nombre, la banda se reescribe ("Feliz cumpleaños, Ana") y pasa un brillo una sola vez.

El ritmo alterna noche (escena, carta) y yeso (la noche en fotos, visita), con una pausa en nogal para celebraciones. Todas las fotos son del local real; ninguna muestra caras de clientes.

**Key Characteristics:**
- La reserva vive en la primera pantalla; WhatsApp es la única acción.
- Una sola pieza de movimiento propia: el brillo de la banda.
- Display Italiana solo en titulares y en la banda; todo lo demás en Hanken Grotesk.

## Colors

### Primary
- **Ámbar de lámpara** (ambar): botones de acción, chip seleccionado, foco. Es la luz del ratán.

### Secondary
- **Dorado de laurel** (dorado): bordes y laureles de la banda. Sobre yeso, el texto usa dorado-tinta para pasar 4.5:1.

### Tertiary
- **Teal de cojín** (teal) y **mostaza de cojín** (mostaza): los dos cojines del salón, una vez cada uno (subrayado de la pestaña activa de la carta y rombos de los rasgos).

### Neutral
- **Noche** (noche, noche-2) para el fondo y los campos, **nogal** para celebraciones, **yeso** para las secciones claras, **marfil** para el texto sobre oscuro y **tinta** para el texto sobre yeso.

**The Cushion Rule.** Teal y mostaza aparecen una vez cada uno, nunca como fondo.

## Typography

**Display Font:** Italiana (con Didot, serif)
**Body Font:** Hanken Grotesk (con system-ui)

### Hierarchy
- **Display** (400, clamp 28–64px, 1.05): h1 y h2, en balance y con 14–16ch como máximo.
- **Banda** (400, mayúsculas, 0.06em): solo en la banda; si pasa de 20 caracteres baja a clamp(22px, 6vw, 50px).
- **Body** (400, 16px, 1.55): párrafos de 56ch como máximo.
- **Label** (600, 12px, mayúsculas, 0.12em): leyendas de los campos del formulario, nada más.

**The No-Kicker Rule.** Ningún titular lleva etiqueta en mayúsculas encima; las mayúsculas pequeñas solo nombran campos.

## Layout

En móvil, una columna con margen de 16px: foto, banda, titular y formulario, con el botón de WhatsApp dentro de la primera pantalla (390×844). Desde 700px el margen es 32px. Desde 1000px la escena es una rejilla de 1.05fr/1fr: la foto ocupa la columna izquierda en toda su altura, a la derecha van el texto y el formulario, y la banda cruza las dos columnas en una fila propia. Las secciones usan 56px de padding vertical en móvil y 96px en escritorio, y el ancho máximo del contenido es 1240px.

## Elevation & Depth

Profundidad por luz, no por tarjetas: sombras largas y suaves de tono noche (0 10px 30px -12px rgba(0,0,0,.55)) bajo fotos y la barra de mesa. La banda lleva una sombra propia más un bisel interior dorado de 3px que la hace leer como tela.

## Shapes

Fotos y mapa con esquinas de 12px, campos de 10px, y botones, chips y stepper en píldora completa. La banda no tiene radio: es una tira inclinada a -5° que sobresale de la pantalla.

## Components

### Buttons
Primario: píldora ámbar de 52px con texto noche e icono de WhatsApp. Sobre yeso se invierte a tinta con texto marfil.

### Chips
Ocasiones en píldoras con borde marfil al 20%; la seleccionada es ámbar. En móvil se desplazan en una sola fila y en escritorio pasan a varias filas.

### Inputs / Fields
Campos en noche-2 con borde #4A3A2C; al enfocar, borde ámbar con un halo de 3px. El stepper de personas es una píldora con botones circulares de 36px.

### Navegación de la carta
Tres niveles: Cocina/Bar (pestañas Italiana), categorías en píldoras y subgrupos subrayados en ámbar con su número de platos. Categorías y subgrupos quedan fijos bajo la barra, y se ve un subgrupo a la vez para no perder un plato al subir y bajar.

### Navigation
Barra noche con el logo y tres anclas (Carta, Celebraciones, Visítanos).

### La banda (signature)
Tira de satén marfil con degradado de brillo, bordes dorados y laureles SVG a cada lado. Su texto sale del formulario (ocasión y nombre) y el detalle da fecha, hora y personas. En celebraciones hay una versión mini, fija en "Feliz cumpleaños", cruzada sobre la rejilla de fotos.

## Do's and Don'ts

### Do:
- **Do** usar solo fotos del local real, sin caras de clientes.
- **Do** dejar que la banda sea el único momento animado (brillo de 1.1s; se desactiva con reduced-motion).
- **Do** mantener el botón de WhatsApp dentro del primer viewport en móvil.

### Don't:
- **Don't** usar teal ni mostaza como fondos ni repetirlos.
- **Don't** poner Italiana en párrafos, botones ni etiquetas.
- **Don't** inventar reseñas, cifras ni capacidad del salón.
