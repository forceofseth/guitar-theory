// SVG builders: fretboard, chord chart, note strip. All return SVG markup strings.
import { STRINGS } from './theory.js';
import { t } from './i18n.js';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/**
 * Horizontal fretboard. High E on top, low E at the bottom (like most scale charts).
 * opts: { from=0, to=12, dots=[{string, fret, label, tone}], hit=false, caption }
 * tone: 'root' | 'accent' | 'normal' | 'ghost' | 'good' | 'bad'
 */
export function fretboard(opts = {}) {
  const from = opts.from ?? 0;
  const to = opts.to ?? 12;
  const dots = opts.dots ?? [];
  const fw = opts.fretWidth ?? (to - from > 8 ? 30 : 44);
  const sp = 26;
  const left = 22;
  const openW = from === 0 ? 30 : 0;
  const top = 16;
  const start = from === 0 ? 1 : from;
  const nutX = left + openW;
  const nFrets = to - start + 1;
  const width = nutX + nFrets * fw + 8;
  const boardH = sp * 5;
  const height = top + boardH + 40;
  const yOf = s => top + (5 - s) * sp;
  const xOf = f => (f === 0 ? left + openW / 2 : nutX + (f - start) * fw + fw / 2);

  let g = '';
  // inlays
  for (let f = start; f <= to; f++) {
    const x = xOf(f);
    if ([3, 5, 7, 9, 15, 17].includes(f)) g += `<circle class="inlay" cx="${x}" cy="${top + boardH / 2}" r="5"/>`;
    if (f === 12) g += `<circle class="inlay" cx="${x}" cy="${top + sp * 1.5}" r="5"/><circle class="inlay" cx="${x}" cy="${top + sp * 3.5}" r="5"/>`;
  }
  // frets
  for (let i = 0; i <= nFrets; i++) {
    const x = nutX + i * fw;
    const nut = i === 0 && from === 0;
    g += `<line class="${nut ? 'nut' : 'fret'}" x1="${x}" y1="${top}" x2="${x}" y2="${top + boardH}"/>`;
  }
  // strings
  for (let s = 0; s < 6; s++) {
    const y = yOf(s);
    g += `<line class="string" style="stroke-width:${0.8 + (5 - s) * 0.25}" x1="${from === 0 ? left + 4 : nutX}" y1="${y}" x2="${nutX + nFrets * fw}" y2="${y}"/>`;
    g += `<text class="slabel" x="${left - 8}" y="${y}" text-anchor="middle" dominant-baseline="central">${s === 5 ? 'e' : STRINGS[s].name}</text>`;
  }
  // fret numbers
  for (let f = from; f <= to; f++) {
    if (f === 0 || [1, 3, 5, 7, 9, 12, 15].includes(f) || from > 0) {
      g += `<text class="fnum" x="${xOf(f)}" y="${top + boardH + 30}" text-anchor="middle">${f}</text>`;
    }
  }
  // hit targets
  if (opts.hit) {
    for (let s = 0; s < 6; s++) {
      for (let f = from; f <= to; f++) {
        const x = f === 0 ? left : nutX + (f - start) * fw;
        const w = f === 0 ? openW : fw;
        g += `<rect class="hit" data-string="${s}" data-fret="${f}" x="${x}" y="${yOf(s) - sp / 2}" width="${w}" height="${sp}"/>`;
      }
    }
  }
  // dots
  for (const d of dots) {
    if (d.fret < from || d.fret > to) continue;
    const x = xOf(d.fret);
    const y = yOf(d.string);
    const tone = d.tone || 'normal';
    const r = d.r ?? 11;
    g += `<g class="dot ${tone}" pointer-events="none"><circle cx="${x}" cy="${y}" r="${r}"/>`;
    if (d.label !== undefined && d.label !== '') {
      const fs = String(d.label).length > 2 ? 9 : 11;
      g += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" style="font-size:${fs}px">${esc(d.label)}</text>`;
    }
    g += '</g>';
  }
  return `<svg class="fretboard" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.aria || t('Fretboard diagram', 'Griffbrett-Diagramm'))}">${g}</svg>`;
}

/**
 * Vertical chord chart.
 * frets: low E..high E, -1 = muted, 0 = open
 * fingers: same order, 0 = none
 * opts: { name, base=1, barre:{fret, from, to, finger}, highlight:[stringIdx], notes:[...] }
 */
export function chordChart(c) {
  const sp = 20;
  const fh = 26;
  const left = 34;
  const top = 46;
  const rows = 4;
  const base = c.base || 1;
  const width = left + sp * 5 + 34;
  const height = top + fh * rows + (c.notes ? 34 : 14);
  const xOf = s => left + s * sp;
  const hl = c.highlight || [];
  let g = `<text class="ctitle" x="${left + sp * 2.5}" y="16" text-anchor="middle">${esc(c.name)}</text>`;
  for (let s = 0; s < 6; s++) g += `<line class="string" x1="${xOf(s)}" y1="${top}" x2="${xOf(s)}" y2="${top + fh * rows}"/>`;
  for (let r = 0; r <= rows; r++) {
    const nut = r === 0 && base === 1;
    g += `<line class="${nut ? 'nut' : 'fret'}" x1="${xOf(0) - (nut ? 1 : 0)}" y1="${top + r * fh}" x2="${xOf(5) + (nut ? 1 : 0)}" y2="${top + r * fh}"/>`;
  }
  if (base > 1) g += `<text class="fnum" x="${xOf(0) - 10}" y="${top + fh / 2}" text-anchor="end" dominant-baseline="central">${t(`${base}fr`, `${base}. Bd.`)}</text>`;
  c.frets.forEach((f, s) => {
    const x = xOf(s);
    const isHl = hl.includes(s);
    if (f === -1) g += `<text class="mute" x="${x}" y="${top - 12}" text-anchor="middle" dominant-baseline="central">×</text>`;
    else if (f === 0) g += `<circle class="open${isHl ? ' hl' : ''}" cx="${x}" cy="${top - 12}" r="${isHl ? 6 : 5}"/>`;
  });
  if (c.barre) {
    const b = c.barre;
    const y = top + (b.fret - base + 0.5) * fh;
    g += `<g class="dot normal"><rect x="${xOf(b.from) - 9}" y="${y - 9}" width="${xOf(b.to) - xOf(b.from) + 18}" height="18" rx="9"/><text x="${(xOf(b.from) + xOf(b.to)) / 2}" y="${y}" text-anchor="middle" dominant-baseline="central">${b.finger || 1}</text></g>`;
  }
  c.frets.forEach((f, s) => {
    if (f <= 0) return;
    if (c.barre && f === c.barre.fret && s >= c.barre.from && s <= c.barre.to) return;
    const y = top + (f - base + 0.5) * fh;
    const fin = c.fingers ? c.fingers[s] : '';
    const tone = hl.includes(s) ? 'accent' : 'normal';
    g += `<g class="dot ${tone}"><circle cx="${xOf(s)}" cy="${y}" r="9"/>${fin ? `<text x="${xOf(s)}" y="${y}" text-anchor="middle" dominant-baseline="central">${fin}</text>` : ''}</g>`;
  });
  if (c.notes) {
    c.notes.forEach((n, s) => {
      if (!n) return;
      g += `<text class="${hl.includes(s) ? 'nlabel hl' : 'nlabel'}" x="${xOf(s)}" y="${top + fh * rows + 20}" text-anchor="middle">${esc(n)}</text>`;
    });
  }
  return `<svg class="chordchart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${t(`${esc(c.name)} chord chart`, `Akkorddiagramm ${esc(c.name)}`)}">${g}</svg>`;
}

/**
 * Row of boxes (one per half step). cells: [{top, bottom, on, tone}], gaps: [{between:[i,j], text, tone}]
 */
export function strip(cells, gaps = []) {
  const w = 26;
  const gap = 2;
  const left = 4;
  const width = left * 2 + cells.length * (w + gap);
  const hasBottom = cells.some(c => c.bottom);
  const height = 44 + (hasBottom ? 20 : 0) + (gaps.length ? 26 : 0);
  let g = '';
  cells.forEach((c, i) => {
    const x = left + i * (w + gap);
    g += `<g class="cell ${c.on ? 'on' : ''} ${c.tone || ''}"><rect x="${x}" y="4" width="${w}" height="36" rx="5"/><text x="${x + w / 2}" y="22" text-anchor="middle" dominant-baseline="central" style="font-size:${String(c.top).length > 2 ? 9 : 12}px">${esc(c.top)}</text></g>`;
    if (c.bottom) g += `<text class="sub" x="${x + w / 2}" y="56" text-anchor="middle" style="font-size:${String(c.bottom).length > 3 ? 9 : 11}px">${esc(c.bottom)}</text>`;
  });
  const gy = hasBottom ? 80 : 60;
  gaps.forEach(gp => {
    const [a, b] = gp.between;
    const xa = left + a * (w + gap) + w / 2;
    const xb = left + b * (w + gap) + w / 2;
    g += `<text class="gap ${gp.tone || ''}" x="${(xa + xb) / 2}" y="${gy}" text-anchor="middle">${esc(gp.text)}</text>`;
  });
  return `<svg class="strip" viewBox="0 0 ${width} ${height}" role="img" aria-label="${t('Note strip', 'Tonleiste')}">${g}</svg>`;
}
