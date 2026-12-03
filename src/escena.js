import * as THREE from 'three';

// Sala de 12 x 12 m: x de -6 a 6, z de -9 a 3. El jugador inicia en el origen mirando a -Z
export const SALA = { ancho: 12, alto: 4, zMin: -9, zMax: 3 };

// Pedestales a 3.5 m del punto de inicio
export const PEDESTALES = [-2.5, 0, 2.5].map((x) => new THREE.Vector3(x, 0, -3.5));
export const ALTO_PEDESTAL = 1;

// Crea una CanvasTexture dibujada con la función recibida (sin fuentes externas)
export function texturaCanvas(ancho, alto, dibujar) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  dibujar(canvas.getContext('2d'), ancho, alto);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 4;
  return textura;
}

export function crearEscena() {
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0x111114);
  const zCentro = (SALA.zMin + SALA.zMax) / 2;

  // Piso y techo comparten geometría
  const plano = new THREE.PlaneGeometry(SALA.ancho, SALA.zMax - SALA.zMin);
  const piso = new THREE.Mesh(plano, new THREE.MeshLambertMaterial({ color: 0x6b5545 }));
  piso.rotation.x = -Math.PI / 2;
  piso.position.z = zCentro;
  const techo = new THREE.Mesh(plano, new THREE.MeshLambertMaterial({ color: 0xf2f2f2 }));
  techo.rotation.x = Math.PI / 2;
  techo.position.set(0, SALA.alto, zCentro);
  escena.add(piso, techo);

  // Cuatro paredes con una sola geometría y un solo material
  const geoPared = new THREE.PlaneGeometry(SALA.ancho, SALA.alto);
  const matPared = new THREE.MeshLambertMaterial({ color: 0xe8e2d6 });
  const paredes = [
    [0, SALA.zMin, 0], // fondo
    [0, SALA.zMax, Math.PI], // entrada
    [-SALA.ancho / 2, zCentro, Math.PI / 2], // izquierda
    [SALA.ancho / 2, zCentro, -Math.PI / 2], // derecha
  ];
  for (const [x, z, ry] of paredes) {
    const pared = new THREE.Mesh(geoPared, matPared);
    pared.position.set(x, SALA.alto / 2, z);
    pared.rotation.y = ry;
    escena.add(pared);
  }

  // Letrero del muro del fondo
  const texTitulo = texturaCanvas(2048, 768, (ctx, w, h) => {
    ctx.fillStyle = '#1f2a44';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e0c068';
    ctx.lineWidth = 12;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e0c068';
    ctx.font = 'bold 190px Georgia, serif';
    ctx.fillText('MUSEO VIRTUAL', w / 2, 250);
    ctx.fillStyle = '#ffffff';
    ctx.font = '96px Georgia, serif';
    ctx.fillText('Carlos Antonio Gomez Morales', w / 2, 450);
    ctx.fillStyle = '#c9d2e3';
    ctx.font = '52px system-ui, sans-serif';
    ctx.fillText('Realidad Virtual y Realidad Aumentada · Universidad Anáhuac Oaxaca · 2026', w / 2, 600);
  });
  const titulo = new THREE.Mesh(new THREE.PlaneGeometry(7, 2.625), new THREE.MeshBasicMaterial({ map: texTitulo }));
  titulo.position.set(0, 2.3, SALA.zMin + 0.02);
  escena.add(titulo);

  // Pedestales: geometría y material compartidos
  const geoPedestal = new THREE.BoxGeometry(0.6, ALTO_PEDESTAL, 0.6);
  const matPedestal = new THREE.MeshLambertMaterial({ color: 0xfafafa });
  for (const p of PEDESTALES) {
    const pedestal = new THREE.Mesh(geoPedestal, matPedestal);
    pedestal.position.set(p.x, ALTO_PEDESTAL / 2, p.z);
    escena.add(pedestal);
  }

  // Iluminación: ambiental + direccional + 3 spots suaves, sin sombras
  escena.add(new THREE.AmbientLight(0xffffff, 0.9));
  const sol = new THREE.DirectionalLight(0xffffff, 1.2);
  sol.position.set(3, 6, 2);
  escena.add(sol);
  for (const p of PEDESTALES) {
    const spot = new THREE.SpotLight(0xfff1d6, 18, 0, Math.PI / 9, 0.6, 2);
    spot.position.set(p.x, SALA.alto - 0.1, p.z + 0.6);
    spot.target.position.set(p.x, ALTO_PEDESTAL + 0.4, p.z);
    escena.add(spot, spot.target);
  }

  return escena;
}
