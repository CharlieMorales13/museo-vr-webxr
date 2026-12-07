// Dibujos hechos con Canvas 2D: timbre, sobre, hoja de timbres, greca y piso.
// No se cargan imagenes externas; todo se genera al abrir la pagina.

export const TERRACOTA = '#9e452e';
export const CREMA = '#ede0c2';
export const PAPEL = '#f7f2e6';

export function lienzo(ancho, alto, dibujar) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  dibujar(c.getContext('2d'), ancho, alto);
  return c;
}

function escalon(u) {
  const k = Math.floor(u * 8) % 8;
  return (k < 4 ? k + 1 : 8 - k) / 4;
}

// banda de greca escalonada (inspirada en los grecas de Mitla)
export function greca(ctx, x, y, w, h, colorA = TERRACOTA, colorB = CREMA, paso = 8) {
  ctx.fillStyle = colorB;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = colorA;
  const ancho = w / paso / 8;
  for (let i = 0; i < paso * 8; i++) {
    const alto = escalon((i % 8) / 8 + 0.001) * h * 0.85;
    ctx.fillRect(x + i * ancho, y + h - alto, ancho + 0.5, alto);
  }
}

function dentado(ctx, x, y, w, h, r, fondo) {
  ctx.fillStyle = fondo;
  const n = Math.max(4, Math.round(w / (r * 2.6)));
  const m = Math.max(4, Math.round(h / (r * 2.6)));
  for (let i = 0; i < n; i++) {
    const cx = x + (i + 0.5) * (w / n);
    ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, y + h, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let j = 0; j < m; j++) {
    const cy = y + (j + 0.5) * (h / m);
    ctx.beginPath(); ctx.arc(x, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w, cy, r, 0, Math.PI * 2); ctx.fill();
  }
}

// timbre: piramide escalonada al atardecer, valor facial y "OAXACA"
export function timbre(ctx, w, h, { fondo = null, motivo = 0, colores = null } = {}) {
  if (fondo) { ctx.fillStyle = fondo; ctx.fillRect(0, 0, w, h); } else ctx.clearRect(0, 0, w, h);
  const r = w * 0.03;
  const b = r * 1.1;
  ctx.fillStyle = PAPEL;
  ctx.fillRect(b, b, w - 2 * b, h - 2 * b);
  dentado(ctx, b, b, w - 2 * b, h - 2 * b, r, fondo || 'rgba(0,0,0,1)');
  if (!fondo) { // recorta los semicirculos del dentado
    ctx.globalCompositeOperation = 'destination-out';
    dentado(ctx, b, b, w - 2 * b, h - 2 * b, r, '#000');
    ctx.globalCompositeOperation = 'source-over';
  }
  const m = w * 0.11;
  const ax = m, ay = m, aw = w - 2 * m, ah = h - 2 * m;
  const c = colores || ['#13485e', '#f08a4b'];
  const g = ctx.createLinearGradient(0, ay, 0, ay + ah);
  g.addColorStop(0, c[0]);
  g.addColorStop(1, c[1]);
  ctx.fillStyle = g;
  ctx.fillRect(ax, ay, aw, ah);

  if (motivo === 0) {
    ctx.fillStyle = '#ffd25a';
    ctx.beginPath(); ctx.arc(ax + aw * 0.72, ay + ah * 0.38, aw * 0.12, 0, Math.PI * 2); ctx.fill();
    for (let s = 0; s < 4; s++) {
      const half = aw * (0.36 - s * 0.075);
      const y0 = ay + ah * (0.8 - s * 0.075);
      ctx.fillStyle = TERRACOTA;
      ctx.fillRect(ax + aw * 0.42 - half, y0 - ah * 0.075, half * 2, ah * 0.075);
    }
    greca(ctx, ax, ay + ah * 0.82, aw, ah * 0.18, '#3a1d12', CREMA, 2);
  } else if (motivo === 1) {
    const cx = ax + aw / 2, cy = ay + ah / 2;
    ctx.fillStyle = '#ffd25a';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, aw * 0.42, a, a + Math.PI / 12);
      ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, aw * 0.17, 0, Math.PI * 2); ctx.fill();
  } else if (motivo === 2) {
    const cx = ax + aw / 2;
    ctx.fillStyle = '#e8483a';
    ctx.beginPath(); ctx.ellipse(cx, ay + ah * 0.5, aw * 0.34, ah * 0.22, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = PAPEL;
    ctx.fillRect(cx - aw * 0.07, ay + ah * 0.5, aw * 0.14, ah * 0.32);
    [[0.4, 0.4], [0.6, 0.42], [0.5, 0.33]].forEach(([u, v]) => {
      ctx.beginPath(); ctx.arc(ax + aw * u, ay + ah * v, aw * 0.035, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    const cx = ax + aw / 2, cy = ay + ah / 2;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const a = (i / 100) * Math.PI * 2;
      const rr = aw * (0.2 + 0.13 * Math.cos(5 * a));
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.fill();
    ctx.fillStyle = '#c23a6b';
    ctx.beginPath(); ctx.arc(cx, cy, aw * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = PAPEL;
  ctx.lineWidth = w * 0.012;
  ctx.strokeRect(ax + w * 0.02, ay + w * 0.02, aw - w * 0.04, ah - w * 0.04);
  if (motivo === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${w * 0.13}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OAXACA', w / 2, ay + ah * 0.15);
    ctx.fillStyle = '#ffd25a';
    ctx.font = `bold ${w * 0.16}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('$5', ax + aw * 0.06, ay + ah * 0.32);
    ctx.fillStyle = '#5a3020';
    ctx.font = `bold ${w * 0.045}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('CORREOS · MÉXICO', w / 2, h - m * 0.45);
  }
}

// sobre de correo aereo con timbre, matasellos y destinatario
export function sobre(ctx, w, h) {
  ctx.fillStyle = '#f5ecd8';
  ctx.fillRect(0, 0, w, h);
  const bw = h * 0.045;
  for (let i = -h; i < w + h; i += bw * 2.2) {
    ['#c62828', '#f5ecd8', '#22409e', '#f5ecd8'].forEach((col, k) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      const x0 = i + k * bw * 0.55;
      ctx.moveTo(x0, 0); ctx.lineTo(x0 + bw * 0.55, 0); ctx.lineTo(x0 + bw * 0.55 - h, h); ctx.lineTo(x0 - h, h);
      ctx.fill();
    });
  }
  ctx.fillStyle = '#f5ecd8';
  ctx.fillRect(bw, bw, w - 2 * bw, h - 2 * bw);
  // timbre en la esquina
  const tw = w * 0.14, th = tw * 1.25;
  const t = lienzo(Math.round(tw), Math.round(th), (c, a, b) => timbre(c, a, b, { fondo: '#f5ecd8' }));
  ctx.drawImage(t, w - bw - tw - w * 0.03, bw + h * 0.06);
  // matasellos
  ctx.strokeStyle = 'rgba(40,45,80,0.8)';
  ctx.lineWidth = h * 0.012;
  const mx = w - bw - tw - w * 0.06, my = bw + h * 0.06 + th * 0.55;
  [h * 0.11, h * 0.08].forEach(r => { ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.stroke(); });
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    for (let x = mx - w * 0.3; x < mx - h * 0.11; x += 4) ctx.lineTo(x, my - h * 0.05 + k * h * 0.05 + Math.sin(x * 0.12) * h * 0.012);
    ctx.stroke();
  }
  // etiqueta "por avion" y destinatario
  ctx.fillStyle = '#22409e';
  ctx.fillRect(bw + w * 0.03, bw + h * 0.06, w * 0.2, h * 0.11);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${h * 0.065}px system-ui, sans-serif`;
  ctx.fillText('POR AVIÓN', bw + w * 0.045, bw + h * 0.14);
  ctx.fillStyle = '#1e2766';
  ctx.font = `${h * 0.075}px Georgia, serif`;
  ctx.fillText('Dr. Leo Eloesser', w * 0.36, h * 0.62);
  ctx.fillText('San Francisco, California', w * 0.36, h * 0.74);
}

// hoja completa de timbres, como las que se exhiben enmarcadas
export function hoja(ctx, w, h, { cols = 5, rows = 3, motivo = 0, colores = [['#5e1f2e', '#e8a33d']] } = {}) {
  ctx.fillStyle = '#1e1714';
  ctx.fillRect(0, 0, w, h);
  const cw = w / cols, ch = h / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const par = colores[(i * 7 + j * 3) % colores.length];
      const t = lienzo(Math.round(cw * 0.92), Math.round(ch * 0.92), (c, a, b) => timbre(c, a, b, { fondo: '#1e1714', motivo, colores: par }));
      ctx.drawImage(t, i * cw + cw * 0.04, j * ch + ch * 0.04);
    }
  }
}

export function piso(ctx, w, h) {
  const n = 4;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const v = 196 + ((i * 37 + j * 91) % 5) * 5;
      ctx.fillStyle = `rgb(${v},${v - 3},${v - 8})`;
      ctx.fillRect(i * w / n, j * h / n, w / n, h / n);
    }
  }
  ctx.strokeStyle = 'rgba(90,80,70,0.6)';
  ctx.lineWidth = 3;
  for (let k = 0; k <= n; k++) {
    ctx.beginPath(); ctx.moveTo(k * w / n, 0); ctx.lineTo(k * w / n, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, k * h / n); ctx.lineTo(w, k * h / n); ctx.stroke();
  }
}

// texto con salto de linea automatico; las lineas que empiezan con "#" van en negritas
export function texto(ctx, w, h, { titulo = '', cuerpo = '', fondo = '#1d1a19', colorTitulo = '#f0c46e', color = '#ededed',
  tamTitulo = 48, tamCuerpo = 28, alinear = 'left', borde = '#c9a24f', margen = 34 } = {}) {
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, w, h);
  if (borde) { ctx.fillStyle = borde; ctx.fillRect(0, 0, w, 8); }
  let y = margen + (titulo ? tamTitulo : 0);
  ctx.textBaseline = 'alphabetic';
  if (titulo) {
    ctx.fillStyle = colorTitulo;
    ctx.font = `bold ${tamTitulo}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(titulo, w / 2, y);
    y += tamTitulo * 0.7;
  }
  ctx.textAlign = alinear;
  const x = alinear === 'center' ? w / 2 : margen;
  for (const parrafo of cuerpo.split('\n')) {
    const negrita = parrafo.startsWith('#');
    const limpio = negrita ? parrafo.slice(1).trim() : parrafo;
    const colorLinea = limpio.startsWith('~') ? '#8a8a8a' : (limpio.startsWith('*') ? '#f0c46e' : color);
    const textoLinea = limpio.replace(/^[~*]/, '');
    ctx.font = `${negrita ? 'bold ' : ''}${tamCuerpo}px system-ui, sans-serif`;
    ctx.fillStyle = colorLinea;
    if (textoLinea === '') { y += tamCuerpo * 0.7; continue; }
    let linea = '';
    for (const palabra of textoLinea.split(' ')) {
      const prueba = linea ? linea + ' ' + palabra : palabra;
      if (ctx.measureText(prueba).width > w - margen * 2 && linea) {
        y += tamCuerpo * 1.3;
        ctx.fillText(linea, x, y);
        linea = palabra;
      } else linea = prueba;
    }
    y += tamCuerpo * 1.3;
    ctx.fillText(linea, x, y);
  }
}
