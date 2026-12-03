// Campanita sintetizada con Web Audio API (sin archivos)
let ctx = null;

// El navegador solo permite audio después de una interacción del usuario
export function desbloquearAudio() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();
}

export function campanita() {
  desbloquearAudio();
  const t = ctx.currentTime;
  const salida = ctx.createGain();
  salida.gain.value = 0.25;
  salida.connect(ctx.destination);

  // Parciales inarmónicos típicos de una campana: [relación, volumen]
  const parciales = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]];
  for (const [r, v] of parciales) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 880 * r;
    const g = ctx.createGain();
    const fin = t + 1.4 / Math.sqrt(r); // los agudos se apagan antes
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, fin);
    osc.connect(g).connect(salida);
    osc.start(t);
    osc.stop(fin + 0.05);
  }
}
