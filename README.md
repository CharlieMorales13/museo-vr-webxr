# Museo Virtual WebXR

Museo VR para Meta Quest 2 que se abre desde el navegador con un link, sin instalar APK. Versión web del museo hecho en Unity.

**Autor:** Carlos Antonio Gomez Morales
**Materia:** Realidad Virtual y Realidad Aumentada · Universidad Anáhuac Oaxaca · 2026

## Qué incluye

- Sala de 12 x 12 m con letrero en el muro del fondo (texto con CanvasTexture, sin fuentes externas).
- Tres obras sobre pedestales (esfera dorada, cubo rojo, cápsula azul) con cédula. Flotan y giran despacio.
- Rayo desde cada control y manos con hand tracking. El gatillo y el pellizco hacen lo mismo.
- Al apuntar a una obra se ilumina. Al seleccionarla gira 360°, hace un pulso de escala, alterna su color a naranja y suena una campanita sintetizada con Web Audio API.
- Teletransporte con círculos en el piso (patrón `webxr_vr_teleport` de Three.js).
- Modo escritorio: arrastrar para mirar, WASD para caminar, clic en obras o círculos.

## Stack

JavaScript + Vite + Three.js (VRButton, XRControllerModelFactory, XRHandModelFactory). `@vitejs/plugin-basic-ssl` sirve HTTPS en local porque WebXR lo exige.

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
4. En el Quest abre **Meta Quest Browser**, escribe esa URL con `https://`.
5. Aparece un aviso de certificado: toca **Avanzado** y luego **Continuar**.
6. Toca **Enter VR**. Para usar las manos, deja los controles y activa el hand tracking en la configuración del Quest.

## Probar en la compu con Immersive Web Emulator

1. Instala la extensión **Immersive Web Emulator** de Meta en Chrome.
2. Corre `npm run dev` y abre `https://localhost:5173`.
3. Abre DevTools (F12) y entra a la pestaña **WebXR**.
4. Elige el dispositivo **Meta Quest 2** y recarga la página. Aparece **Enter VR**.
5. Mueve los controles virtuales desde el panel y usa el botón del gatillo para seleccionar.

## Desplegar en Cloudflare Pages

1. Sube el proyecto a un repositorio de GitHub.
2. En Cloudflare: **Workers & Pages** > **Create** > **Pages** > **Connect to Git** y elige el repositorio.
3. Configuración de build:
   - Framework preset: `Vite` (o ninguno)
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Guarda y despliega. Cloudflare da una URL `https://<proyecto>.pages.dev` que ya tiene HTTPS, lista para abrir en el Quest.

Cada `git push` a `main` vuelve a desplegar el sitio.

## Rendimiento

- Meta: 72 fps estables en Quest 2.
- Menos de 30 draw calls; geometrías y materiales compartidos.
- Sin sombras en tiempo real; materiales Lambert en la sala.
- `setFoveation(1)` y `setFramebufferScaleFactor` (bajarlo a 0.8 si faltan fps).
- Todo se anima con `renderer.setAnimationLoop`.
