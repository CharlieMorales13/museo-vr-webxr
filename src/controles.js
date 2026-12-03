import * as THREE from 'three';
import { XRControllerModelFactory } from 'three/addons/webxr/XRControllerModelFactory.js';
import { XRHandModelFactory } from 'three/addons/webxr/XRHandModelFactory.js';

export const LARGO_RAYO = 6;

// Crea los 2 controles con rayo, su modelo 3D y las manos con hand tracking
export function crearControles(renderer, escena, alSeleccionar) {
  const fabricaControl = new XRControllerModelFactory();
  const fabricaMano = new XRHandModelFactory();

  // Rayo compartido por ambos controles
  const geoRayo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
  const matRayo = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });

  const controles = [];
  for (let i = 0; i < 2; i++) {
    // Espacio del rayo (target ray)
    const control = renderer.xr.getController(i);
    const rayo = new THREE.Line(geoRayo, matRayo);
    rayo.scale.z = LARGO_RAYO;
    rayo.visible = false;
    control.add(rayo);
    control.userData.rayo = rayo;
    control.addEventListener('connected', (e) => {
      rayo.visible = e.data.targetRayMode === 'tracked-pointer';
    });
    control.addEventListener('disconnected', () => {
      rayo.visible = false;
    });
    // El gatillo y el pellizco de la mano disparan el mismo evento 'select'
    control.addEventListener('select', () => alSeleccionar(control));
    escena.add(control);

    // Modelo del control (se omite solo cuando es una mano)
    const grip = renderer.xr.getControllerGrip(i);
    grip.add(fabricaControl.createControllerModel(grip));
    escena.add(grip);

    // Modelo de la mano
    const mano = renderer.xr.getHand(i);
    mano.add(fabricaMano.createHandModel(mano, 'mesh'));
    escena.add(mano);

    controles.push(control);
  }
  return controles;
}
