# Museo Virtual WebXR

Museo VR para **Meta Quest 2** que se abre desde el navegador con un link, sin instalar APK ni activar modo desarrollador. Es la versión web de mi [museo VR en Unity](https://github.com/CharlieMorales13/museo-vr-quest), hecha con **Three.js** y **WebXR** (la API del navegador para realidad virtual y aumentada).

Proyecto para la materia **Realidad Virtual y Realidad Aumentada** de la Ingeniería en Tecnologías de la Información y Negocios Digitales, Universidad Anáhuac Oaxaca (2026).

**Autor:** Carlos Antonio Gomez Morales

**Demo en vivo:** _agrega aquí la URL de Cloudflare Pages_

![Entrada del museo](docs/entrada.png)

![Obras activadas](docs/obras-activadas.png)

> Capturas del modo escritorio. En el visor se ve la misma escena en 3D estereoscópico.

## Qué incluye

- Sala de 12 x 12 m con letrero de título en el muro del fondo (texto dibujado con CanvasTexture, sin fuentes externas).
- Tres obras sobre pedestales (esfera dorada, cubo rojo y cápsula azul) con cédula. En reposo flotan y giran despacio.
- Rayo desde cada control y manos con hand tracking. El gatillo y el pellizco hacen lo mismo.
- Al apuntar a una obra se ilumina. Al seleccionarla gira 360°, hace un pulso de escala, alterna su color a naranja y suena una campanita sintetizada con Web Audio API (sin archivos de audio).
- Teletransporte a círculos en el piso usando XRRigidTransform (mueve el espacio de referencia del jugador, patrón `webxr_vr_teleport` de Three.js).
- Modo escritorio para probar sin lentes: arrastrar para mirar, WASD para caminar y clic en obras o círculos.

## Unity vs WebXR

Hice el mismo museo con las dos rutas que vimos en clase:

| | [Versión Unity](https://github.com/CharlieMorales13/museo-vr-quest) | Esta versión WebXR |
|---|---|---|
| Cómo se abre | APK instalado en el visor | Link en Meta Quest Browser |
| Requiere modo desarrollador | Sí | No |
| Actualizar | Recompilar e instalar otra vez | `git push` y recargar la página |
| Gráficos | Shaders HLSL propios e iluminación horneada | Materiales simples, más ligero |
| Locomoción | Microgestos de mano y joystick | Círculos de teletransporte con rayo |
| Peso | ~80 MB | ~160 kB comprimido |

## Stack

- JavaScript + Vite
- Three.js con sus addons de WebXR: VRButton, XRControllerModelFactory y XRHandModelFactory
- `@vitejs/plugin-basic-ssl` para servir HTTPS en local, porque WebXR solo funciona en contextos seguros
- Cloudflare Pages para el despliegue

## Estructura

```
src/
  main.js            renderer, loop y conexión de módulos
  escena.js          sala, letrero, pedestales y luces
  obras.js           obras, cédulas, hover y animaciones
  teletransporte.js  círculos y XRRigidTransform
  controles.js       controles, rayos y manos
  audio.js           campanita con Web Audio API
  escritorio.js      mouse y teclado sin lentes
```

## Correr en local

Requiere Node 20.19+ o 22.12+.

```bash
npm install
npm run dev
```

Abre `https://localhost:5173` y acepta el aviso del certificado (es autofirmado).

## Probar en el Meta Quest 2

1. Conecta la compu y el Quest a la misma red Wi-Fi.
2. Corre el servidor expuesto en la red:
   ```bash
   npm run dev -- --host
   ```
3. Copia la URL de "Network" que muestra Vite, por ejemplo `https://192.168.1.50:5173`.
4. En el Quest abre **Meta Quest Browser** y escribe esa URL con `https://`.
5. En el aviso de certificado toca **Avanzado** y luego **Continuar**.
6. Toca **Enter VR**. Para usar las manos, deja los controles y activa el hand tracking en la configuración del Quest.

Si ya está desplegado, basta con abrir la URL de Cloudflare en el navegador del Quest.

## Probar en la compu con Immersive Web Emulator

1. Instala la extensión **Immersive Web Emulator** de Meta en Chrome.
2. Corre `npm run dev` y abre `https://localhost:5173`.
3. Abre DevTools (F12) y entra a la pestaña **WebXR**.
4. Elige el dispositivo **Meta Quest 2** y recarga la página. Aparece **Enter VR**.
5. Mueve los controles virtuales desde el panel y usa el gatillo para seleccionar.

## Controles

| Acción | Manos | Controles | Escritorio |
|---|---|---|---|
| Mirar | Mover la cabeza | Mover la cabeza | Arrastrar con el mouse |
| Moverse | Apuntar a un círculo y pellizcar | Apuntar a un círculo y gatillo | WASD o clic en un círculo |
| Activar obra | Apuntar y pellizcar | Apuntar y gatillo | Clic en la obra |

## Desplegar en Cloudflare Pages

1. Sube el proyecto a GitHub.
2. En Cloudflare: **Workers & Pages** > **Create** > **Pages** > **Connect to Git** y elige el repositorio.
3. Configuración de build:
   - Framework preset: `Vite` (o ninguno)
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Guarda y despliega. Cloudflare da una URL `https://<proyecto>.pages.dev` con HTTPS, lista para abrir en el Quest.

Cada `git push` a `main` vuelve a desplegar el sitio.

## Rendimiento

- Meta: 72 fps estables en Quest 2.
- Menos de 30 draw calls (llamadas de dibujo a la GPU), con geometrías y materiales compartidos.
- Sin sombras en tiempo real y materiales Lambert en la sala (iluminación difusa barata).
- `setFoveation(1)` para bajar resolución en la orilla de la vista y `setFramebufferScaleFactor` (bajarlo a 0.8 si faltan fps).
- Todo se anima con `renderer.setAnimationLoop`, que en VR sincroniza con la frecuencia del visor.
