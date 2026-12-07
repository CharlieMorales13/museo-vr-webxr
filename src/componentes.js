import * as D from './dibujos.js';
import { sonar } from './audio.js';

const THREE = AFRAME.THREE;

// Aplica como textura un dibujo hecho en canvas (timbre, sobre, hoja, piso, greca o texto).
AFRAME.registerComponent('lienzo', {
  schema: {
    tipo: { type: 'string', default: 'texto' },
    ancho: { type: 'int', default: 512 },
    alto: { type: 'int', default: 512 },
    repetir: { type: 'vec2', default: { x: 1, y: 1 } },
    recorte: { type: 'boolean', default: false },
    params: { type: 'string', default: '{}' },
  },
  update() {
    const d = this.data;
    const p = JSON.parse(d.params);
    const fn = { timbre: D.timbre, sobre: D.sobre, hoja: D.hoja, piso: D.piso, texto: D.texto,
      greca: (ctx, w, h) => D.greca(ctx, 0, 0, w, h, D.TERRACOTA, D.CREMA, 2) }[d.tipo];
    const canvas = D.lienzo(d.ancho, d.alto, (ctx, w, h) => fn(ctx, w, h, p));
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    if (d.repetir.x !== 1 || d.repetir.y !== 1) {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(d.repetir.x, d.repetir.y);
    }
    const aplicar = () => {
      this.el.object3D.traverse(o => {
        if (!o.material) return;
        o.material.map = tex;
        if (d.recorte) { o.material.transparent = true; o.material.alphaTest = 0.5; }
        o.material.needsUpdate = true;
      });
    };
    if (this.el.getObject3D('mesh')) aplicar();
    else this.el.addEventListener('object3dset', aplicar, { once: true });
  },
});

// Gira el elemento para que su frente quede mirando al punto de inicio del jugador.
AFRAME.registerComponent('mirar-jugador', {
  init() {
    const p = this.el.object3D.position;
    this.el.object3D.rotation.y = Math.atan2(-p.x, -p.z);
  },
});

// Pieza del museo: flota y gira en reposo, se ilumina con el rayo y al seleccionarla
// gira, pulsa, cambia de tono, suena, muestra su ficha y se registra en el recorrido.
AFRAME.registerComponent('pieza', {
  schema: {
    id: { type: 'string' },
    nombre: { type: 'string' },
    colorActivo: { type: 'color', default: '#ff9b3d' },
  },
  init() {
    this.y0 = this.el.object3D.position.y;
    this.fase = Math.random() * 6.28;
    this.anim = -1;
    this.encendido = false;
    this.resalte = 0;
    this.objetivo = 0;
    this.materiales = null;
    this.el.classList.add('clicable');
    this.el.addEventListener('click', () => this.activar());
    this.el.addEventListener('mouseenter', () => { this.objetivo = 1; });
    this.el.addEventListener('mouseleave', () => { this.objetivo = 0; });
  },
  mats() {
    if (this.materiales) return this.materiales;
    this.materiales = [];
    this.el.object3D.traverse(o => {
      if (o.isMesh && o.material && o.material.color) {
        this.materiales.push({ m: o.material, color: o.material.color.clone() });
      }
    });
    return this.materiales;
  },
  activar() {
    if (this.anim >= 0) return;                 // evita dobles activaciones (laser + mirada)
    this.encendido = !this.encendido;
    const activo = new THREE.Color(this.data.colorActivo);
    this.mats().forEach(({ m, color }) => m.color.copy(this.encendido ? color.clone().lerp(activo, 0.45) : color));
    this.anim = 0;
    sonar('campana');
    const ficha = document.getElementById('ficha-' + this.data.id);
    if (ficha) ficha.setAttribute('visible', true);
    this.el.sceneEl.systems.recorrido.registrar(this.data.id);
  },
  reiniciar() {
    this.encendido = false;
    this.anim = -1;
    this.el.object3D.scale.set(1, 1, 1);
    this.mats().forEach(({ m, color }) => m.color.copy(color));
    const ficha = document.getElementById('ficha-' + this.data.id);
    if (ficha) ficha.setAttribute('visible', false);
  },
  tick(t, dt) {
    const o = this.el.object3D;
    const s = dt / 1000;
    o.rotation.y += s * 0.35;
    o.position.y = this.y0 + Math.sin(t / 1000 * 1.6 + this.fase) * 0.03;
    this.resalte += (this.objetivo - this.resalte) * Math.min(1, s * 8);
    this.mats().forEach(({ m }) => { if (m.emissive) m.emissive.setRGB(0.25 * this.resalte, 0.2 * this.resalte, 0.1 * this.resalte); });
    if (this.anim >= 0) {
      this.anim += s / 0.9;
      const p = Math.min(1, this.anim);
      const suave = 1 - Math.pow(1 - p, 3);
      o.rotation.y += (suave - (this.prev || 0)) * Math.PI * 2;
      this.prev = suave;
      const k = 1 + 0.2 * Math.sin(p * Math.PI);
      o.scale.set(k, k, k);
      if (p >= 1) { this.anim = -1; this.prev = 0; o.scale.set(1, 1, 1); }
    }
  },
});

// Boton 3D: se acciona con clic, laser o mirada; se ilumina al apuntarle.
AFRAME.registerComponent('boton', {
  schema: {
    accion: { type: 'string' },
    etiqueta: { type: 'string' },
    ancho: { type: 'number', default: 0.4 },
  },
  init() {
    const d = this.data;
    this.ultimo = 0;
    this.el.classList.add('clicable');
    this.el.setAttribute('geometry', { primitive: 'box', width: d.ancho, height: 0.1, depth: 0.035 });
    this.el.setAttribute('material', { color: '#8c3320', roughness: 0.5 });
    this.texto = document.createElement('a-plane');
    this.texto.setAttribute('width', d.ancho - 0.02);
    this.texto.setAttribute('height', 0.08);
    this.texto.setAttribute('position', '0 0 0.0185');
    this.texto.setAttribute('material', { shader: 'flat', transparent: true });
    this.el.appendChild(this.texto);
    this.pintarEtiqueta(d.etiqueta);
    this.el.addEventListener('mouseenter', () => this.el.setAttribute('material', 'color', '#c75a32'));
    this.el.addEventListener('mouseleave', () => this.el.setAttribute('material', 'color', '#8c3320'));
    this.el.addEventListener('click', () => {
      const ahora = performance.now();
      if (ahora - this.ultimo < 400) return;
      this.ultimo = ahora;
      this.el.object3D.scale.z = 0.5;
      setTimeout(() => { this.el.object3D.scale.z = 1; }, 120);
      this.el.sceneEl.systems.recorrido.accion(d.accion, this);
    });
  },
  pintarEtiqueta(t) {
    const px = Math.round((this.data.ancho - 0.02) * 1000);
    this.texto.setAttribute('lienzo', {
      tipo: 'texto', ancho: px, alto: 80,
      params: JSON.stringify({ cuerpo: '#' + t, fondo: '#8c3320', color: '#ffffff', tamCuerpo: 40, alinear: 'center', borde: '', margen: 6 }),
    });
  },
});
