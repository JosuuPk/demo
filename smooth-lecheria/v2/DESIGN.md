---
name: Smooth Lechería · v2
description: La terraza de ladrillo; el plano de mesas crece mientras armas tu evento.
colors:
  ladrillo: "#B4532F"
  ladrillo-2: "#A4482A"
  junta: "#86361F"
  mesa: "#FAFAF7"
  mesa-2: "#EFEEE9"
  gris: "#E4E3DE"
  negro: "#141414"
  negro-2: "#232323"
  tinta-2: "#55524C"
  cereza: "#C8241F"
  cereza-viva: "#E0322F"
  manzana: "#8CCB5E"
  blanco: "#FFFFFF"
  humo: "#BDBDB6"
  nota-oscura: "#CFCDC6"
  pie-texto: "#A7A49C"
  pie-borde: "#2B2B2B"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(32px, 8.4vw, 64px)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
rounded:
  stepper-button: "9px"
  field: "12px"
  card: "14px"
  table: "22px"
  pill: "999px"
spacing:
  gutter-mobile: "16px"
  gutter-tablet: "32px"
  section-desktop: "88px"
components:
  button-primary:
    backgroundColor: "{colors.cereza}"
    textColor: "{colors.mesa}"
    rounded: "{rounded.card}"
    height: "54px"
  button-on-dark:
    backgroundColor: "{colors.mesa}"
    textColor: "{colors.negro}"
    rounded: "{rounded.card}"
  chip:
    backgroundColor: "{colors.mesa-2}"
    textColor: "{colors.negro}"
    rounded: "{rounded.pill}"
    padding: "9px 14px"
  chip-selected:
    backgroundColor: "{colors.negro}"
    textColor: "{colors.mesa}"
  input:
    backgroundColor: "{colors.mesa}"
    textColor: "{colors.negro}"
    rounded: "{rounded.field}"
    height: "48px"
---

# Design System: Smooth Lechería · v2

## Overview

**Creative North Star: "La terraza de ladrillo"**

Smooth es un piso de baldosa de ladrillo con juntas oscuras, mesas blancas redondas, un letrero negro y un logo con cereza y manzana. La página pone ese piso en la primera pantalla y lo convierte en el plano del evento: al subir el número de personas aparecen mesas y sillas (4 por mesa, hasta 80 personas), y el cartel dice "N personas · M mesas". El formulario es una mesa blanca que se apoya sobre el piso.

Lo primero son los eventos privados y corporativos; la invitación a comer en el local viene después. No se ofrece delivery porque no está confirmado.

**Key Characteristics:**
- El letrero real del local es el titular de marca; no hay logotipo redibujado.
- Una sola pieza de movimiento propia: mesas y sillas que aparecen con un pop escalonado.
- Una sola familia tipográfica (Bricolage Grotesque) con contraste de peso entre 800 y 400.

## Colors

### Primary
- **Cereza** (cereza): el botón de WhatsApp y nada más que compita con él. La cereza viva es solo el filo de 3px bajo la barra.

### Secondary
- **Manzana** (manzana): el botón redondo de WhatsApp en la barra, el punto de "abierto" y el anillo de foco.

### Neutral
- **Ladrillo** y **junta**: el piso, siempre como patrón de baldosa SVG y nunca como rejilla de degradados.
- **Mesa** y **mesa-2**: tarjetas y campos.
- **Negro** y **negro-2**: letrero, barra, cabecera del menú y visita.

**The Floor Rule.** El ladrillo es suelo: se pinta con el patrón de baldosas y lleva encima piezas blancas (mesas o tarjetas), nunca texto directo largo.

## Typography

**Body Font:** Bricolage Grotesque (con system-ui)

### Hierarchy
- **Display** (800, clamp 32–64px, 1.02, -0.025em): h1 y h2, 14ch como máximo.
- **Body** (400, 16px, 1.5).
- **Label** (700, 14px): leyendas de los campos, en minúscula natural.

## Layout

En móvil: aviso, letrero, barra sticky, piso con plano (118px de alto, 52px arriba para el cartel) y la tarjeta-mesa del formulario subiendo -24px sobre el piso. Desde 1000px el evento es una rejilla de 1.15fr/1fr sobre el patrón de ladrillo: el plano a la izquierda (340–460px) y la tarjeta a la derecha. El menú pasa a dos columnas con las categorías fijas a la izquierda. Las secciones usan 88px de padding vertical en escritorio y el contenido llega a 1240px como máximo.

## Elevation & Depth

Sombras cálidas tintadas de junta (rgba(60,20,8,…)), nunca grises. Las mesas del plano llevan su sombra desplazada como un círculo aparte, y la tarjeta del formulario usa 0 30px 50px -30px en escritorio.

## Shapes

Mesas circulares y sillas rectangulares en el SVG. Campos de 12px, botones y tarjetas de 14px, la tarjeta-mesa de 22px, y chips y cartel en píldora.

## Components

### Buttons
Primario: cereza a todo el ancho, 54px de alto y 14px de radio, con icono de WhatsApp. El texto cambia cuando se elige "Solo a comer". Sobre negro se invierte a fondo mesa.

### Chips
El tipo de evento va en píldoras mesa-2 y el elegido en negro. "Solo a comer" cambia el mensaje a una reserva de mesa.

### Inputs / Fields
Campos blancos con borde gris de 1.5px; al enfocar, borde negro con un halo manzana. El stepper de personas tiene un input numérico editable de 1 a 80.

### Navegación del menú
Categorías en píldoras blancas (fijas en móvil, columna fija en escritorio). Dentro de la tarjeta del menú, los subgrupos van en píldoras con la elegida en ladrillo, y se muestra un subgrupo a la vez.

### Navigation
Barra negra sticky con el logo circular, tres anclas y el botón redondo manzana de WhatsApp.

### El plano (signature)
SVG con viewBox dinámico (unidad de 78) y columnas = ceil(√(mesas × 2.2)). El mínimo es 4.2U × 3U en escritorio y 4U × 1.6U en móvil, para que 12 personas llenen la escena. Las piezas nuevas entran con la animación `aparecer` (.45s, sin animación con reduced-motion).

## Do's and Don'ts

### Do:
- **Do** mostrar el letrero real; en escritorio se funde en negro por sus cuatro bordes con mask-image.
- **Do** marcar como PENDIENTE la capacidad máxima del local hasta confirmarla.

### Don't:
- **Don't** ofrecer delivery.
- **Don't** pintar el ladrillo con una rejilla de degradados lineales.
- **Don't** usar fotos con caras de clientes ni crops ilegibles como decoración.
