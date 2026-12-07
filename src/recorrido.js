import { sonar, alternarSilencio, iniciarAmbiente } from './audio.js';

// Sistema del recorrido: piezas descubiertas sin duplicados (Set), panel de progreso,
// mensaje de cierre, reinicio y sonido con silencio.
AFRAME.registerSystem('recorrido', {
  init() {
    this.descubiertas = new Set();
    const arrancar = () => iniciarAmbiente();
    window.addEventListener('pointerdown', arrancar);
    this.el.addEventListener('enter-vr', arrancar);
    this.el.addEventListener('loaded', () => setTimeout(() => this.actualizar(), 0));
  },

  piezas() {
    return [...this.el.querySelectorAll('[pieza]')];
  },

  registrar(id) {
    if (this.descubiertas.has(id)) return;    // con Set una pieza nunca cuenta dos veces
    this.descubiertas.add(id);
    this.actualizar();
    if (this.descubiertas.size === this.piezas().length) this.cerrar();
  },

  actualizar() {
    const panel = document.getElementById('panel-progreso');
    if (!panel) return;
    const piezas = this.piezas();
    const lineas = piezas.map(p => {
      const d = p.getAttribute('pieza');
      return this.descubiertas.has(d.id) ? '*•  ' + d.nombre : '~•  Pieza por descubrir';
    });
    const cuerpo = ['#Piezas descubiertas: ' + this.descubiertas.size + ' / ' + piezas.length, '', ...lineas, '',
      'Apunta a cada pieza y selecciónala con el gatillo, con clic o mirándola 2 segundos.'].join('\n');
    panel.setAttribute('lienzo', 'params', JSON.stringify({ titulo: 'Tu recorrido', cuerpo, tamCuerpo: 30 }));
  },

  cerrar() {
    const cierre = document.getElementById('cierre');
    cierre.setAttribute('visible', true);
    cierre.querySelectorAll('[boton]').forEach(b => b.classList.add('clicable'));
    refrescarRayos();
    cierre.object3D.scale.set(0.6, 0.6, 0.6);
    cierre.setAttribute('animation__pop', { property: 'scale', to: '1 1 1', dur: 450, easing: 'easeOutBack' });
    sonar('cierre');
  },

  reiniciar() {
    this.descubiertas.clear();
    this.piezas().forEach(p => p.components.pieza.reiniciar());
    const cierre = document.getElementById('cierre');
    cierre.setAttribute('visible', false);
    cierre.querySelectorAll('[boton]').forEach(b => b.classList.remove('clicable'));
    refrescarRayos();
    this.actualizar();
  },

  accion(nombre, boton) {
    if (nombre === 'reiniciar') {
      sonar('clic');
      this.reiniciar();
    } else if (nombre === 'sonido') {
      const silencio = alternarSilencio();
      if (!silencio) sonar('clic');
      boton.pintarEtiqueta(silencio ? 'Sonido: apagado' : 'Sonido: encendido');
    }
  },
});

// Los rayos guardan la lista de objetos; hay que avisarles cuando cambia quien es clicable.
export function refrescarRayos() {
  document.querySelectorAll('[raycaster]').forEach(e => e.components.raycaster && e.components.raycaster.refreshObjects());
}
