# Museo de Filatelia WebXR (A-Frame)

Versión web del micromuseo de filatelia, hecha con **A-Frame** y **WebXR**. Se abre desde el navegador del Meta Quest 2 con un link, sin instalar APK ni activar modo desarrollador. Mismo tema y misma lógica que la [versión en Unity](https://github.com/CharlieMorales13/museo-vr-quest): tres piezas con ficha, progreso sin duplicados, cierre, reinicio y sonido ambiente con silencio.

Proyecto para la materia **Realidad Virtual y Realidad Aumentada**, Ingeniería en Tecnologías de la Información y Negocios Digitales, Universidad Anáhuac Oaxaca (2026).

**Autor:** Carlos Antonio Gomez Morales

**Demo en vivo (HTTPS):** https://charliemorales13.github.io/museo-vr-webxr/

![Inicio](docs/inicio.png)

| Recorrido completo | Panel de recorrido | Bienvenida |
|---|---|---|
| ![Cierre](docs/cierre.png) | ![Panel](docs/panel-recorrido.png) | ![Bienvenida](docs/bienvenida.png) |

> Capturas del modo escritorio en Chrome. En el visor se ve la misma escena en estéreo.

## Cómo funciona el recorrido

1. **Tema:** filatelia, inspirado en el Museo de la Filatelia de Oaxaca (MUFI).
2. **Tres piezas con información:** timbre monumental, carta por avión y lupa de filatelista. Al seleccionar una, gira, pulsa, cambia de tono, suena una campana y aparece su **ficha**.
3. **Progreso sin duplicados:** el sistema `recorrido` guarda las piezas en un `Set`; si ya estaba, no se vuelve a contar. El panel muestra "Piezas descubiertas: X / 3".
4. **Cierre:** con las tres piezas aparece "¡Recorrido completo!" con sonido.
5. **Reinicio:** "Reiniciar" y "Volver a empezar" limpian el `Set`, ocultan fichas y cierre, y regresan las piezas.
6. **Sonido ambiente y silencio:** el ambiente arranca con la primera interacción (el navegador no deja reproducir antes) y el botón "Sonido" silencia todo.
7. **Modelo .glb:** un buzón postal propio (`public/assets/buzon.glb`) cargado con `gltf-model`.

## Controles

| Acción | Visor con controles | Visor con manos | Computadora |
|---|---|---|---|
| Seleccionar | Rayo del control + gatillo | Mirar la pieza o el botón 2 segundos | Clic |
| Mirar | Girar la cabeza | Girar la cabeza | Arrastrar con el mouse |

No hace falta caminar: las piezas y los paneles quedan al alcance desde el inicio.

## Ficha técnica

| | |
|---|---|
| Framework | A-Frame 1.8 (incluye three.js) |
| Herramientas | Vite 8, `@vitejs/plugin-basic-ssl` para HTTPS local |
| Interacción | `laser-controls` (controles), cursor por mirada con `fuse` en VR (manos), `cursor` con mouse en escritorio |
| Lógica | Sistema `recorrido` (Set, cierre, reinicio, sonido) y componentes `pieza`, `boton`, `lienzo`, `mirar-jugador` |
| Texturas | Timbres, sobres, hojas de timbres, grecas, piso y textos dibujados con Canvas 2D |
| Modelo 3D | `buzon.glb` propio |
| Audio | WAV generados por código: ambiente, campana, cierre y clic |
| Publicación | Sitio estático (`dist/`), servido por HTTPS |

## Estructura

```
index.html            escena A-Frame, jugador, controles y assets
src/
  main.js             arranque y cursor por mirada en VR
  escena.js           sala, piezas, fichas, paneles y cierre
  componentes.js      pieza, boton, lienzo y mirar-jugador
  recorrido.js        Set de piezas, progreso, cierre, reinicio y sonido
  dibujos.js          dibujos en canvas (timbre, sobre, hoja, greca, texto)
  audio.js            ambiente y efectos con silencio
public/assets/        buzon.glb y sonidos
docs/                 capturas
```

## Correr en local

Requiere Node 20.19+ o 22.12+.

```bash
npm install
npm run dev
```

Abre `https://localhost:5173` y acepta el aviso del certificado (es autofirmado).

## Probar en el Meta Quest 2

- **Publicado:** abre la URL de la demo en Meta Quest Browser y toca el botón de VR (abajo a la derecha).
- **En local:** corre `npm run dev -- --host`, abre en el Quest la URL "Network" con `https://` (misma red Wi-Fi) y acepta el certificado.

Para probar en la computadora sin visor puedes usar la extensión **Immersive Web Emulator** de Meta en Chrome.

## Publicar por HTTPS

Es un sitio estático, sirve cualquiera de estas opciones:

- **GitHub Pages (la que uso):** el workflow `.github/workflows/deploy.yml` compila con Vite y publica en cada push a `main`. En Settings > Pages, la fuente debe ser "GitHub Actions".
- **Cloudflare Pages:** conecta el repo, build `npm run build`, salida `dist`.
- **Vercel:** importa el repo; detecta Vite solo.

## Bitácora

| Fecha | Qué pasó |
|---|---|
| 3 dic 2026 | Primera versión web con Three.js + Vite, documentada solo para servidor local. |
| 6 dic 2026 | Con la retroalimentación la rehíce en **A-Frame**: fichas, progreso con `Set`, cierre, reinicio, ambiente con silencio, modelo `.glb` y cursor por mirada para usar las manos. Probé la lógica en Chrome con Playwright: la misma pieza seleccionada dos veces cuenta una sola vez, con 3/3 aparece el cierre y el reinicio deja todo en cero. |

## Créditos

- Concepto y tema: Carlos Antonio Gomez Morales, inspirado en el Museo de la Filatelia de Oaxaca (homenaje escolar, sin imágenes ni logotipos del museo).
- Texturas, modelo `.glb` y sonidos generados por código para este proyecto.
- A-Frame (MIT), three.js (MIT), Vite (MIT).

## Uso de IA

Usé **Claude (Anthropic)** como asistente: me ayudó a portar la lógica de la versión de Unity a A-Frame, escribir los componentes y los dibujos en canvas, generar el modelo `.glb` y los sonidos por código, probar el sitio con Playwright y redactar este README. Yo definí el tema y el alcance, revisé el código y probé el resultado.

## Reflexión

Rehacer la web en A-Frame me mostró la diferencia entre programar la escena a mano con Three.js y describirla con entidades y componentes: la lógica del recorrido quedó más clara y más parecida a la de Unity. También aprendí que en WebXR las manos no siempre se comportan igual que en una app nativa, por eso agregué la selección por mirada como alternativa. Y que una entrega web no está completa hasta que tiene una URL pública por HTTPS que cualquiera puede abrir en el visor.
