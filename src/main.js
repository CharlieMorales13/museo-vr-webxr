import 'aframe';
import './componentes.js';
import './recorrido.js';
import { construir } from './escena.js';

const escena = document.querySelector('a-scene');
construir(escena);

// En VR se agrega un cursor por mirada (2 segundos) para poder seleccionar tambien con las manos.
escena.addEventListener('enter-vr', () => {
  if (document.getElementById('cursor-mirada')) return;
  const cursor = document.createElement('a-entity');
  cursor.id = 'cursor-mirada';
  cursor.setAttribute('cursor', 'fuse: true; fuseTimeout: 2000');
  cursor.setAttribute('raycaster', 'objects: .clicable; far: 10');
  cursor.setAttribute('position', '0 0 -1');
  cursor.setAttribute('geometry', 'primitive: ring; radiusInner: 0.012; radiusOuter: 0.018');
  cursor.setAttribute('material', 'shader: flat; color: #f0c46e');
  cursor.setAttribute('animation__mirando', 'property: scale; startEvents: fusing; from: 1 1 1; to: 0.4 0.4 0.4; dur: 2000');
  cursor.setAttribute('animation__suelta', 'property: scale; startEvents: mouseleave; to: 1 1 1; dur: 150');
  document.getElementById('camara').appendChild(cursor);
});
escena.addEventListener('exit-vr', () => {
  const c = document.getElementById('cursor-mirada');
  if (c) c.remove();
});
