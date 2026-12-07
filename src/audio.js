// Audio: ambiente en bucle y efectos. El navegador solo deja reproducir despues
// de que la persona interactua, por eso el ambiente arranca con el primer clic o al entrar a VR.
const base = './assets/';
const efectos = {
  campana: new Audio(base + 'campana.wav'),
  cierre: new Audio(base + 'cierre.wav'),
  clic: new Audio(base + 'clic.wav'),
};
const ambiente = new Audio(base + 'ambiente.wav');
ambiente.loop = true;
ambiente.volume = 0.35;

let silencio = false;
let iniciado = false;

export function iniciarAmbiente() {
  if (iniciado || silencio) return;
  iniciado = true;
  ambiente.play().catch(() => { iniciado = false; });
}

export function sonar(nombre) {
  if (silencio) return;
  const a = efectos[nombre].cloneNode();
  a.volume = nombre === 'clic' ? 0.5 : 0.8;
  a.play().catch(() => {});
}

export function alternarSilencio() {
  silencio = !silencio;
  if (silencio) ambiente.pause();
  else { iniciado = false; iniciarAmbiente(); }
  return silencio;
}

export function estaEnSilencio() { return silencio; }
