import * as THREE from 'three';

const VELOCIDAD = 2.5; // m/s
const LIMITE = { xMin: -5.6, xMax: 5.6, zMin: -8.6, zMax: 2.6 };

// Recorrido sin lentes: arrastrar para mirar, WASD para caminar, clic para activar
export function crearEscritorio(camara, dom, objetivos, alSeleccionar) {
  const pos = new THREE.Vector3(0, 1.6, 0);
  let yaw = 0;
  let pitch = 0;
  let arrastrando = false;
  let movido = 0;
  let dentro = false;
  let ultX = 0;
  let ultY = 0;
  const teclas = new Set();
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  function leerMouse(e) {
    mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  }

  function apuntar() {
    raycaster.setFromCamera(mouse, camara);
    return raycaster.intersectObjects(objetivos, false)[0] || null;
  }

  dom.addEventListener('pointerdown', (e) => {
    arrastrando = true;
    movido = 0;
    ultX = e.clientX;
    ultY = e.clientY;
    dom.setPointerCapture(e.pointerId);
  });
  dom.addEventListener('pointermove', (e) => {
    dentro = true;
    leerMouse(e);
    if (!arrastrando) return;
    const dx = e.clientX - ultX;
    const dy = e.clientY - ultY;
    ultX = e.clientX;
    ultY = e.clientY;
    yaw -= dx * 0.004;
    pitch = THREE.MathUtils.clamp(pitch - dy * 0.004, -1.4, 1.4);
    movido += Math.abs(dx) + Math.abs(dy);
  });
  dom.addEventListener('pointerup', (e) => {
    arrastrando = false;
    leerMouse(e);
    // Si casi no se movió, cuenta como clic
    if (movido < 5) {
      const hit = apuntar();
      if (hit) alSeleccionar(hit);
    }
  });
  dom.addEventListener('pointerleave', () => (dentro = false));
  addEventListener('keydown', (e) => teclas.add(e.code));
  addEventListener('keyup', (e) => teclas.delete(e.code));
  addEventListener('blur', () => teclas.clear());

  function irA(punto) {
    pos.x = punto.x;
    pos.z = punto.z;
  }

  // Mueve la cámara y regresa el objeto bajo el mouse (para el hover)
  function actualizar(dt) {
    const adelante = (teclas.has('KeyW') ? 1 : 0) - (teclas.has('KeyS') ? 1 : 0);
    const lado = (teclas.has('KeyD') ? 1 : 0) - (teclas.has('KeyA') ? 1 : 0);
    const v = VELOCIDAD * dt;
    pos.x += (-Math.sin(yaw) * adelante + Math.cos(yaw) * lado) * v;
    pos.z += (-Math.cos(yaw) * adelante - Math.sin(yaw) * lado) * v;
    pos.x = THREE.MathUtils.clamp(pos.x, LIMITE.xMin, LIMITE.xMax);
    pos.z = THREE.MathUtils.clamp(pos.z, LIMITE.zMin, LIMITE.zMax);

    camara.position.copy(pos);
    camara.rotation.set(pitch, yaw, 0, 'YXZ');
    camara.updateMatrixWorld();
    return dentro && !arrastrando ? apuntar() : null;
  }

  return { actualizar, irA };
}
