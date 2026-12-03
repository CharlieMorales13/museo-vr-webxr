import * as THREE from 'three';
import { PEDESTALES, ALTO_PEDESTAL, texturaCanvas } from './escena.js';

const NARANJA = new THREE.Color(0xff7524);
const DURACION = 0.8; // segundos de la animación de selección
const ALTURA = ALTO_PEDESTAL + 0.4;

const DATOS = [
  { nombre: 'Esfera Dorada', color: 0xd4af37, metal: 0.6, geo: new THREE.SphereGeometry(0.22, 32, 16) },
  { nombre: 'Cubo Rojo', color: 0xc62828, metal: 0.1, geo: new THREE.BoxGeometry(0.34, 0.34, 0.34) },
  { nombre: 'Cápsula Azul', color: 0x1e5bd8, metal: 0.1, geo: new THREE.CapsuleGeometry(0.13, 0.25, 8, 16) },
];

// Easing suave de entrada y salida
const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function crearObras(escena) {
  const geoCedula = new THREE.PlaneGeometry(0.46, 0.2);

  const mallas = DATOS.map((d, i) => {
    const base = PEDESTALES[i];
    const material = new THREE.MeshStandardMaterial({ color: d.color, metalness: d.metal, roughness: 0.35 });
    const malla = new THREE.Mesh(d.geo, material);
    malla.position.set(base.x, ALTURA, base.z);
    malla.userData = { tipo: 'obra', colorBase: new THREE.Color(d.color), naranja: false, anim: -1, giroInicio: 0, fase: i * 2 };
    escena.add(malla);

    // Cédula en la cara frontal del pedestal
    const tex = texturaCanvas(512, 224, (ctx, w, h) => {
      ctx.fillStyle = '#20232a';
      ctx.fillRect(0, 0, w, h);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 64px Georgia, serif';
      ctx.fillText(d.nombre, w / 2, h / 2 - 22);
      ctx.fillStyle = '#b8bfcc';
      ctx.font = '30px system-ui, sans-serif';
      ctx.fillText(`Obra ${i + 1} · 2026`, w / 2, h / 2 + 50);
    });
    const cedula = new THREE.Mesh(geoCedula, new THREE.MeshBasicMaterial({ map: tex }));
    cedula.position.set(base.x, ALTO_PEDESTAL - 0.22, base.z + 0.301);
    escena.add(cedula);

    return malla;
  });

  // Inicia la animación y alterna el color
  function activar(malla) {
    const u = malla.userData;
    u.anim = 0;
    u.giroInicio = malla.rotation.y;
    u.naranja = !u.naranja;
    malla.material.color.copy(u.naranja ? NARANJA : u.colorBase);
  }

  // Brillo con emissive cuando el rayo apunta a la obra
  function marcar(malla, activo) {
    if (activo) malla.material.emissive.copy(malla.material.color).multiplyScalar(0.45);
    else malla.material.emissive.setHex(0x000000);
  }

  function actualizar(t, dt) {
    for (const m of mallas) {
      const u = m.userData;
      m.position.y = ALTURA + Math.sin(t * 1.2 + u.fase) * 0.04; // flotar
      if (u.anim < 0) {
        m.rotation.y += dt * 0.4; // giro lento en reposo
        continue;
      }
      // Giro de 360° y pulso de escala
      u.anim = Math.min(u.anim + dt / DURACION, 1);
      const e = suavizar(u.anim);
      m.rotation.y = u.giroInicio + e * Math.PI * 2;
      m.scale.setScalar(1 + 0.35 * Math.sin(Math.PI * e));
      if (u.anim >= 1) u.anim = -1;
    }
  }

  return { mallas, activar, marcar, actualizar };
}
