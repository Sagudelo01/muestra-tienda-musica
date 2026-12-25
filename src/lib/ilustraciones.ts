// Ilustraciones originales tipo «plano de luthier». Se generan como SVG en el build:
// no pesan como fotos, se ven nítidas en cualquier pantalla y no dependen de licencias externas.
// Lienzo común: viewBox 0 0 400 500 (proporción 4:5), eje central en x = 200.

export type TipoIlustracion =
  | 'clasica'
  | 'acustica'
  | 'electrica'
  | 'bajo'
  | 'tiple'
  | 'ukelele'
  | 'violin'
  | 'piano'
  | 'teclado'
  | 'bateria'
  | 'cajon'
  | 'saxo';

type Pt = [number, number];
const CX = 200;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Curva cerrada suave (Catmull-Rom convertida a Bézier cúbica) que pasa por todos los puntos. */
function closedSpline(pts: Pt[]): string {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = p(i - 1);
    const [x1, y1] = p(i);
    const [x2, y2] = p(i + 1);
    const [x3, y3] = p(i + 2);
    d += `C${r1(x1 + (x2 - x0) / 6)} ${r1(y1 + (y2 - y0) / 6)} ${r1(x2 - (x3 - x1) / 6)} ${r1(y2 - (y3 - y1) / 6)} ${r1(x2)} ${r1(y2)}`;
  }
  return d + 'Z';
}

/** Recibe el lado derecho (de arriba al centro inferior) y devuelve el contorno simétrico completo. */
function mirror(right: Pt[]): Pt[] {
  const left = right.slice(1, -1).reverse().map(([x, y]) => [2 * CX - x, y] as Pt);
  return [...right, ...left];
}

/** Posición de cada traste según el temperamento igual. */
function fretYs(nut: number, scale: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => nut + scale * (1 - 2 ** (-(i + 1) / 12)));
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Cota vertical con marcas y etiqueta girada. */
function cotaV(x: number, y1: number, y2: number, label: string): string {
  const my = (y1 + y2) / 2;
  return `<g class="cota">
    <path d="M${x} ${y1}V${y2}M${x - 5} ${y1}H${x + 5}M${x - 5} ${y2}H${x + 5}"/>
    <text x="${x + 12}" y="${my}" transform="rotate(90 ${x + 12} ${my})" text-anchor="middle">${label}</text>
  </g>`;
}

/** Cota horizontal con marcas y etiqueta centrada. */
function cotaH(y: number, x1: number, x2: number, label: string): string {
  const mx = (x1 + x2) / 2;
  return `<g class="cota">
    <path d="M${x1} ${y}H${x2}M${x1} ${y - 5}V${y + 5}M${x2} ${y - 5}V${y + 5}"/>
    <text x="${mx}" y="${y - 9}" text-anchor="middle">${label}</text>
  </g>`;
}

// ───────────────────────── Familia guitarra (cuerpo simétrico) ─────────────────────────

interface Guitarra {
  nut: number;
  scale: number;
  body: Pt[];
  neckNut: number; // semiancho del mástil en la cejuela
  neckEnd: number; // semiancho al final del diapasón
  fretsTo: number;
  hole: { cy: number; r: number };
  bridgeY: number;
  strings: number[]; // desplazamientos x en la cejuela (en el puente se abren un 35 %)
  headstock: string;
  dots?: number[];
  extra?: string;
  rosette?: 'simple' | 'doble';
  medida: string;
}

function guitarra(g: Guitarra): string {
  const frets = fretYs(g.nut, g.scale, g.fretsTo);
  const fbEnd = frets[frets.length - 1];
  const saddle = g.nut + g.scale;
  const fbW = (y: number) => lerp(g.neckNut, g.neckEnd, (y - g.nut) / (fbEnd - g.nut));
  const fretLines = frets
    .slice(0, -1)
    .map((y) => `M${r1(CX - fbW(y))} ${r1(y)}H${r1(CX + fbW(y))}`)
    .join('');
  const dots = (g.dots ?? [])
    .map((n) => {
      const y = (frets[n - 2] + frets[n - 1]) / 2;
      return n === 12
        ? `<circle cx="${CX - 5}" cy="${r1(y)}" r="1.8"/><circle cx="${CX + 5}" cy="${r1(y)}" r="1.8"/>`
        : `<circle cx="${CX}" cy="${r1(y)}" r="1.8"/>`;
    })
    .join('');
  const strings = g.strings
    .map((dx) => `M${r1(CX + dx)} ${g.nut}L${r1(CX + dx * 1.35)} ${g.bridgeY}`)
    .join('');
  const rosette =
    g.rosette === 'doble'
      ? `<circle class="acc" cx="${CX}" cy="${g.hole.cy}" r="${g.hole.r + 5}"/><circle class="acc fino" cx="${CX}" cy="${g.hole.cy}" r="${g.hole.r + 9}"/><circle class="acc" cx="${CX}" cy="${g.hole.cy}" r="${g.hole.r + 12}"/>`
      : `<circle class="acc fino" cx="${CX}" cy="${g.hole.cy}" r="${g.hole.r + 6}"/>`;

  return `
    <path class="cuerpo" d="${closedSpline(mirror(g.body))}"/>
    ${rosette}
    <circle class="boca" cx="${CX}" cy="${g.hole.cy}" r="${g.hole.r}"/>
    ${g.extra ?? ''}
    <path class="diapason" d="M${CX - g.neckNut} ${g.nut}L${CX + g.neckNut} ${g.nut}L${r1(CX + g.neckEnd)} ${r1(fbEnd)}L${r1(CX - g.neckEnd)} ${r1(fbEnd)}Z"/>
    <path class="suave" d="${fretLines}"/>
    <g class="punto">${dots}</g>
    ${g.headstock}
    <path class="acc" d="M${CX - g.neckNut} ${g.nut}H${CX + g.neckNut}"/>
    <path class="cuerdas" d="${strings}"/>
    ${cotaV(340, g.nut, saddle, g.medida)}
  `;
}

function clavijeroRanurado(nut: number, top: number, variante: boolean): string {
  const pegs = [0, 1, 2]
    .map((i) => {
      const y = top + 14 + i * 13;
      return `<path class="suave" d="M184 ${y}H192M208 ${y}H216"/><ellipse cx="177" cy="${y}" rx="6" ry="3.5"/><ellipse cx="223" cy="${y}" rx="6" ry="3.5"/>`;
    })
    .join('');
  const crest = variante
    ? `<path d="M184 ${top}C190 ${top - 10} 210 ${top - 10} 216 ${top}"/>`
    : `<path d="M184 ${top}Q200 ${top - 6} 216 ${top}"/>`;
  return `<g class="pala">
    <path class="relleno" d="M187 ${nut}L184 ${top}H216L213 ${nut}Z"/>
    ${crest}
    <rect class="suave" x="191" y="${top + 8}" width="4" height="${nut - top - 16}" rx="2"/>
    <rect class="suave" x="205" y="${top + 8}" width="4" height="${nut - top - 16}" rx="2"/>
    ${pegs}
  </g>`;
}

function palaSolida(nut: number, top: number, perSide: number, hw = 15): string {
  const step = (nut - top - 16) / Math.max(1, perSide - 1);
  const pegs = Array.from({ length: perSide }, (_, i) => {
    const y = r1(top + 10 + i * step);
    return `<path class="suave" d="M${CX - hw} ${y}H${CX - hw - 6}M${CX + hw} ${y}H${CX + hw + 6}"/><circle cx="${CX - hw - 9}" cy="${y}" r="3"/><circle cx="${CX + hw + 9}" cy="${y}" r="3"/>`;
  }).join('');
  return `<g class="pala">
    <path class="relleno" d="M${CX - hw + 3} ${nut}L${CX - hw} ${top + 8}Q${CX - hw} ${top} ${CX - hw + 8} ${top}H${CX + hw - 8}Q${CX + hw} ${top} ${CX + hw} ${top + 8}L${CX + hw - 3} ${nut}Z"/>
    ${pegs}
  </g>`;
}

function clasica(variante?: string): string {
  const concierto = variante === 'concierto';
  return guitarra({
    nut: 78,
    scale: 327,
    body: [[200, 238], [236, 240], [262, 251], [272, 272], [270, 296], [260, 318], [258, 334], [266, 356], [284, 382], [292, 410], [287, 440], [266, 465], [234, 477], [200, 480]],
    neckNut: 13,
    neckEnd: 17,
    fretsTo: 19,
    hole: { cy: 318, r: 22 },
    bridgeY: 410,
    strings: [-10, -6, -2, 2, 6, 10],
    headstock: clavijeroRanurado(78, 24, concierto),
    rosette: concierto ? 'doble' : 'simple',
    extra: `<rect class="relleno" x="166" y="402" width="68" height="14" rx="3"/><path class="acc" d="M178 406H222"/>`,
    medida: '650 mm',
  });
}

function acustica(): string {
  return guitarra({
    nut: 78,
    scale: 327,
    body: [[200, 257], [240, 259], [266, 268], [276, 290], [272, 313], [266, 334], [272, 356], [288, 386], [297, 420], [291, 452], [270, 472], [236, 481], [200, 483]],
    neckNut: 11,
    neckEnd: 15,
    fretsTo: 20,
    hole: { cy: 326, r: 21 },
    bridgeY: 420,
    strings: [-8.5, -5, -1.7, 1.7, 5, 8.5],
    headstock: palaSolida(78, 22, 3),
    dots: [5, 7, 9, 12, 15],
    extra: `<path class="suave" d="M224 336C238 328 262 332 266 352C270 372 252 390 236 386C226 383 222 370 226 356"/>
      <path class="relleno" d="M164 412Q172 406 184 410H216Q228 406 236 412Q236 424 226 426H174Q164 424 164 412Z"/>
      <g class="punto">${[-12, -7, -2.4, 2.4, 7, 12].map((dx) => `<circle cx="${r1(CX + dx * 1.35 * 0.85)}" cy="420" r="1.6"/>`).join('')}</g>`,
    medida: '645 mm',
  });
}

function tiple(): string {
  const courses = [-13.5, -4.5, 4.5, 13.5];
  return guitarra({
    nut: 98,
    scale: 300,
    body: [[200, 248], [232, 250], [252, 259], [258, 278], [256, 298], [248, 316], [246, 330], [252, 348], [268, 372], [278, 398], [273, 426], [254, 448], [228, 458], [200, 460]],
    neckNut: 18,
    neckEnd: 20,
    fretsTo: 17,
    hole: { cy: 306, r: 17 },
    bridgeY: 404,
    strings: courses.flatMap((c) => [c - 2, c, c + 2]),
    headstock: palaSolida(98, 30, 6, 18),
    dots: [5, 7, 10, 12],
    extra: `<rect class="relleno" x="168" y="398" width="64" height="12" rx="3"/>`,
    medida: '540 mm',
  });
}

function ukelele(): string {
  return guitarra({
    nut: 112,
    scale: 250,
    body: [[200, 233], [234, 235], [256, 246], [262, 268], [256, 290], [248, 302], [250, 316], [264, 338], [276, 366], [272, 396], [254, 418], [228, 429], [200, 431]],
    neckNut: 11,
    neckEnd: 13,
    fretsTo: 15,
    hole: { cy: 284, r: 19 },
    bridgeY: 368,
    strings: [-6.5, -2.2, 2.2, 6.5],
    headstock: palaSolida(112, 58, 2, 15),
    dots: [5, 7, 10, 12],
    extra: `<rect class="relleno" x="176" y="362" width="48" height="12" rx="3"/>`,
    medida: '330 mm',
  });
}

// ───────────────────────── Eléctricas ─────────────────────────

const CUERPO_SOLIDO =
  'M214 282C220 266 236 246 248 246C260 246 262 262 258 280C254 298 262 316 280 332C302 352 312 392 300 428C288 462 250 480 200 480C150 480 112 462 100 428C88 392 98 352 118 334C134 318 140 300 136 282C132 250 136 222 150 220C164 218 178 252 186 282Z';

function pastilla(y: number, w: number, h: number, poles: number, tilt = 0): string {
  const dots = Array.from({ length: poles }, (_, i) => {
    const x = CX - w / 2 + (w / (poles + 1)) * (i + 1);
    return `<circle cx="${r1(x)}" cy="${y}" r="1.3"/>`;
  }).join('');
  return `<g transform="rotate(${tilt} ${CX} ${y})"><rect class="relleno" x="${CX - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2}"/><g class="punto">${dots}</g></g>`;
}

function electrica(): string {
  const nut = 64;
  const scale = 316;
  const frets = fretYs(nut, scale, 22);
  const fbEnd = frets[21];
  const w = (y: number) => lerp(10.5, 14, (y - nut) / (fbEnd - nut));
  const fretLines = frets.slice(0, -1).map((y) => `M${r1(CX - w(y))} ${r1(y)}H${r1(CX + w(y))}`).join('');
  const strings = [-8, -4.8, -1.6, 1.6, 4.8, 8].map((dx) => `M${r1(CX + dx)} ${nut}L${r1(CX + dx * 1.25)} 384`).join('');
  const tuners = [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="180" cy="${22 + i * 7.4}" r="2.6"/>`).join('');
  return `
    <path class="cuerpo" d="${CUERPO_SOLIDO}"/>
    <path class="suave" d="M176 296C160 306 150 334 162 358C176 384 206 372 232 392C252 408 276 396 272 370C268 346 248 330 250 306"/>
    ${pastilla(312, 32, 9, 6)}${pastilla(338, 32, 9, 6)}${pastilla(364, 32, 9, 6, -8)}
    <rect class="relleno" x="178" y="376" width="44" height="18" rx="2"/>
    <path class="acc fino" d="M182 384H218"/>
    <g class="perilla"><circle cx="252" cy="400" r="6"/><circle cx="262" cy="420" r="6"/><circle cx="264" cy="442" r="6"/></g>
    <path class="acc" d="M244 380L254 386"/>
    <path class="diapason" d="M${CX - 10.5} ${nut}L${CX + 10.5} ${nut}L${r1(CX + 14)} ${r1(fbEnd)}L${r1(CX - 14)} ${r1(fbEnd)}Z"/>
    <path class="suave" d="${fretLines}"/>
    <g class="punto">${[3, 5, 7, 9, 15, 17].map((n) => `<circle cx="${CX}" cy="${r1((frets[n - 2] + frets[n - 1]) / 2)}" r="1.8"/>`).join('')}<circle cx="195" cy="${r1((frets[10] + frets[11]) / 2)}" r="1.8"/><circle cx="205" cy="${r1((frets[10] + frets[11]) / 2)}" r="1.8"/></g>
    <g class="pala"><path class="relleno" d="M190 ${nut}L186 34C185 22 194 14 208 16C222 18 226 28 220 38C215 46 212 54 211 ${nut}Z"/>${tuners}</g>
    <path class="acc" d="M${CX - 10.5} ${nut}H${CX + 10.5}"/>
    <path class="cuerdas" d="${strings}"/>
    ${cotaV(340, nut, nut + scale, '648 mm')}
  `;
}

function bajo(variante?: string): string {
  const cinco = variante === 'cinco';
  const nut = 52;
  const scale = 338;
  const frets = fretYs(nut, scale, cinco ? 24 : 20);
  const fbEnd = frets[frets.length - 1];
  const w0 = cinco ? 13 : 10.5;
  const w1 = cinco ? 18 : 15;
  const w = (y: number) => lerp(w0, w1, (y - nut) / (fbEnd - nut));
  const fretLines = frets.slice(0, -1).map((y) => `M${r1(CX - w(y))} ${r1(y)}H${r1(CX + w(y))}`).join('');
  const offs = cinco ? [-10, -5, 0, 5, 10] : [-7.5, -2.5, 2.5, 7.5];
  const strings = offs.map((dx) => `M${r1(CX + dx)} ${nut}L${r1(CX + dx * 1.3)} 392`).join('');
  const n = offs.length;
  const tuners = Array.from({ length: n }, (_, i) => `<circle cx="178" cy="${r1(12 + i * (34 / (n - 1)))}" r="4"/>`).join('');
  const pickups = cinco
    ? `<rect class="relleno" x="176" y="316" width="48" height="16" rx="4"/><rect class="relleno" x="176" y="350" width="48" height="16" rx="4"/><path class="acc fino" d="M182 324H218M182 358H218"/>`
    : `<rect class="relleno" x="178" y="314" width="24" height="10" rx="3"/><rect class="relleno" x="198" y="326" width="24" height="10" rx="3"/>`;
  return `
    <g transform="translate(10 18) scale(0.95)"><path class="cuerpo" d="${CUERPO_SOLIDO}"/></g>
    ${pickups}
    <rect class="relleno" x="176" y="384" width="48" height="16" rx="2"/>
    <g class="perilla"><circle cx="252" cy="408" r="6"/><circle cx="260" cy="430" r="6"/>${cinco ? '<circle cx="262" cy="452" r="6"/>' : ''}</g>
    <path class="diapason" d="M${CX - w0} ${nut}L${CX + w0} ${nut}L${r1(CX + w1)} ${r1(fbEnd)}L${r1(CX - w1)} ${r1(fbEnd)}Z"/>
    <path class="suave" d="${fretLines}"/>
    <g class="pala"><path class="relleno" d="M${CX - w0 + 1} ${nut}L184 20C184 8 196 2 212 4C226 6 230 16 222 26C216 34 214 44 ${CX + w0 - 1} ${nut}Z"/>${tuners}</g>
    <path class="acc" d="M${CX - w0} ${nut}H${CX + w0}"/>
    <path class="cuerdas" d="${strings}"/>
    ${cotaV(340, nut, nut + scale, cinco ? '889 mm' : '864 mm')}
  `;
}

// ───────────────────────── Violín ─────────────────────────

function violin(): string {
  const half =
    'M200 214C226 214 252 220 262 236C270 250 270 274 262 288C259 293 263 297 268 300C252 302 242 312 240 330C238 346 246 358 270 362C266 366 263 369 268 376C282 394 284 430 274 448C262 468 232 474 200 474';
  const fhole = 'M224 330C218 344 236 352 230 366C226 376 234 386 230 392';
  return `
    <g class="cuerpo-g"><path class="cuerpo" d="${half}"/><path class="cuerpo" d="${half}" transform="matrix(-1 0 0 1 400 0)"/></g>
    <g class="acc fino" transform="translate(10 17.2) scale(0.95)"><path d="${half}"/><path d="${half}" transform="matrix(-1 0 0 1 400 0)"/></g>
    <path d="${fhole}"/><path d="${fhole}" transform="matrix(-1 0 0 1 400 0)"/>
    <g class="punto"><circle cx="224" cy="328" r="2.4"/><circle cx="230" cy="394" r="2.4"/><circle cx="176" cy="328" r="2.4"/><circle cx="170" cy="394" r="2.4"/></g>
    <path class="relleno" d="M190 404H210L215 456Q200 466 185 456Z"/>
    <path class="diapason" d="M192 104H208L214 330H186Z"/>
    <path class="relleno" d="M180 380Q200 368 220 380L218 384Q200 374 182 384Z"/>
    <g class="pala">
      <path class="relleno" d="M193 104V72H207V104Z"/>
      <path class="suave" d="M193 80H183M193 94H183M207 87H217M207 100H217"/>
      <circle cx="180" cy="80" r="3.5"/><circle cx="180" cy="94" r="3.5"/><circle cx="220" cy="87" r="3.5"/><circle cx="220" cy="100" r="3.5"/>
      <circle class="relleno" cx="200" cy="54" r="16"/><path class="acc fino" d="M200 54m-9 0a9 9 0 1 1 9 9a5 5 0 1 1 -5 -5"/>
    </g>
    <path class="acc" d="M192 104H208"/>
    <path class="cuerdas" d="M195 104L193 404M198.3 104L197.6 404M201.7 104L202.4 404M205 104L207 404"/>
    ${cotaV(340, 214, 474, '356 mm')}
  `;
}

// ───────────────────────── Teclados ─────────────────────────

function teclas(x: number, y: number, w: number, h: number, whites: number): string {
  const kw = w / whites;
  const lines = Array.from({ length: whites - 1 }, (_, i) => `M${r1(x + kw * (i + 1))} ${y}V${y + h}`).join('');
  const blacks = Array.from({ length: whites - 1 }, (_, i) => i)
    .filter((i) => [0, 1, 3, 4, 5].includes(i % 7))
    .map((i) => `<rect x="${r1(x + kw * (i + 1) - kw * 0.3)}" y="${y}" width="${r1(kw * 0.6)}" height="${r1(h * 0.6)}" rx="1"/>`)
    .join('');
  return `<rect class="teclas" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><path class="suave" d="${lines}"/><g class="negras">${blacks}</g>`;
}

function piano(): string {
  return `
    <path class="suave" d="M126 176L134 148H266L274 176"/>
    <rect class="cuerpo" x="48" y="176" width="304" height="22" rx="4"/>
    ${teclas(58, 198, 284, 40, 24)}
    <rect class="relleno" x="54" y="238" width="292" height="14" rx="2"/>
    <rect class="cuerpo" x="56" y="252" width="16" height="190" rx="2"/>
    <rect class="cuerpo" x="328" y="252" width="16" height="190" rx="2"/>
    <rect class="relleno suave" x="72" y="252" width="256" height="160"/>
    <rect class="relleno" x="168" y="404" width="64" height="12" rx="3"/>
    <g class="acc"><rect x="178" y="416" width="12" height="8" rx="2"/><rect x="194" y="416" width="12" height="8" rx="2"/><rect x="210" y="416" width="12" height="8" rx="2"/></g>
    <path class="suave" d="M36 446H364"/>
    <circle class="acc" cx="200" cy="187" r="2"/>
    ${cotaH(122, 58, 342, '88 TECLAS')}
  `;
}

function teclado(): string {
  const grille = (cx: number) =>
    `<circle class="relleno" cx="${cx}" cy="256" r="17"/><g class="punto">${[-8, 0, 8].flatMap((dx) => [-8, 0, 8].map((dy) => `<circle cx="${cx + dx}" cy="${256 + dy}" r="1.4"/>`)).join('')}</g>`;
  const buttons = (x0: number) =>
    Array.from({ length: 6 }, (_, i) => `<rect x="${x0 + i * 9}" y="252" width="5" height="5" rx="1"/>`).join('');
  return `
    <path class="suave" d="M124 230L132 196H268L276 230"/>
    <rect class="cuerpo" x="30" y="230" width="340" height="88" rx="10"/>
    ${grille(64)}${grille(336)}
    <rect class="relleno" x="168" y="244" width="64" height="22" rx="2"/>
    <path class="acc" d="M176 252H206M176 258H196"/>
    <g class="suave">${buttons(98)}${buttons(252)}</g>
    ${teclas(40, 276, 320, 36, 36)}
    <path class="suave" d="M96 318L304 456M304 318L96 456M84 456H124M276 456H316"/>
    <circle class="acc" cx="200" cy="387" r="3"/>
    ${cotaH(170, 40, 360, '61 TECLAS')}
  `;
}

// ───────────────────────── Percusión ─────────────────────────

function cilindro(cx: number, top: number, rx: number, ry: number, h: number): string {
  return `<path class="cuerpo" d="M${cx - rx} ${top}V${top + h}A${rx} ${ry} 0 0 0 ${cx + rx} ${top + h}V${top}"/><ellipse class="parche" cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}"/>`;
}

function bateria(): string {
  return `
    <g class="suave">
      <path d="M62 292V440M62 440L44 456M62 440L80 456M48 430H76"/>
      <path d="M128 204L112 456M300 228L330 456"/>
      <path d="M100 366V412L80 448M100 412L120 448M100 412V448"/>
      <path d="M140 414L120 446M260 414L280 446M278 392L270 446M334 392L342 446"/>
    </g>
    <g data-parte="crash"><ellipse class="platillo" cx="128" cy="198" rx="46" ry="7" transform="rotate(-8 128 198)"/></g>
    <g data-parte="ride"><ellipse class="platillo" cx="302" cy="222" rx="52" ry="8" transform="rotate(6 302 222)"/></g>
    <g data-parte="hihat"><ellipse class="platillo" cx="62" cy="284" rx="34" ry="5"/><ellipse class="platillo" cx="62" cy="291" rx="34" ry="5"/></g>
    <g data-parte="bombo">
      <circle class="cuerpo" cx="200" cy="362" r="74"/>
      <circle class="suave" cx="200" cy="362" r="65"/>
      <circle class="acc fino" cx="200" cy="362" r="24"/>
      <path class="acc" d="M188 362H212M200 350V374"/>
    </g>
    <g data-parte="tomPiso">${cilindro(306, 330, 36, 11, 62)}</g>
    <g data-parte="caja">${cilindro(100, 340, 32, 9, 26)}</g>
    <path class="suave" d="M200 296V290M184 282L200 290L216 282"/>
    <g data-parte="tomAlto"><g transform="rotate(-10 168 262)">${cilindro(168, 252, 26, 9, 34)}</g></g>
    <g data-parte="tomBajo"><g transform="rotate(10 232 262)">${cilindro(232, 252, 26, 9, 34)}</g></g>
    ${cotaH(470, 126, 274, 'BOMBO 22″')}
  `;
}

function cajon(): string {
  return `
    <path class="cuerpo" d="M110 150H290V452H110Z"/>
    <path class="relleno" d="M290 150L334 122V424L290 452Z"/>
    <path class="relleno" d="M110 150L154 122H334L290 150Z"/>
    <path class="suave" d="M126 252C160 240 196 268 240 254C258 248 270 252 278 256M126 312C168 300 204 330 246 314C262 308 272 312 278 316M126 372C164 362 206 386 244 374C260 368 272 372 278 376"/>
    <g class="acc fino" stroke-dasharray="3 4"><path d="M146 166V236M166 166V236M186 166V236M206 166V236M226 166V236M246 166V236"/></g>
    <path class="acc" d="M130 206H270"/>
    <g class="punto">${[[122, 162], [278, 162], [122, 440], [278, 440], [122, 300], [278, 300], [200, 162], [200, 440]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>
    ${cotaV(358, 122, 424, '48 CM')}
  `;
}

// ───────────────────────── Viento ─────────────────────────

function saxo(): string {
  // Tubo dibujado con dos trazos: uno claro más ancho y otro del color de fondo encima.
  const segs: [string, number][] = [
    ['M228 68Q204 92 198 134', 7],
    ['M198 134L194 250', 15],
    ['M194 250L190 372', 21],
    ['M190 372C188 428 258 446 266 398', 26],
    ['M266 398L272 332', 30],
  ];
  const outer = segs.map(([d, w]) => `<path d="${d}" stroke-width="${w + 3.2}"/>`).join('');
  const inner = segs.map(([d, w]) => `<path d="${d}" stroke-width="${w}"/>`).join('');
  const keys = [
    [197, 168, 5.5], [196.5, 188, 5.5], [196, 208, 5.5],
    [192, 278, 7], [191.5, 302, 7], [191, 326, 7],
  ]
    .map(([x, y, r]) => `<circle class="relleno" cx="${x - 10}" cy="${y}" r="${r}"/><circle class="acc-fill" cx="${x - 10}" cy="${y}" r="${r * 0.45}"/>`)
    .join('');
  return `
    <g class="tubo-out" fill="none">${outer}</g>
    <g class="tubo-in" fill="none">${inner}</g>
    <path class="relleno" d="M256 336C254 322 250 312 246 304L318 290C306 304 294 318 288 336Z"/>
    <ellipse class="relleno" cx="282" cy="297" rx="37" ry="11" transform="rotate(-11 282 297)"/>
    <ellipse class="acc fino" cx="282" cy="297" rx="29" ry="7" transform="rotate(-11 282 297)"/>
    <path class="relleno" d="M224 60L236 52L242 60L232 72Z"/>
    <circle class="relleno" cx="210" cy="104" r="3"/>
    <path class="suave" d="M206 150L202 340M213 380L232 410"/>
    ${keys}
    <g class="perilla"><circle cx="228" cy="396" r="5"/><circle cx="244" cy="404" r="5"/></g>
    ${cotaV(352, 60, 440, 'MI BEMOL')}
  `;
}

const DIBUJOS: Record<TipoIlustracion, (variante?: string) => string> = {
  clasica,
  acustica,
  electrica,
  bajo,
  tiple,
  ukelele,
  violin,
  piano,
  teclado,
  bateria,
  cajon,
  saxo,
};

export function ilustracion(tipo: TipoIlustracion, variante?: string): string {
  return DIBUJOS[tipo](variante);
}
