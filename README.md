# Landing "Sentirse Única" — Tratamiento de piso pélvico (Santa Cruz)

Landing page de una sola columna, mobile-first, sin dependencias. Tres archivos:

- `index.html` — estructura y copy de las 12 secciones.
- `styles.css` — sistema de diseño y estilos (mobile-first, un breakpoint en 768px).
- `script.js` — CTA sticky, formulario multi-paso y eventos de Meta Pixel.

Subí los tres archivos juntos a cualquier hosting estático. No requiere build ni servidor.

## Placeholders a reemplazar (buscá los `[CORCHETES]`)

### Global
- `PIXEL_ID` (en `index.html`, dentro del snippet de Meta Pixel y el `<noscript>`) → tu ID real de Meta Pixel.

### Datos de marca / doctora
- `[NOMBRE]` — nombre de la licenciada (aparece en varias secciones).
- `[NOMBRE DEL MÉTODO]` — nombre del método propio.
- `[X] años de experiencia`, `+[X] pacientes tratadas` — barra de credibilidad (sec. 2).
- `[LOGO — Sentirse Única]` — reemplazar por el logo real. La tipografía script se usa **solo** en el logo.
- `[Nº DE REGISTRO PROFESIONAL]` — footer legal.

### Imágenes y video (reemplazar `src=""`)
- Hero: foto real de la doctora en consultorio, mirando a cámara. **No** ilustraciones anatómicas, **no** stock, **no** iconografía de spa.
- Sec. 7: video vertical 60–90s (embed) + foto secundaria.
- Sec. 8: video/foto por testimonio.
- Sec. 11 (paso 7): imagen del **QR de pago de 100 Bs**.
> Comprimí las imágenes (WebP recomendado) para mantener la carga por debajo de 3s.

### Textos a completar
- Sec. 5: `[EXPLICACIÓN DEL MECANISMO…]`.
- Sec. 6: descripción de la evaluación y de la primera sesión; `[X] minutos` de duración total.
- Sec. 7: `[HISTORIA DE ORIGEN — 200 PALABRAS…]`.
- Sec. 8: los tres `[TESTIMONIO…]` y sus etiquetas `[NOMBRE], [EDAD]`. **No inventar** — usar testimonios reales.
- Sec. 9: `[X] años` (paciente de mayor edad) y las `[RESPUESTA]` faltantes.
- Sec. 10: rango de costo de cirugía `[X] y [X] Bs`.
- Sec. 11: paso 6, las 3 opciones concretas de `[FECHA / HORA]`.
- Sec. 12: las 8 `[RESPUESTA]` de FAQ.
- Footer: datos legales.

## Reglas que NO hay que romper
- **El WhatsApp de la doctora no debe aparecer en ningún lado.** El único canal de contacto es el formulario.
- Botones CTA y cualquier texto en blanco van sobre el naranja profundo `#C25E1E` (contraste AA). Nunca texto blanco sobre `#E08A3C`.
- Nada de garantía de devolución de dinero, contadores falsos, popups de salida ni chats automáticos.

## Valores de escasez editables (bloque CONFIG en `script.js`)

Al inicio de `script.js` hay un objeto `CONFIG` que la doctora actualiza a mano según su agenda **real**:

- `cuposRestantes` — entero de 0 a 30. Con `null` la barra muestra `[X]`. Nunca se muestran menos de 2 cupos; con `0` el mensaje cambia a "Agenda de [mes] completa — reservá tu lugar para [mes siguiente]" y el formulario sigue activo.
- `mujeresAgendadas` — entero real de mujeres que agendaron este mes. Con `null` muestra `[X]`.

El **nombre del mes**, el **mes siguiente** y la **fecha de fin de promoción** (último día del mes en curso) se calculan solos desde la fecha real: no hay que tocarlos. El contador regresivo está atado a esa fecha y **no** se reinicia al recargar.

> Escasez real: no infles estos números. Es un servicio de salud; una urgencia falsa destruye la confianza.

## Comportamiento del formulario (actual)
Solo front-end: las respuestas se guardan en memoria (objeto `respuestas` en `script.js`), no se envían a ningún servidor. El botón de confirmar pago dispara el evento `Purchase` y muestra la pantalla de gracias. Para capturar los leads de verdad, conectá el envío dentro de `script.js` (en el punto donde hoy se dispara el evento `Lead`, paso 5).

## Eventos de Meta Pixel
- `PageView` — al cargar.
- `ViewContent` — al llegar a la sección 10 (Oferta).
- `Lead` — al completar el paso 5 (nombre + WhatsApp).
- `Purchase` (value: 100, currency: BOB) — al confirmar el pago (paso 7).
