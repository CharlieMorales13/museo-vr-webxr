import * as THREE from 'three';

// Círculos de teletransporte en el piso (patrón de webxr_vr_teleport)
export function crearTeletransporte(escena, renderer, puntos) {
  const geo = new THREE.CircleGeometry(0.4, 32);
  const matNormal = new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.35 });
  const matActivo = new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.9 });

  const circulos = puntos.map((p) => {
    const c = new THREE.Mesh(geo, matNormal);
    c.rotation.x = -Math.PI / 2;
    c.position.set(p.x, 0.01, p.z);
    c.userData.tipo = 'teleport';
    escena.add(c);
    return c;
  });

  // Espacio de referencia original de la sesión
  let base = null;
  renderer.xr.addEventListener('sessionstart', () => {
    base = renderer.xr.getReferenceSpace();
  });

  // Resalta el círculo apuntado cambiando a un material compartido
  function marcar(circulo, activo) {
    circulo.material = activo ? matActivo : matNormal;
  }

  // Mueve el origen del reference space al punto destino
  function irA(punto) {
    if (!base) return;
    const offset = { x: -punto.x, y: 0, z: -punto.z, w: 1 };
    const transform = new XRRigidTransform(offset, { x: 0, y: 0, z: 0, w: 1 });
    renderer.xr.setReferenceSpace(base.getOffsetReferenceSpace(transform));
  }

  return { circulos, marcar, irA };
}
