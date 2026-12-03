import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { crearEscena, PEDESTALES, SALA } from './escena.js';
import { crearObras } from './obras.js';
import { crearTeletransporte } from './teletransporte.js';
import { crearControles, LARGO_RAYO } from './controles.js';
import { campanita, desbloquearAudio } from './audio.js';
import { crearEscritorio } from './escritorio.js';

// Renderer con ajustes de rendimiento para Quest 2
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true;
renderer.xr.setFramebufferScaleFactor(1.0); // bajar a 0.8 si faltan fps
renderer.xr.setFoveation(1);
document.body.appendChild(renderer.domElement);

const FOV = 70;
const camara = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 0.05, 50);
const escena = crearEscena();
const obras = crearObras(escena);

// Círculos frente a cada pedestal y uno en la entrada
const puntos = [...PEDESTALES.map((p) => new THREE.Vector3(p.x, 0, p.z + 1.2)), new THREE.Vector3(0, 0, SALA.zMax - 1.2)];
const tele = crearTeletransporte(escena, renderer, puntos);
const objetivos = [...obras.mallas, ...tele.circulos];

// Acción al seleccionar con gatillo, pellizco o clic
function seleccionar(hit) {
  if (!hit) return;
  const obj = hit.object;
  if (obj.userData.tipo === 'obra') {
    obras.activar(obj);
    campanita();
  } else if (renderer.xr.isPresenting) {
    tele.irA(obj.position);
  } else {
    escritorio.irA(obj.position);
  }
}

const raycaster = new THREE.Raycaster();
function lanzarRayo(control) {
  raycaster.setFromXRController(control);
  return raycaster.intersectObjects(objetivos, false)[0] || null;
}

const controles = crearControles(renderer, escena, (control) => seleccionar(lanzarRayo(control)));
const escritorio = crearEscritorio(camara, renderer.domElement, objetivos, seleccionar);

// Botón "Enter VR" solo si el navegador soporta immersive-vr
navigator.xr?.isSessionSupported('immersive-vr').then((ok) => {
  if (ok) document.body.appendChild(VRButton.createButton(renderer, { optionalFeatures: ['local-floor', 'hand-tracking'] }));
});
document.addEventListener('pointerdown', desbloquearAudio, { once: true });

function redimensionar() {
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', redimensionar);
// Al salir de VR se restaura el FOV de escritorio
renderer.xr.addEventListener('sessionend', () => {
  camara.fov = FOV;
  redimensionar();
});

// Hover: objetos apuntados en este frame
const apuntados = new Set();
function aplicarHover() {
  for (const o of objetivos) {
    const activo = apuntados.has(o);
    if (o.userData.tipo === 'obra') obras.marcar(o, activo);
    else tele.marcar(o, activo);
  }
}

const reloj = new THREE.Timer();
renderer.setAnimationLoop((tiempo) => {
  reloj.update(tiempo);
  const dt = Math.min(reloj.getDelta(), 0.05);
  obras.actualizar(reloj.getElapsed(), dt);

  apuntados.clear();
  if (renderer.xr.isPresenting) {
    for (const c of controles) {
      if (!c.userData.rayo.visible) continue;
      const hit = lanzarRayo(c);
      c.userData.rayo.scale.z = hit ? hit.distance : LARGO_RAYO;
      if (hit) apuntados.add(hit.object);
    }
  } else {
    const hit = escritorio.actualizar(dt);
    if (hit) apuntados.add(hit.object);
  }
  aplicarHover();

  renderer.render(escena, camara);
});
