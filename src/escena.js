import { refrescarRayos } from './recorrido.js';

// Construye la sala, las piezas, las fichas y los paneles.
// El jugador inicia en el origen mirando hacia -z; todo queda al alcance sin caminar.

function el(tag, attrs = {}, padre) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    e.setAttribute(k, typeof v === 'object' ? JSON.stringify(v) : v);
  }
  if (padre) padre.appendChild(e);
  return e;
}

function textoPlano(padre, attrs, ancho, alto, params, escala = 600) {
  const p = el('a-plane', { width: ancho, height: alto, material: 'shader: flat; side: double', ...attrs }, padre);
  p.setAttribute('lienzo', { tipo: 'texto', ancho: Math.round(ancho * escala), alto: Math.round(alto * escala), params: JSON.stringify(params) });
  return p;
}

const PIEZAS = [
  { id: 'timbre', nombre: 'Timbre monumental', x: -1.35, anillo: '#ffb347',
    ficha: 'Un timbre a escala gigante. El dentado (la perforación de la orilla) servía para separarlos a mano de la hoja, y el valor facial indica cuánto costaba el envío.' },
  { id: 'carta', nombre: 'Carta por avión', x: 0, anillo: '#6fb6ff',
    ficha: 'Las franjas rojas y azules marcaban el correo aéreo. Homenaje a «Querido Doctorcito», las cartas de Frida Kahlo a su médico Leo Eloesser que resguarda el MUFI.' },
  { id: 'lupa', nombre: 'Lupa de filatelista', x: 1.35, anillo: '#5ff2cf',
    ficha: 'La herramienta básica del coleccionista: con ella se revisan el dentado, el papel, la impresión y los matasellos para saber si un timbre es auténtico.' },
];

export function construir(escena) {
  const sala = el('a-entity', { id: 'sala' }, escena);
  const Z = -0.6; // centro de la sala

  // luces
  el('a-entity', { light: 'type: ambient; color: #fff1e0; intensity: 0.55' }, sala);
  el('a-entity', { light: 'type: hemisphere; color: #fff6ea; groundColor: #5a3b30; intensity: 0.6' }, sala);
  el('a-entity', { light: 'type: directional; color: #fff4e6; intensity: 0.5', position: '1 4 2' }, sala);

  // piso, techo y muros
  el('a-plane', { width: 12, height: 12, rotation: '-90 0 0', position: `0 0 ${Z}`, material: 'roughness: 0.55; metalness: 0',
    lienzo: 'tipo: piso; ancho: 512; alto: 512; repetir: 3 3' }, sala);
  el('a-plane', { width: 12, height: 12, rotation: '90 0 0', position: `0 3.05 ${Z}`, material: 'color: #e2e2e4; roughness: 1' }, sala);
  el('a-box', { width: 12, height: 3.1, depth: 0.2, position: `0 1.55 ${Z - 6}`, material: 'color: #8e3424; roughness: 0.9' }, sala);
  el('a-box', { width: 12, height: 3.1, depth: 0.2, position: `0 1.55 ${Z + 6}`, material: 'color: #ece5d8; roughness: 0.9' }, sala);
  el('a-box', { width: 0.2, height: 3.1, depth: 12, position: `6 1.55 ${Z}`, material: 'color: #ece5d8; roughness: 0.9' }, sala);
  el('a-box', { width: 0.2, height: 3.1, depth: 12, position: `-6 1.55 ${Z}`, material: 'color: #ece5d8; roughness: 0.9' }, sala);
  [[0, Z + 5.89, 0], [5.89, Z, -90], [-5.89, Z, 90]].forEach(([x, z, ry]) => {
    el('a-plane', { width: 11.8, height: 0.16, position: `${x} 2.72 ${z}`, rotation: `0 ${ry === 0 ? 180 : ry} 0`, material: 'shader: flat',
      lienzo: 'tipo: greca; ancho: 512; alto: 128; repetir: 19 1' }, sala);
  });
  [-3.5, 0, 3.5].forEach(dz => el('a-box', { width: 2.4, height: 0.03, depth: 0.9, position: `0 2.99 ${Z + dz}`, material: 'shader: flat; color: #fffaf0' }, sala));

  // muro de titulo
  textoPlano(sala, { position: `0 2.2 ${Z - 5.89}`, material: 'side: double; roughness: 0.9' }, 6, 1.3, {
    titulo: 'MUSEO DE FILATELIA', fondo: '#8e3424', borde: '', tamTitulo: 110, tamCuerpo: 34, alinear: 'center', color: '#fbeee0', margen: 30,
    cuerpo: 'Recorrido virtual inspirado en el Museo de la Filatelia de Oaxaca\n#Carlos Antonio Gomez Morales\nRealidad Virtual y Realidad Aumentada · Universidad Anáhuac Oaxaca · 2026',
  }, 420);

  // hojas de timbres en los muros laterales
  const hojas = [
    { x: 5.885, z: Z - 2.2, ry: -90, motivo: 0, titulo: 'Grecas de Mitla', colores: [['#5e1f2e', '#e8a33d'], ['#13485e', '#f08a4b']] },
    { x: 5.885, z: Z + 2.2, ry: -90, motivo: 1, titulo: 'Sol de los Valles', colores: [['#1b2f6e', '#8c1f4d'], ['#6e1b3a', '#2a2f7a']] },
    { x: -5.885, z: Z - 2.2, ry: 90, motivo: 2, titulo: 'Hongos · filatelia temática', colores: [['#2f5a32', '#5a3b22'], ['#3c4f2a', '#6b4a2a']] },
    { x: -5.885, z: Z + 2.2, ry: 90, motivo: 3, titulo: 'Flora oaxaqueña', colores: [['#145f63', '#8c1a59'], ['#0f4d5a', '#a8325f']] },
  ];
  hojas.forEach(h => {
    const g = el('a-entity', { position: `${h.x} 1.65 ${h.z}`, rotation: `0 ${h.ry} 0` }, sala);
    el('a-box', { width: 1.84, height: 1.29, depth: 0.05, position: '0 0 -0.01', material: 'color: #3a2418; roughness: 0.6' }, g);
    const p = el('a-plane', { width: 1.7, height: 1.15, position: '0 0 0.017', material: 'shader: flat' }, g);
    p.setAttribute('lienzo', { tipo: 'hoja', ancho: 1020, alto: 690, params: JSON.stringify({ cols: 5, rows: 3, motivo: h.motivo, colores: h.colores }) });
    textoPlano(g, { position: '0 -0.83 0.02' }, 0.9, 0.2, { cuerpo: '#' + h.titulo + '\nHoja de timbres dibujada por código', fondo: '#c9a24f', color: '#2b1a10', borde: '', tamCuerpo: 34, alinear: 'center', margen: 14 }, 500);
  });

  // buzon postal: modelo .glb propio
  const buzon = el('a-entity', { position: `3.3 0 ${Z - 2.6}`, 'mirar-jugador': '' }, sala);
  el('a-entity', { 'gltf-model': '#modelo-buzon' }, buzon);
  textoPlano(buzon, { position: '0 1.5 0' }, 1.0, 0.22, { cuerpo: '#Buzón postal\nModelo .glb propio', fondo: '#1d1a19', color: '#f0c46e', borde: '', tamCuerpo: 36, alinear: 'center', margen: 10 }, 500);

  // correo en vuelo
  const vuelo = el('a-entity', { position: `0 2.6 ${Z - 3.4}`, animation: 'property: rotation; to: 0 360 0; loop: true; dur: 36000; easing: linear' }, sala);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    el('a-plane', { width: 0.3, height: 0.185, material: 'side: double; roughness: 0.8', position: `${Math.cos(a) * 0.85} ${Math.sin(a * 2) * 0.12} ${Math.sin(a) * 0.85}`,
      rotation: `${Math.sin(a * 3) * 15} ${-a * 57.3} 12`, lienzo: 'tipo: sobre; ancho: 420; alto: 260' }, vuelo);
  }

  // piezas en pedestales
  PIEZAS.forEach((p, i) => {
    const z = -1.5;
    el('a-cylinder', { radius: 0.36, height: 0.06, position: `${p.x} 0.03 ${z}`, material: 'color: #1f1f23' }, sala);
    el('a-cylinder', { radius: 0.275, height: 0.94, position: `${p.x} 0.5 ${z}`, material: 'color: #f1efea; roughness: 0.35' }, sala);
    el('a-cylinder', { radius: 0.33, height: 0.03, position: `${p.x} 0.985 ${z}`, material: 'color: #d9a94f; metalness: 0.3; roughness: 0.4' }, sala);
    el('a-torus', { radius: 0.27, 'radius-tubular': 0.008, rotation: '90 0 0', position: `${p.x} 1.01 ${z}`, material: `shader: flat; color: ${p.anillo}` }, sala);
    const etq = el('a-entity', { position: `${p.x} 0.72 ${z + 0.285}`, 'mirar-jugador': '' }, sala);
    textoPlano(etq, {}, 0.36, 0.1, { cuerpo: '#Pieza ' + (i + 1), fondo: '#f1efea', color: '#3b302a', borde: '', tamCuerpo: 44, alinear: 'center', margen: 4 }, 500);

    const pieza = el('a-entity', { position: `${p.x} 1.33 ${z}`, pieza: `id: ${p.id}; nombre: ${p.nombre}` }, sala);
    if (p.id === 'timbre' || p.id === 'carta') {
      // dos caras espalda con espalda para que el dibujo se lea bien de los dos lados al girar
      const [w, h, tipo, px, py, rec] = p.id === 'timbre' ? [0.3, 0.375, 'timbre', 480, 600, true] : [0.42, 0.26, 'sobre', 840, 520, false];
      [0, 180].forEach(ry => el('a-plane', { width: w, height: h, rotation: `0 ${ry} 0`, position: `0 0 ${ry ? -0.002 : 0.002}`,
        material: 'roughness: 0.6', lienzo: `tipo: ${tipo}; ancho: ${px}; alto: ${py}; recorte: ${rec}` }, pieza));
    } else if (p.id === 'lupa') {
      el('a-torus', { radius: 0.105, 'radius-tubular': 0.013, 'segments-tubular': 48, material: 'color: #f2b84b; metalness: 0.3; roughness: 0.3; emissive: #3a2400' }, pieza);
      el('a-circle', { radius: 0.1, material: 'color: #cfe6f2; metalness: 0.1; roughness: 0.05; opacity: 0.45; transparent: true; side: double; emissive: #2a4a5a' }, pieza);
      el('a-cylinder', { radius: 0.021, height: 0.024, position: '0 -0.125 0', material: 'color: #f2b84b; metalness: 0.3; roughness: 0.3' }, pieza);
      el('a-cylinder', { radius: 0.017, height: 0.16, position: '0 -0.215 0', material: 'color: #4d2a16; roughness: 0.6' }, pieza);
    }
    // caja invisible para que el rayo atine facil
    el('a-box', { width: 0.45, height: 0.45, depth: 0.12, material: 'opacity: 0; transparent: true; depthWrite: false' }, pieza);

    textoPlano(sala, { id: 'ficha-' + p.id, position: `${p.x} 1.98 ${z}`, visible: false, 'mirar-jugador': '' }, 0.66, 0.44,
      { titulo: p.nombre, cuerpo: p.ficha, tamTitulo: 44, tamCuerpo: 25 }, 900);
  });

  // panel de recorrido con botones
  const control = el('a-entity', { position: '-2.2 0 -0.6', 'mirar-jugador': '' }, sala);
  el('a-box', { width: 0.06, height: 0.97, depth: 0.06, position: '0 0.49 -0.03', material: 'color: #c99a45; metalness: 0.7' }, control);
  textoPlano(control, { id: 'panel-progreso', position: '0 1.45 0' }, 1.0, 0.95, { titulo: 'Tu recorrido', cuerpo: '', tamCuerpo: 30 }, 600);
  el('a-entity', { position: '-0.25 1.08 0.03', boton: 'accion: reiniciar; etiqueta: Reiniciar; ancho: 0.38' }, control);
  el('a-entity', { position: '0.22 1.08 0.03', boton: 'accion: sonido; etiqueta: Sonido: encendido; ancho: 0.44' }, control);

  // panel de bienvenida
  const info = el('a-entity', { position: '2.2 0 -0.6', 'mirar-jugador': '' }, sala);
  el('a-box', { width: 0.06, height: 0.97, depth: 0.06, position: '0 0.49 -0.03', material: 'color: #c99a45; metalness: 0.7' }, info);
  textoPlano(info, { position: '0 1.45 0' }, 1.0, 0.95, {
    titulo: 'Bienvenido', tamCuerpo: 26,
    cuerpo: '#¿Qué es la filatelia?\nEl coleccionismo y estudio de timbres postales, sobres y documentos de correo.\n\n#Cómo se recorre\nDesde aquí alcanzas las tres piezas. Apunta a una y selecciónala para ver su ficha.\n\n#Sobre el MUFI\nEl Museo de la Filatelia de Oaxaca abrió en 1998 con la colección que donó Alfredo Harp Helú.\n\n~Homenaje virtual hecho como proyecto escolar, no es un recorrido oficial del museo.',
  }, 600);

  // cierre (oculto hasta descubrir las tres piezas)
  const cierre = el('a-entity', { id: 'cierre', position: '0 0 -0.85', visible: false, 'mirar-jugador': '' }, sala);
  textoPlano(cierre, { position: '0 1.5 0' }, 1.2, 0.62, {
    titulo: '¡Recorrido completo!', tamTitulo: 64, tamCuerpo: 32, alinear: 'center',
    cuerpo: 'Descubriste las 3 piezas del Museo de Filatelia.\nGracias por tu visita.',
  }, 600);
  const volver = el('a-entity', { position: '0 1.29 0.03', boton: 'accion: reiniciar; etiqueta: Volver a empezar; ancho: 0.5' }, cierre);
  volver.addEventListener('loaded', () => { volver.classList.remove('clicable'); refrescarRayos(); });
}
