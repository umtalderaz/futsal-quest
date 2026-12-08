'use strict';
/* =====================================================================
   FutsalQuest — script.js
   Organização:  1) utilidades  2) ilustrações SVG  3) conteúdo
                 4) estado / XP  5) atividades  6) telas
   Legenda do conteúdo:
     p = texto que está NO QUADRO do professor
     c = COMPLEMENTO (não está no quadro; foi acrescentado para explicar)
     n = nota sobre a leitura da foto
   ===================================================================== */

/* ============ 1) UTILIDADES ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickN = (a, n) => shuffle(a).slice(0, n);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const app = () => $('#app');

/* ============ 2) ILUSTRAÇÕES (SVG) ============ */
const BLUE = '#1cb0f6', RED = '#ff4b4b', YEL = '#ffc800';

/* quadra de futsal vista de cima (gol esquerdo e direito) */
function court(inner = '', cls = '') {
  return `<svg class="court ${cls}" viewBox="0 0 440 240" role="img" aria-label="Quadra de futsal">
  <rect x="20" y="20" width="400" height="200" rx="6" fill="#3bb273" stroke="#fff" stroke-width="3"/>
  <line x1="220" y1="20" x2="220" y2="220" stroke="#fff" stroke-width="3"/>
  <circle cx="220" cy="120" r="30" fill="none" stroke="#fff" stroke-width="3"/><circle cx="220" cy="120" r="3" fill="#fff"/>
  <path d="M20,45 A60,60 0 0 1 80,105 L80,135 A60,60 0 0 1 20,195" fill="none" stroke="#fff" stroke-width="3"/>
  <path d="M420,45 A60,60 0 0 0 360,105 L360,135 A60,60 0 0 0 420,195" fill="none" stroke="#fff" stroke-width="3"/>
  <rect x="6" y="105" width="14" height="30" rx="3" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="3"/>
  <rect x="420" y="105" width="14" height="30" rx="3" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-width="3"/>
  <path d="M30,20 A10,10 0 0 1 20,30 M410,20 A10,10 0 0 0 420,30 M30,220 A10,10 0 0 0 20,210 M410,220 A10,10 0 0 1 420,210" fill="none" stroke="#fff" stroke-width="3"/>
  ${inner}</svg>`;
}
const dot = (x, y, t = '', fill = BLUE, o = {}) =>
  `<g class="pl ${o.cls || ''}" ${o.z ? `data-z="${o.z}"` : ''} transform="translate(${x} ${y})">
   ${o.z ? '<circle r="24" fill="transparent"/>' : ''}
   <circle class="main" r="14" fill="${fill}"/>
   <text y="1" text-anchor="middle" dominant-baseline="central" font-size="${t.length > 1 && !/\d/.test(t) ? 15 : 15}" font-weight="700" fill="${o.dark ? '#5a4300' : '#fff'}" font-family="Fredoka,sans-serif">${t}</text></g>`;
const keeper = (x, y, z) => dot(x, y, '🧤', YEL, { dark: 1, z });
const ball = (x, y, s = 20) => `<text x="${x}" y="${y + 1}" font-size="${s}" text-anchor="middle" dominant-baseline="central">⚽</text>`;
const head = (x2, y2, a, c) => {
  const L = 13, p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
  return `<polygon points="${x2},${y2} ${p1.join(',')} ${p2.join(',')}" fill="${c}"/>`;
};
const arrow = (x1, y1, x2, y2, c = '#fff', w = 4, dash = '') => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - 7 * Math.cos(a)}" y2="${y2 - 7 * Math.sin(a)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` + head(x2, y2, a, c);
};
const curve = (x1, y1, cx, cy, x2, y2, c = '#fff', w = 4, dash = '') =>
  `<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2 - 0}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` + head(x2, y2, Math.atan2(y2 - cy, x2 - cx), c);
const txt = (x, y, s, size = 20, fill = '#fff', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}" font-weight="700" font-family="Fredoka,sans-serif" ${extra}>${s}</text>`;

/* ---- posições (desenho do quadro: 4 à esquerda, 2 em cima, 3 embaixo, 1 à direita) ---- */
function posCourt(o = {}) {
  const L = o.labels !== false;
  const d = (x, y, id) => dot(x, y, L ? id : '', BLUE, { z: o.z ? id : null, cls: o.hl === id ? 'hl' : '' });
  return court(
    `<line x1="165" y1="20" x2="165" y2="220" stroke="#ff4b4b" stroke-width="3" stroke-dasharray="8 7"/>
     <line x1="275" y1="20" x2="275" y2="220" stroke="#ff4b4b" stroke-width="3" stroke-dasharray="8 7"/>` +
    d(110, 120, '4') + d(220, 62, '2') + d(220, 178, '3') + d(330, 120, '1') +
    dot(45, 120, o.hl === 'gk' || L ? '🧤' : '🧤', YEL, { dark: 1, z: o.z ? 'gk' : null, cls: o.hl === 'gk' ? 'hl' : '' }) +
    txt(330, 14, 'ataque ➜', 12, '#6b7a8c'));
}

/* ---- sistemas táticos ---- */
const FORM = {
  '2x2': [[125, 70], [125, 170], [255, 70], [255, 170]],
  '1x3': [[110, 120], [270, 55], [295, 120], [270, 185]],
  '1x2x1': [[110, 120], [210, 55], [210, 185], [320, 120]],
  '3x1': [[115, 55], [100, 120], [115, 185], [310, 120]],
  '2x1x1': [[115, 70], [115, 170], [215, 120], [320, 120]],
  '4x0': [[210, 40], [210, 93], [210, 147], [210, 200]],
};
const formation = (k, mini = false) =>
  court(FORM[k].map(([x, y]) => dot(x, y, '', BLUE)).join('') + keeper(45, 120) + txt(330, 14, 'ataque ➜', 12, '#6b7a8c'), mini ? 'mini' : '');

/* ---- marcação ---- */
const ATT = [[60, 100], [160, 70], [150, 165], [60, 170]];
function marking(kind) {
  const att = ATT.map(([x, y]) => dot(x, y, '', BLUE)).join('');
  const zr = (x, y, c) => `<rect x="${x}" y="${y}" width="100" height="100" rx="8" fill="${c}" fill-opacity=".42" stroke="${c}" stroke-width="3" stroke-dasharray="7 5"/>`;
  const ind = (i) => { const [x, y] = ATT[i], dx = x + 24, dy = y - 20; return `<line x1="${x}" y1="${y}" x2="${dx}" y2="${dy}" stroke="#fff" stroke-width="4" stroke-dasharray="5 4"/>` + dot(dx, dy, '', RED); };
  let s = '';
  if (kind === 'zona') {
    s = zr(20, 20, '#ffc800') + zr(120, 20, '#ff86d0') + zr(20, 120, '#ce82ff') + zr(120, 120, '#ffffff') +
      att + dot(70, 70, '', RED) + dot(170, 70, '', RED) + dot(70, 170, '', RED) + dot(170, 170, '', RED);
  } else if (kind === 'individual') {
    s = att + [0, 1, 2, 3].map(ind).join('');
  } else {
    s = zr(20, 120, '#ce82ff') + zr(120, 120, '#ffffff') + att + ind(0) + ind(1) + dot(95, 195, '', RED) + dot(195, 195, '', RED);
  }
  return court(s + keeper(45, 120), '');
}

/* ---- gol com 3 alturas ---- */
function goalSVG(band = null, bx = 150, labels = false) {
  const y = { alta: 43, media: 91, baixa: 140 };
  const tint = (yy, h, c) => labels ? `<rect x="30" y="${yy}" width="240" height="${h}" fill="${c}" fill-opacity=".18"/>` : '';
  const lab = (yy, t) => labels ? `<text x="42" y="${yy}" font-size="17" font-weight="700" fill="#1b6f9f" font-family="Fredoka,sans-serif">${t}</text>` : '';
  return `<svg class="goal" viewBox="0 0 300 200" role="img" aria-label="Gol">
  <rect width="300" height="200" rx="16" fill="#eaf7ff"/>
  <rect x="0" y="168" width="300" height="32" fill="#3bb273"/>
  <rect x="30" y="20" width="240" height="148" fill="#fff" fill-opacity=".7"/>
  ${tint(20, 47, '#ff4b4b')}${tint(67, 48, '#ffc800')}${tint(115, 53, '#58cc02')}
  <g stroke="#9cc9e4" stroke-width="1.5">${[60, 90, 120, 150, 180, 210, 240].map(x => `<line x1="${x}" y1="20" x2="${x}" y2="168"/>`).join('')}${[45, 70, 95, 120, 145].map(v => `<line x1="30" y1="${v}" x2="270" y2="${v}"/>`).join('')}</g>
  <line x1="30" y1="67" x2="270" y2="67" stroke="#1cb0f6" stroke-width="3" stroke-dasharray="7 6"/>
  <line x1="30" y1="115" x2="270" y2="115" stroke="#1cb0f6" stroke-width="3" stroke-dasharray="7 6"/>
  <path d="M30,168 V20 H270 V168" fill="none" stroke="#2b3a4a" stroke-width="8" stroke-linejoin="round"/>
  ${lab(48, 'ALTA')}${lab(96, 'MÉDIA')}${lab(144, 'BAIXA')}
  ${band ? ball(bx, y[band], 30) : ''}</svg>`;
}

/* ---- pé visto de cima (zonas clicáveis) ---- */
function footSVG(labeled = false, withSole = false) {
  const body = 'M110,12 C160,12 182,80 178,150 C176,215 168,285 110,314 C52,285 44,215 42,150 C38,80 60,12 110,12 Z';
  const lb = (x, y, t) => `<text class="lbl" x="${x}" y="${y}" text-anchor="middle" font-family="Fredoka,sans-serif">${t}</text>`;
  return `<div class="foot-wrap"><svg class="foot ${labeled ? 'labeled' : ''}" viewBox="0 0 220 330" role="img" aria-label="Pé direito visto de cima">
  <defs><clipPath id="fclip"><path d="${body}"/></clipPath></defs>
  <g clip-path="url(#fclip)">
    <rect data-z="bico" x="0" y="0" width="220" height="68" fill="#ffc800"/>
    <rect data-z="interna" x="0" y="68" width="82" height="196" fill="#1cb0f6"/>
    <rect data-z="peito" x="82" y="68" width="56" height="196" fill="#58cc02"/>
    <rect data-z="externa" x="138" y="68" width="82" height="196" fill="#ce82ff"/>
    <rect data-z="calcanhar" x="0" y="264" width="220" height="70" fill="#ff9600"/>
  </g>
  <path d="${body}" fill="none" stroke="#2b3a4a" stroke-width="5"/>
  <g stroke="#fff" stroke-width="4" stroke-linecap="round" pointer-events="none"><line x1="92" y1="100" x2="128" y2="100"/><line x1="92" y1="125" x2="128" y2="125"/><line x1="92" y1="150" x2="128" y2="150"/><line x1="92" y1="175" x2="128" y2="175"/></g>
  ${lb(110, 46, 'BICO')}${lb(60, 172, 'INTERNA')}${lb(160, 172, 'EXTERNA')}${lb(110, 218, 'PEITO')}${lb(110, 290, 'CALCANHAR')}
  </svg>${withSole ? '<button class="zone-btn" data-z="sola">👟 Sola (parte de baixo do pé)</button>' : ''}
  <small>Pé direito visto de cima</small></div>`;
}

/* ---- árbitro (SVG) ----  ângulo: 0 = braço para baixo, 90 = horizontal, 180 = para cima */
const POSES = {
  indireto: { R: [[180, 56]], L: [[6, 54]] },
  apontar: { R: [[90, 58]], L: [[6, 54]] },
  canto: { R: [[130, 58]], L: [[6, 54]] },
  gol: { R: [[58, 58]], L: [[6, 54]] },
  quatro: { R: [[180, 56]], L: [[6, 54]], fingers: 4 },
  vantagem: { R: [[28, 34], [78, 22]], L: [[28, 34], [78, 22]], palm: true },
};
function referee(pose) {
  const P = POSES[pose];
  const arm = (side, segs) => {
    const sx = side === 'R' ? 138 : 82, sy = 96, dir = side === 'R' ? 1 : -1;
    let x = sx, y = sy; const pts = [[x, y]];
    segs.forEach(([ang, len]) => { const r = ang * Math.PI / 180; x += dir * len * Math.sin(r); y += len * Math.cos(r); pts.push([x, y]); });
    const d = 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L');
    const [fx, fy] = pts[pts.length - 1], [mx, my] = pts[1];
    const sl = [sx + (mx - sx) * .5, sy + (my - sy) * .5];
    let hand = `<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="${P.palm ? 12 : 8.5}" fill="#f6c7a1" stroke="#d9a47c" stroke-width="2"/>`;
    if (P.fingers && side === 'R') for (let i = 0; i < P.fingers; i++) { const fx2 = fx - 7 + i * 4.7; hand += `<line x1="${fx2.toFixed(1)}" y1="${(fy - 5).toFixed(1)}" x2="${fx2.toFixed(1)}" y2="${(fy - 21).toFixed(1)}" stroke="#f6c7a1" stroke-width="4.2" stroke-linecap="round"/>`; }
    return `<path d="${d}" fill="none" stroke="#f6c7a1" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="${sx}" y1="${sy}" x2="${sl[0].toFixed(1)}" y2="${sl[1].toFixed(1)}" stroke="#ffd43b" stroke-width="19" stroke-linecap="round"/>${hand}`;
  };
  return `<svg class="ref" viewBox="0 0 220 250" role="img" aria-label="Árbitro fazendo o gesto">
  <rect x="92" y="176" width="14" height="46" rx="6" fill="#f6c7a1"/><rect x="114" y="176" width="14" height="46" rx="6" fill="#f6c7a1"/>
  <rect x="90" y="204" width="18" height="22" rx="5" fill="#2b2b2b"/><rect x="112" y="204" width="18" height="22" rx="5" fill="#2b2b2b"/>
  <ellipse cx="97" cy="233" rx="15" ry="7" fill="#444"/><ellipse cx="123" cy="233" rx="15" ry="7" fill="#444"/>
  <rect x="84" y="150" width="52" height="36" rx="12" fill="#2b2b2b"/>
  <rect x="76" y="76" width="68" height="84" rx="22" fill="#ffd43b" stroke="#e8b900" stroke-width="3"/>
  <path d="M98,76 L110,91 L122,76" fill="none" stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  ${arm('L', P.L)}${arm('R', P.R)}
  <circle cx="110" cy="50" r="24" fill="#f6c7a1" stroke="#d9a47c" stroke-width="2"/>
  <path d="M85,46 C85,22 135,22 135,46 C128,36 92,36 85,46Z" fill="#3b2f2f"/>
  <circle cx="101" cy="52" r="2.8" fill="#2b2b2b"/><circle cx="119" cy="52" r="2.8" fill="#2b2b2b"/>
  <path d="M102,62 Q110,68 118,62" fill="none" stroke="#2b2b2b" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="110" cy="66" r="4.5" fill="#ddd" stroke="#888" stroke-width="1.5"/></svg>`;
}

/* ---- cenas de regras (quadra + o que aconteceu) ---- */
const LINE_TOP = '<line x1="20" y1="20" x2="420" y2="20" stroke="#ffd43b" stroke-width="7"/>';
const SCENES = {
  lateral: () => court(LINE_TOP + dot(130, 40, '', BLUE) + ball(160, 20) + arrow(172, 30, 245, 95, '#fff', 4, '7 6') + dot(262, 112, '', BLUE) + dot(230, 160, '', RED) + dot(310, 70, '', RED)),
  canto: () => court(`<path d="M410,20 A10,10 0 0 0 420,30" fill="none" stroke="#ffd43b" stroke-width="7"/>` + dot(385, 46, '', BLUE) + ball(408, 30) + dot(365, 120, '', BLUE) + dot(380, 92, '', RED) + dot(375, 160, '', RED) + keeper(405, 120) + arrow(398, 40, 368, 104, '#fff', 4, '7 6')),
  meta: () => court('<path d="M20,45 A60,60 0 0 1 80,105 L80,135 A60,60 0 0 1 20,195 Z" fill="#ffd43b" fill-opacity=".35"/>' + keeper(45, 120) + ball(68, 120) + arrow(82, 120, 195, 120, '#fff', 5) + dot(245, 85, '', BLUE) + dot(255, 160, '', RED)),
  seg4: () => court(LINE_TOP + dot(130, 40, '', BLUE) + ball(160, 20) + txt(300, 90, '⏱️', 44) + txt(300, 160, '4s', 70, '#fff', 'stroke="#1b6b45" stroke-width="4" paint-order="stroke"')),
  vant: () => court(dot(190, 130, '', BLUE) + ball(214, 126) + dot(168, 154, '', RED) + txt(160, 126, '💥', 26) + arrow(226, 120, 330, 104, '#ffd43b', 5) + dot(345, 80, '', BLUE) + dot(320, 160, '', RED)),
  direto: () => court(ball(255, 128) + dot(234, 140, '', BLUE) + dot(330, 90, '', RED) + dot(330, 120, '', RED) + dot(330, 150, '', RED) + keeper(402, 120) + curve(266, 120, 335, 36, 410, 112, '#fff', 4, '7 6')),
  indireto: () => court(ball(240, 140) + dot(220, 152, '', BLUE) + dot(310, 96, '', BLUE) + dot(345, 150, '', RED) + keeper(402, 122) + arrow(250, 134, 298, 106, '#fff', 4, '7 6') + arrow(324, 98, 410, 118, '#ffd43b', 5) + txt(262, 104, '1', 20) + txt(372, 86, '2', 20, '#ffd43b')),
  gol: () => court('<rect x="420" y="105" width="14" height="30" rx="3" fill="#ffd43b" fill-opacity=".9"/>' + dot(318, 120, '', BLUE) + arrow(334, 120, 405, 120, '#fff', 4) + ball(427, 120, 16) + keeper(392, 150) + txt(280, 62, '🎉', 34)),
  recuo: () => court(keeper(45, 120) + dot(150, 95, '', BLUE) + ball(122, 104) + arrow(134, 102, 72, 116, '#fff', 4, '7 6') + dot(230, 70, '', RED) + dot(210, 170, '', RED)),
};

/* ============ 3) CONTEÚDO ============ */
const mc = (q, o, e = '', v = '', x = {}) => ({ type: 'mc', q, o, e, v, ...x });   // 1ª opção = correta (embaralha ao exibir)
const tf = (q, a, e = '') => ({ type: 'tf', q, a, e });
const tap = (q, a, label, v, e = '') => ({ type: 'tap', q, a, label, v, e });

const TIMER = `<div class="timer"><div class="ring"><svg viewBox="0 0 100 100" width="110" height="110"><circle cx="50" cy="50" r="45" fill="none" stroke="#e3e9f1" stroke-width="10"/><circle class="fg" cx="50" cy="50" r="45" fill="none" stroke="#1cb0f6" stroke-width="10" stroke-linecap="round"/></svg><b data-tn>4</b></div><button class="btn mini" data-sec>⏱️ Sentir os 4 segundos</button></div>`;

/* ---- sinais da arbitragem ---- */
const SIGNS = [
  { id: 'lateral', n: 'Lateral', pose: 'apontar', scene: 'lateral', g: 'braço na horizontal, apontando para onde o time vai cobrar', d: 'A bola saiu pela linha lateral: volta ao jogo com os pés, parada sobre a linha.' },
  { id: 'canto', n: 'Tiro de canto', pose: 'canto', scene: 'canto', g: 'braço na diagonal para cima, apontando o canto da quadra', d: 'Bola saiu pela linha de fundo, tocada por último pela defesa: o ataque cobra do canto.' },
  { id: 'meta', n: 'Tiro de meta', pose: 'apontar', scene: 'meta', g: 'braço apontando para a área do goleiro', d: 'Bola saiu pela linha de fundo, tocada por último pelo ataque: o goleiro repõe com as mãos.' },
  { id: 'seg4', n: '4 segundos', pose: 'quatro', scene: 'seg4', g: 'braço levantado, contando nos dedos até 4', d: 'Acabou o tempo para cobrar a bola (ou para o goleiro segurá-la).' },
  { id: 'vant', n: 'Lei da vantagem', pose: 'vantagem', scene: 'vant', g: 'braços estendidos à frente, palmas para cima', d: `"Siga o jogo!" Parar prejudicaria quem sofreu a falta.` },
  { id: 'direto', n: 'Tiro livre direto', pose: 'apontar', scene: 'direto', g: 'braço na horizontal, apontando a direção do chute', d: 'Falta mais grave: o cobrador pode chutar direto no gol.' },
  { id: 'indireto', n: 'Tiro livre indireto', pose: 'indireto', scene: 'indireto', g: 'braço reto para cima', d: 'O gol só vale se a bola tocar em outro jogador antes. O braço fica erguido até a bola ser tocada.' },
  { id: 'gol', n: 'Gol', pose: 'gol', scene: 'gol', g: 'aponta para o centro da quadra', d: 'A bola entrou por completo no gol. O jogo recomeça no meio.' },
  { id: 'recuo', n: 'Recuo para o goleiro', pose: 'indireto', scene: 'recuo', g: 'braço reto para cima (é tiro livre indireto)', d: 'Goleiro pega com as mãos um recuo de pé do companheiro = tiro livre indireto.' },
];
const SIGN = Object.fromEntries(SIGNS.map(s => [s.id, s]));
const signNames = SIGNS.map(s => s.n);
const distract = (correct, pool, n = 3) => pickN(pool.filter(x => x !== correct), n);
const nameOpts = (name, pool = signNames) => [name, ...distract(name, pool)];

const sysNames = ['2x2', '1x3', '1x2x1', '3x1', '2x1x1', '4x0'];

const STAGES = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: 'fund', n: 1, emoji: '⚽', title: 'Fundamentos', sub: 'Recepção, passes, chute, drible e finta',
    color: '#58cc02', dark: '#46a302', light: '#e9f9d6', ct: '#fff',
    learn: [
      { i: '🧲', t: 'Recepção', p: 'Recepção', c: 'Dominar a bola que chega e deixá-la pronta para o próximo toque.' },
      { v: footSVG(true), t: 'Passes', p: 'Interna · Externa · Peito do pé · Sola · Bico/calcanhar', c: 'Interna = lado de dentro do pé (o passe mais preciso). Sola = parte de baixo do pé.', n: 'Há mais uma anotação no começo da chave de Passes que não consegui ler, por isso ela não entrou aqui.' },
      { i: '🚀', t: 'Chute', p: 'bico-peito · cavadinha', c: 'Cavadinha: toque por baixo da bola, que sobe devagar e encobre o goleiro.', n: 'No quadro, "bico-peito" e "cavadinha" estão ligados a Chute por uma seta.' },
      { i: '💨', t: 'Drible', p: 'Drible', c: 'Passar pelo adversário mantendo a bola com você.' },
      { i: '🎭', t: 'Finta', p: 'Finta', c: 'Engano de corpo para o adversário: você finge uma direção e vai para outra.' },
    ],
    cards: [
      { f: 'Quais são os <b>5 fundamentos</b> do quadro?', b: 'Recepção · Passes · Chute · Drible · Finta', s: 'P' },
      { f: 'Tipos de <b>passe</b> no quadro', b: 'Interna · Externa · Peito do pé · Sola · Bico/calcanhar', s: 'P' },
      { f: 'Passe com a <b>parte de dentro</b> do pé', b: 'Passe <b>interno</b> (o mais preciso)', s: 'C' },
      { f: 'Chutes anotados no quadro', b: 'bico-peito · cavadinha', s: 'P' },
      { f: '<b>Cavadinha</b> é…', b: 'Chute por baixo da bola, ela sobe devagar e encobre o goleiro', s: 'C' },
      { f: '<b>Recepção</b> é…', b: 'Dominar a bola que chega', s: 'C' },
      { f: '<b>Drible</b> × <b>Finta</b>', b: 'Drible: passar pelo rival <u>com a bola</u>.<br>Finta: <u>engano de corpo</u>.', s: 'C' },
    ],
    pairs: [
      { l: 'Recepção', r: 'Dominar a bola' }, { l: 'Passe interno', r: 'Lado de dentro do pé' }, { l: 'Passe de sola', r: 'Parte de baixo do pé' },
      { l: 'Cavadinha', r: 'Chute por baixo da bola' }, { l: 'Drible', r: 'Passar pelo rival com a bola' }, { l: 'Finta', r: 'Engano de corpo' },
    ],
    games: [{
      key: 'pe', icon: '👟', label: 'Toque no pé', qs: [
        tap('Toque na parte do pé usada no passe <b>interno</b>', 'interna', 'Interna', footSVG(false, true), 'Interna = lado de dentro do pé.'),
        tap('Toque na parte usada no passe <b>externo</b>', 'externa', 'Externa', footSVG(false, true), 'Externa = lado de fora do pé.'),
        tap('Toque: passe de <b>peito do pé</b>', 'peito', 'Peito do pé', footSVG(false, true), 'Peito do pé = parte de cima, onde ficam os cadarços.'),
        tap('Toque: passe de <b>bico</b>', 'bico', 'Bico', footSVG(false, true), 'Bico = a ponta do pé.'),
        tap('Toque: passe de <b>calcanhar</b>', 'calcanhar', 'Calcanhar', footSVG(false, true), 'Calcanhar = parte de trás do pé.'),
        tap('Toque: passe de <b>sola</b>', 'sola', 'Sola', footSVG(false, true), 'Sola = parte de baixo do pé.'),
      ]
    }],
    tf: [
      tf('Recepção é dominar a bola.', true, 'Isso mesmo: é o primeiro contato para controlar.'),
      tf('Sola é um tipo de passe.', true, 'Está na lista de passes do quadro.'),
      tf('Drible e finta são exatamente a mesma coisa.', false, 'Drible = passar com a bola. Finta = engano de corpo.'),
      tf('O passe interno usa a parte de fora do pé.', false, 'Interno = lado de <b>dentro</b>.'),
      tf('Cavadinha aparece junto dos chutes no quadro.', true, 'bico-peito e cavadinha.'),
      tf('Peito do pé é uma das formas de passe.', true, 'Interna, externa, peito do pé, sola, bico/calcanhar.'),
    ],
    quiz: [
      mc('Qual destes <b>não</b> está nos fundamentos do quadro?', ['Cabeceio', 'Recepção', 'Drible', 'Finta'], 'Quadro: Recepção, Passes, Chute, Drible, Finta.'),
      mc('Chute por baixo da bola que encobre o goleiro:', ['Cavadinha', 'Sola', 'Finta', 'Recepção'], 'Cavadinha está na lista de chutes.'),
      mc('Qual destes é um tipo de <b>passe</b>?', ['Sola', 'Cavadinha', 'Finta', 'Espalmada'], 'Passes: interna, externa, peito do pé, sola, bico/calcanhar.'),
      mc('Enganar o adversário com o corpo:', ['Finta', 'Drible', 'Recepção', 'Chute'], 'Finta = engano de corpo.'),
      mc('Passar pelo adversário <b>com a bola</b>:', ['Drible', 'Finta', 'Recepção', 'Passe'], 'Drible = passar mantendo a bola.'),
      mc('Passe com o lado de dentro do pé:', ['Interno', 'Externo', 'De sola', 'De calcanhar'], 'Interno = dentro.'),
    ],
  },
  /* ---------------------------------------------------------------- 2 */
  {
    id: 'pos', n: 2, emoji: '📍', title: 'Posições', sub: 'Pivô, ala, fixo e goleiro',
    color: '#1cb0f6', dark: '#1899d6', light: '#dff4ff', ct: '#fff',
    learn: [
      { v: posCourt(), i: '', t: 'A quadra do quadro', p: 'Pivô 1 · Ala D/E 2/3 · Fixo 4 · Goleiro', c: 'O desenho do quadro numera 4 jogadores de linha. O time ataca para a direita.', n: 'O quadro não dá número ao goleiro; ele aparece só na lista.' },
      { v: posCourt({ hl: '1' }), t: 'Pivô · nº 1', p: 'Pivô — 1', c: 'Joga mais à frente, perto do gol adversário.' },
      { v: posCourt({ hl: '2' }), t: 'Ala D/E · nºs 2 e 3', p: 'Ala D/E — 2/3', c: 'Jogam pelos lados da quadra: D = direito, E = esquerdo.' },
      { v: posCourt({ hl: '4' }), t: 'Fixo · nº 4', p: 'Fixo — 4', c: 'Fica mais atrás, perto do próprio gol, organizando a defesa.' },
      { v: posCourt({ hl: 'gk' }), t: 'Goleiro', p: 'Goleiro', c: 'Defende o gol. É o único que pode usar as mãos (dentro da área).' },
    ],
    cards: [
      { f: 'Qual o número do <b>Pivô</b>?', b: '<b>1</b>', s: 'P' },
      { f: 'Quais os números dos <b>Alas D/E</b>?', b: '<b>2 e 3</b>', s: 'P' },
      { f: 'Qual o número do <b>Fixo</b>?', b: '<b>4</b>', s: 'P' },
      { f: 'Quem joga mais <b>à frente</b>?', b: 'O <b>Pivô</b> (nº 1)', s: 'PC' },
      { f: 'Quem joga <b>pelos lados</b>?', b: 'Os <b>Alas</b> (nºs 2 e 3)', s: 'PC' },
      { f: 'Quem fica mais <b>atrás</b> entre os de linha?', b: 'O <b>Fixo</b> (nº 4)', s: 'PC' },
      { f: 'O que significam <b>D/E</b> em Ala D/E?', b: 'Direito / Esquerdo', s: 'C' },
    ],
    pairs: [
      { l: 'Pivô', r: 'Nº 1' }, { l: 'Ala D/E', r: 'Nºs 2 e 3' }, { l: 'Fixo', r: 'Nº 4' }, { l: 'Goleiro', r: 'Defende o gol 🧤' },
    ],
    games: [{
      key: 'quadra', icon: '🎯', label: 'Toque na quadra', qs: [
        tap('Toque no <b>Pivô</b>', ['1'], 'Pivô (nº 1)', posCourt({ z: 1 }), 'Pivô = nº 1, mais à frente.'),
        tap('Toque no <b>Fixo</b>', ['4'], 'Fixo (nº 4)', posCourt({ z: 1 }), 'Fixo = nº 4, mais atrás.'),
        tap('Toque em um dos <b>Alas</b>', ['2', '3'], 'Ala (nº 2 ou 3)', posCourt({ z: 1 }), 'Alas = nºs 2 e 3, pelos lados.'),
        tap('Sem números! Toque no <b>Pivô</b>', ['1'], 'Pivô (à frente)', posCourt({ z: 1, labels: false }), 'O pivô é o mais avançado.'),
        tap('Sem números! Toque no <b>Fixo</b>', ['4'], 'Fixo (atrás)', posCourt({ z: 1, labels: false }), 'O fixo é o mais recuado dos de linha.'),
        tap('Sem números! Toque em um <b>Ala</b>', ['2', '3'], 'Ala (lados)', posCourt({ z: 1, labels: false }), 'Os alas jogam pelos lados.'),
        tap('Toque no <b>Goleiro</b>', ['gk'], 'Goleiro', posCourt({ z: 1, labels: false }), 'O goleiro fica no gol 🧤.'),
      ]
    }],
    tf: [
      tf('O Pivô é o número 1.', true, 'Pivô = 1.'),
      tf('O Fixo é o número 2.', false, 'Fixo = <b>4</b>. Os nºs 2 e 3 são os alas.'),
      tf('Ala pode ser direito ou esquerdo.', true, 'D/E.'),
      tf('Os alas são os números 2 e 3.', true, 'Ala D/E — 2/3.'),
      tf('O Fixo joga mais à frente que o Pivô.', false, 'O fixo fica atrás; o pivô, à frente.'),
      tf('O Pivô joga perto do gol adversário.', true, 'É o jogador mais avançado.'),
    ],
    quiz: [
      mc('O <b>Pivô</b> é o número…', ['1', '2', '3', '4'], 'Pivô — 1.'),
      mc('O <b>Fixo</b> é o número…', ['4', '1', '2', '3'], 'Fixo — 4.'),
      mc('Os <b>Alas D/E</b> são os números…', ['2 e 3', '1 e 4', '3 e 4', '1 e 2'], 'Ala D/E — 2/3.'),
      mc('Quem joga <b>mais perto do gol adversário</b>?', ['Pivô', 'Fixo', 'Goleiro', 'Nenhum'], 'O pivô.'),
      mc('Entre os jogadores de linha, quem fica <b>mais atrás</b>?', ['Fixo', 'Pivô', 'Ala', 'Todos iguais'], 'O fixo.'),
      mc('Ala <b>D/E</b> quer dizer:', ['Direito / Esquerdo', 'Defesa / Ataque', 'Dentro / Fora', 'Duplo / Extra'], 'Direito e esquerdo.'),
    ],
  },
  /* ---------------------------------------------------------------- 3 */
  {
    id: 'sis', n: 3, emoji: '🧩', title: 'Sistemas táticos', sub: '2x2, 1x3, 1x2x1, 3x1, 2x1x1, 4x0',
    color: '#ce82ff', dark: '#a560d9', light: '#f6ebff', ct: '#fff',
    learn: [
      { i: '➕', t: 'Todos somam 4!', p: '2x2 · 1x3 · 1x2x1 · 3x1 · 2x1x1 · 4x0', c: 'Os números são os jogadores de linha, de trás para frente. O goleiro não conta: 2+2 = 1+3 = 1+2+1 = 3+1 = 2+1+1 = 4+0 = <b>4</b>.', n: 'Sob "Sistemas táticos" há 2 mini-quadras com pontos e X. Não deu para ler qual sistema cada uma mostra; os desenhos deste site são meus (complemento).' },
      { v: formation('2x2'), t: '2x2', p: '2x2', c: '2 jogadores atrás + 2 à frente.' },
      { v: formation('1x3'), t: '1x3', p: '1x3', c: '1 jogador atrás (fixo) + 3 à frente.' },
      { v: formation('1x2x1'), t: '1x2x1', p: '1x2x1', c: 'Fixo, 2 alas no meio e 1 pivô (parece um losango).' },
      { v: formation('3x1'), t: '3x1', p: '3x1', c: '3 jogadores atrás + 1 pivô à frente.' },
      { v: formation('2x1x1'), t: '2x1x1', p: '2x1x1', c: '2 atrás, 1 no meio e 1 pivô.' },
      { v: formation('4x0'), t: '4x0', p: '4x0', c: '4 jogadores em linha, sem pivô fixo.' },
    ],
    cards: [
      { f: 'Quais são os <b>6 sistemas</b> do quadro?', b: '2x2 · 1x3 · 1x2x1 · 3x1 · 2x1x1 · 4x0', s: 'P' },
      { f: 'Quanto <b>somam</b> os números de um sistema?', b: '<b>4</b> jogadores de linha (sem o goleiro)', s: 'C' },
      { f: 'Sistema com <b>fixo, 2 alas e pivô</b>', b: '<b>1x2x1</b>', s: 'C' },
      { f: 'Sistema com <b>3 atrás e 1 pivô</b>', b: '<b>3x1</b>', s: 'C' },
      { f: 'Sistema com <b>2 atrás, 1 no meio, 1 pivô</b>', b: '<b>2x1x1</b>', s: 'C' },
      { f: 'Sistema <b>sem pivô fixo</b> (4 em linha)', b: '<b>4x0</b>', s: 'C' },
      { f: 'Sistema com <b>1 atrás e 3 à frente</b>', b: '<b>1x3</b>', s: 'C' },
    ],
    pairs: sysNames.map(k => ({ l: k, r: formation(k, true) })),
    games: [{
      key: 'sist', icon: '🔍', label: 'Que sistema é?',
      qs: shuffle(sysNames).map(k => mc('Que <b>sistema tático</b> é esse?', nameOpts(k, sysNames), `Contando de trás para frente, é o <b>${k}</b>.`, formation(k), {}))
    }],
    tf: [
      tf('Os números de cada sistema somam 4 (sem contar o goleiro).', true, 'Sempre 4 jogadores de linha.'),
      tf('O 4x0 tem um pivô fixo.', false, 'No 4x0 os 4 jogam em linha, sem pivô fixo.'),
      tf('O 1x2x1 tem fixo, dois alas e pivô.', true, 'O losango.'),
      tf('O 3x1 tem 3 jogadores atrás e 1 pivô.', true, '3 + 1.'),
      tf('O 2x1x1 soma 5 jogadores.', false, '2+1+1 = 4.'),
      tf('O 1x3 tem 3 jogadores à frente do fixo.', true, '1 atrás + 3 à frente.'),
    ],
    quiz: [
      mc('Qual sistema <b>não</b> está no quadro?', ['3x2', '2x2', '4x0', '1x3'], '3x2 soma 5: não cabe, são só 4 jogadores de linha.'),
      mc('Fixo, dois alas e pivô:', ['1x2x1', '2x2', '3x1', '4x0'], 'Losango: 1-2-1.'),
      mc('Os números de um sistema somam…', ['4', '5', '3', '6'], '4 jogadores de linha.'),
      mc('Quatro jogadores em linha, sem pivô fixo:', ['4x0', '2x2', '1x3', '3x1'], '4x0.'),
      mc('No <b>3x1</b>, quantos jogadores ficam atrás?', ['3', '1', '2', '4'], '3 atrás + 1 pivô.'),
      mc('No <b>2x1x1</b>, quantos jogam no meio?', ['1', '2', '3', '0'], '2 atrás, 1 no meio, 1 pivô.'),
    ],
  },
  /* ---------------------------------------------------------------- 4 */
  {
    id: 'gol', n: 4, emoji: '🧤', title: 'Goleiro', sub: 'Posição, deslocamento, defesas e lançamentos',
    color: '#ff9600', dark: '#d97f00', light: '#fff1dc', ct: '#fff',
    learn: [
      { i: '🧍', t: 'Posição básica', p: 'Posição básica', c: 'Pernas semiflexionadas, braços à frente e olho na bola.' },
      { i: '↔️', t: 'Deslocamento', p: 'Deslocamento', c: 'Passos curtos para os lados, sem cruzar as pernas.' },
      { v: goalSVG(null, 150, true), t: 'Defesa: alta · média · baixa', p: 'Defesa — alta / média / baixa', c: 'O nome depende da altura da bola: no alto, na altura do tronco ou rente ao chão.' },
      { i: '🤾', t: 'Lançamento', p: 'Lançamento — ombro, por cima e rasteira', c: 'Jeitos de devolver a bola ao jogo com as mãos. Rasteira = bola rolando no chão.' },
      { i: '🖐️', t: 'Espalmada', p: 'Espalmada', c: 'Desviar a bola com a palma da mão.' },
      { i: '🤸', t: 'Queda', p: 'Queda', c: 'Cair no chão para alcançar a bola, protegendo o corpo.' },
    ],
    cards: [
      { f: 'Itens do <b>goleiro</b> no quadro', b: 'Posição básica · Deslocamento · Defesa · Lançamento · Espalmada · Queda', s: 'P' },
      { f: 'As <b>3 alturas</b> de defesa', b: 'Alta · Média · Baixa', s: 'P' },
      { f: 'Os <b>lançamentos</b> do quadro', b: 'Ombro · Por cima · Rasteira', s: 'P' },
      { f: '<b>Espalmada</b> é…', b: 'Desviar a bola com a palma da mão', s: 'C' },
      { f: '<b>Defesa baixa</b> é quando a bola vem…', b: 'Rente ao chão', s: 'C' },
      { f: '<b>Defesa alta</b> é quando a bola vem…', b: 'No alto', s: 'C' },
      { f: '<b>Deslocamento</b> do goleiro', b: 'Passos curtos para os lados, sem cruzar as pernas', s: 'C' },
    ],
    pairs: [
      { l: 'Defesa alta', r: 'Bola no alto' }, { l: 'Defesa média', r: 'Bola na altura do tronco' }, { l: 'Defesa baixa', r: 'Bola rente ao chão' },
      { l: 'Espalmada', r: 'Desviar com a palma' }, { l: 'Queda', r: 'Cair no chão para defender' }, { l: 'Lançamento rasteiro', r: 'Bola rolando no chão' },
    ],
    games: [{
      key: 'altura', icon: '🥅', label: 'Que defesa é?', qs:
        [['alta', 80], ['baixa', 220], ['media', 150], ['baixa', 90], ['alta', 210], ['media', 70]].map(([b, x]) =>
          mc('Onde está a bola? Que <b>defesa</b> o goleiro faz?', ['Defesa alta', 'Defesa média', 'Defesa baixa'],
            'Bola ' + { alta: 'no alto', media: 'no meio', baixa: 'rente ao chão' }[b] + '.', goalSVG(b, x), { keep: true, a: { alta: 0, media: 1, baixa: 2 }[b] }))
    }],
    tf: [
      tf('A defesa do goleiro pode ser alta, média ou baixa.', true, 'As 3 alturas do quadro.'),
      tf('Espalmada é desviar a bola com a palma da mão.', true, 'Isso.'),
      tf('Deslocamento do goleiro é cruzar as pernas.', false, 'Passos curtos, sem cruzar.'),
      tf('Rasteira é um tipo de lançamento.', true, 'Bola rolando pelo chão.'),
      tf('Queda aparece na lista do goleiro.', true, 'Está no quadro.'),
      tf('O goleiro só pode usar os pés.', false, 'O goleiro usa as mãos (dentro da área).'),
    ],
    quiz: [
      mc('Bola bem no alto, perto do travessão:', ['Defesa alta', 'Defesa média', 'Defesa baixa', 'Lançamento'], 'Alta.'),
      mc('Desviar a bola com a palma da mão:', ['Espalmada', 'Lançamento', 'Deslocamento', 'Queda'], 'Espalmada.'),
      mc('Qual é um tipo de <b>lançamento</b>?', ['Rasteira', 'Espalmada', 'Queda', 'Deslocamento'], 'Lançamento: ombro, por cima e rasteira.'),
      mc('Mover-se de lado com passos curtos:', ['Deslocamento', 'Espalmada', 'Posição básica', 'Queda'], 'Deslocamento.'),
      mc('As 3 alturas de defesa:', ['Alta, média e baixa', 'Curta, longa e média', 'Direita, esquerda e centro', 'Fixa, ala e pivô'], 'Alta, média, baixa.'),
      mc('Pernas semiflexionadas, atento à bola:', ['Posição básica', 'Queda', 'Espalmada', 'Lançamento'], 'Posição básica.'),
    ],
  },
  /* ---------------------------------------------------------------- 5 */
  {
    id: 'mar', n: 5, emoji: '🛡️', title: 'Marcação', sub: 'Por zona, individual e mista',
    color: '#ff4b4b', dark: '#d33a3a', light: '#ffe6e6', ct: '#fff',
    learn: [
      { v: marking('zona'), t: 'Por zona', p: 'Marcação — por zona', c: 'Cada defensor (🔴) cuida de uma <b>área</b> da quadra e marca quem entra nela.' },
      { v: marking('individual'), t: 'Individual', p: 'Marcação — individual', c: 'Cada defensor (🔴) acompanha <b>um adversário</b> (🔵) para onde ele for.' },
      { v: marking('mista'), t: 'Mista', p: 'Marcação — mista', c: 'Mistura: alguns marcam <b>um adversário</b>, outros cuidam de uma <b>zona</b>.' },
    ],
    cards: [
      { f: 'Os <b>3 tipos</b> de marcação do quadro', b: 'Por zona · Individual · Mista', s: 'P' },
      { f: 'Cada defensor cuida de uma <b>área</b>', b: 'Marcação <b>por zona</b>', s: 'C' },
      { f: 'Cada defensor segue <b>um adversário</b>', b: 'Marcação <b>individual</b>', s: 'C' },
      { f: 'Mistura de zona e individual', b: 'Marcação <b>mista</b>', s: 'C' },
    ],
    pairs: [
      { l: 'Por zona', r: marking('zona') }, { l: 'Individual', r: marking('individual') }, { l: 'Mista', r: marking('mista') },
    ],
    games: [{
      key: 'tipo', icon: '🔎', label: 'Que marcação é?',
      qs: ['individual', 'zona', 'mista', 'zona', 'individual', 'mista'].map(k => mc('Qual <b>marcação</b> a defesa (🔴) usa?', ['Por zona', 'Individual', 'Mista'],
        { zona: 'Cada 🔴 cuida de uma área colorida.', individual: 'Cada 🔴 está ligado a um 🔵.', mista: 'Dois 🔴 marcam homem a homem e dois cuidam de zonas.' }[k], marking(k), { keep: true, a: ['zona', 'individual', 'mista'].indexOf(k) }))
    }],
    tf: [
      tf('Na marcação individual, cada jogador marca um adversário.', true, 'Homem a homem.'),
      tf('Na marcação por zona, cada jogador cuida de uma área.', true, 'Zona = região.'),
      tf('Marcação mista combina zona e individual.', true, 'Mista = mistura.'),
      tf('Na marcação por zona o jogador persegue um rival pela quadra inteira.', false, 'Isso é individual.'),
      tf('O quadro lista 3 tipos de marcação.', true, 'Por zona, individual e mista.'),
      tf('Na marcação individual todos ficam parados em áreas fixas.', false, 'Isso seria zona.'),
    ],
    quiz: [
      mc('Cada defensor cuida de uma região da quadra:', ['Marcação por zona', 'Marcação individual', 'Marcação mista', 'Finta'], 'Por zona.'),
      mc('Cada defensor acompanha um adversário:', ['Marcação individual', 'Marcação por zona', 'Marcação mista', 'Drible'], 'Individual.'),
      mc('Mistura de zona e individual:', ['Marcação mista', 'Marcação por zona', 'Marcação individual', 'Espalmada'], 'Mista.'),
      mc('Quantos tipos de marcação estão no quadro?', ['3', '2', '4', '5'], 'Zona, individual, mista.'),
      mc('Na marcação por zona, o defensor…', ['protege uma região', 'persegue um rival', 'fica só no gol', 'só ataca'], 'Protege uma região.'),
    ],
  },
  /* ---------------------------------------------------------------- 6 */
  {
    id: 'reg', n: 6, emoji: '📏', title: 'Regras', sub: 'Tempo, lateral, canto, meta, 4 segundos, vantagem, livres, gol, recuo',
    color: '#00cd9c', dark: '#00a47e', light: '#d8fbf1', ct: '#fff',
    learn: [
      { i: '⏱️', t: 'Duração', p: '2 tempos · 20 minutos', c: 'Dois tempos de 20 minutos.' },
      { v: SCENES.lateral(), t: 'Lateral', p: 'Lateral', c: 'Bola saiu pela linha lateral (linha amarela): volta ao jogo com os <b>pés</b>.' },
      { v: SCENES.canto(), t: 'Tiro de canto', p: 'Tiro de canto', c: 'Bola saiu pela linha de fundo, tocada por último pela <b>defesa</b>: o ataque cobra do canto.' },
      { v: SCENES.meta(), t: 'Tiro de meta', p: 'Tiro de meta', c: 'Bola saiu pela linha de fundo, tocada por último pelo <b>ataque</b>: o goleiro repõe com as <b>mãos</b>, de dentro da área.' },
      { v: SCENES.seg4() + TIMER, t: '4 segundos', p: '4 segundos (aparece 2× no quadro)', c: 'Tempo máximo para cobrar lateral, canto, tiro de meta e livres, e para o goleiro segurar a bola. Clique e sinta como é curto!' },
      { v: SCENES.vant(), t: 'Lei da vantagem', p: 'Lei da vantagem', c: 'O árbitro deixa o jogo <b>seguir</b> se parar prejudicaria quem sofreu a falta.' },
      { v: SCENES.direto(), t: 'Tiro livre direto', p: 'Tiro livre direto', c: 'Após falta mais grave. Pode chutar <b>direto no gol</b>.' },
      { v: SCENES.indireto(), t: 'Tiro livre indireto', p: 'Tiro livre indireto', c: 'O gol só vale se a bola tocar em <b>outro jogador</b> antes de entrar.' },
      { v: SCENES.gol(), t: 'Gol', p: 'Gol', c: 'A bola entra <b>por completo</b> no gol, entre as traves.' },
      { v: SCENES.recuo(), t: 'Goleiro: recuo', p: 'Goleiro → Recuo → mãos | com os pés', c: 'Companheiro recua a bola de propósito com o pé: com as <b>mãos ✘</b> (tiro livre indireto); com os <b>pés ✔</b>.', n: 'No quadro saem duas setas de "Recuo": uma para "mãos" e outra para "com os pés". O que é permitido ou proibido é complemento.' },
    ],
    cards: [
      { f: 'Quanto dura o <b>jogo</b>?', b: '<b>2 tempos</b> de <b>20 minutos</b>', s: 'P' },
      { f: 'Bola saiu pela <b>linha lateral</b>', b: '<b>Lateral</b> — cobrada com os pés', s: 'PC' },
      { f: 'Quem cobra o <b>tiro de meta</b>?', b: 'O <b>goleiro</b>, com as mãos', s: 'C' },
      { f: 'Qual o tempo da regra dos <b>4 segundos</b>?', b: '<b>4 segundos</b> para cobrar a bola', s: 'PC' },
      { f: '<b>Lei da vantagem</b>', b: 'O árbitro deixa o jogo seguir, pois parar prejudicaria quem sofreu a falta', s: 'C' },
      { f: '<b>Tiro livre direto</b> × <b>indireto</b>', b: 'Direto: pode chutar direto ao gol.<br>Indireto: precisa de outro toque antes.', s: 'C' },
      { f: '<b>Recuo</b> para o goleiro', b: 'Com as <b>mãos ✘</b> (livre indireto)<br>Com os <b>pés ✔</b>', s: 'PC' },
      { f: 'Tiro de <b>canto</b>', b: 'Bola saiu pela linha de fundo, tocada por último pela defesa', s: 'C' },
    ],
    pairs: [
      { l: 'Lateral', r: 'Bola saiu pela linha lateral' }, { l: 'Tiro de canto', r: 'Cobrado do canto da quadra' }, { l: 'Tiro de meta', r: 'Goleiro repõe com as mãos' },
      { l: 'Tiro livre direto', r: 'Pode chutar direto ao gol' }, { l: 'Tiro livre indireto', r: 'Precisa de outro toque antes' }, { l: 'Lei da vantagem', r: 'O jogo segue apesar da falta' },
    ],
    games: [
      {
        key: 'cena', icon: '🎬', label: 'Que regra é essa?',
        qs: ['lateral', 'canto', 'meta', 'vant', 'direto', 'indireto', 'gol', 'recuo', 'seg4'].map(id => mc('O que aconteceu na quadra?', nameOpts(SIGN[id].n), SIGN[id].d, SCENES[SIGN[id].scene]()))
      },
      {
        key: 'recuo', icon: '🦶', label: 'Recuo: mãos ou pés?', qs: [
          mc('O companheiro recua a bola <b>com o pé</b> de propósito. O goleiro pode pegar com as <b>mãos</b>?', ['✋ Não: é tiro livre indireto', '✋ Sim, pode'], 'Recuo de pé: mãos não. (complemento)', SCENES.recuo(), {}),
          mc('O companheiro recua com o pé. O goleiro pode jogar com os <b>pés</b>?', ['🦶 Sim, pode', '🦶 Não, é falta'], 'Com os pés pode. (quadro: "com os pés")', SCENES.recuo(), {}),
          mc('O goleiro pega com as <b>mãos</b> um recuo de pé. O árbitro marca…', ['Tiro livre indireto', 'Gol', 'Tiro de canto', 'Lateral'], 'Recuo com as mãos = indireto.', '', {}),
          mc('Um adversário chutou e o goleiro pegou com as mãos. Isso é recuo?', ['Não: recuo é passe do próprio time', 'Sim, é recuo'], 'Recuo vem de um <b>companheiro</b>. (complemento)', '', {}),
          mc('Qual sinal o árbitro faz quando o goleiro pega o recuo com as mãos?', ['Braço reto para cima', 'Aponta o centro', 'Braços à frente', '4 dedos'], 'Mesmo sinal do tiro livre indireto.', referee('indireto'), {}),
        ]
      },
    ],
    tf: [
      tf('O jogo tem 2 tempos de 20 minutos.', true, 'Quadro: 2 tempos, 20 minutos.'),
      tf('O tiro de meta é cobrado pelo goleiro com as mãos.', true, 'Complemento.'),
      tf('A regra dos 4 segundos aparece no quadro.', true, 'Duas vezes!'),
      tf('Na lei da vantagem o árbitro sempre para o jogo.', false, 'Ele deixa seguir.'),
      tf('No tiro livre indireto o gol pode sair sem ninguém tocar na bola antes.', false, 'Precisa de outro toque.'),
      tf('No tiro livre direto o jogador pode chutar direto no gol.', true, 'Direto = sem precisar de outro toque.'),
      tf('O goleiro pode pegar com as mãos um recuo de pé do companheiro.', false, 'Mãos não; pés sim.'),
      tf('A lateral em futsal é cobrada com os pés.', true, 'Complemento.'),
    ],
    quiz: [
      mc('Quanto dura o jogo, segundo o quadro?', ['2 tempos de 20 min', '2 tempos de 25 min', '1 tempo de 40 min', '4 tempos de 10 min'], '2 tempos · 20 minutos.'),
      mc('A bola saiu pela linha lateral. O que acontece?', ['Lateral', 'Tiro de meta', 'Tiro de canto', 'Gol'], 'Lateral.'),
      mc('Quem repõe a bola no tiro de meta?', ['O goleiro, com as mãos', 'O pivô, com a cabeça', 'O fixo, com os pés', 'O árbitro'], 'Complemento: goleiro com as mãos.'),
      mc('Tempo da regra do quadro:', ['4 segundos', '10 segundos', '2 segundos', '1 minuto'], '4 segundos.'),
      mc('Qual tiro livre exige toque em outro jogador antes do gol?', ['Indireto', 'Direto', 'Tiro de meta', 'Lateral'], 'Indireto.'),
      mc('O árbitro deixa o jogo seguir porque parar prejudicaria quem sofreu a falta:', ['Lei da vantagem', 'Tiro de meta', 'Recuo', 'Tiro de canto'], 'Lei da vantagem.'),
      mc('Companheiro recua com o pé e o goleiro pega com as mãos:', ['Tiro livre indireto', 'Gol', 'Lateral', 'Nada acontece'], 'Indireto.'),
    ],
  },
  /* ---------------------------------------------------------------- 7 */
  {
    id: 'sin', n: 7, emoji: '🟨', title: 'Sinais da arbitragem', sub: 'Reconheça o gesto e a situação',
    color: '#ffc800', dark: '#d9a800', light: '#fff6d0', ct: '#3b2f00',
    learn: [
      { i: '🧑‍⚖️', t: 'Os sinais do quadro', p: 'Lateral · Tiro de canto · Tiro de meta · 4 segundos · Lei da vantagem · Tiro livre direto · Tiro livre indireto · Gol · Goleiro → Recuo', c: 'O quadro lista os <b>nomes</b> dos sinais. Os desenhos dos gestos são <b>complemento</b>: confirme com o professor se ele ensinou algum gesto diferente.' },
      ...SIGNS.map(s => ({ v: `<div class="duo">${referee(s.pose)}<div>${SCENES[s.scene]()}</div></div>`, t: s.n, p: s.n === 'Recuo para o goleiro' ? 'Goleiro → Recuo' : s.n, c: `<b>Gesto:</b> ${s.g}.<br>${s.d}` })),
      { i: '🧩', t: 'Atenção!', c: 'Lateral, tiro de meta e tiro livre direto têm um gesto parecido (apontar). O que muda é <b>onde a bola está</b> e <b>o que aconteceu</b>. E o recuo usa o mesmo gesto do tiro livre indireto.' },
    ],
    cards: SIGNS.map(s => ({
      f: `${referee(s.pose)}<span>Que sinal é esse?</span>`,
      b: s.pose === 'apontar' ? '<b>Lateral</b>, <b>Tiro de meta</b> ou <b>Tiro livre direto</b><br><small>(depende de onde a bola está)</small>' : s.pose === 'indireto' ? '<b>Tiro livre indireto</b><br><small>(e Recuo com as mãos)</small>' : `<b>${s.n}</b>`, s: 'C'
    })).filter((c, i, a) => a.findIndex(z => z.b === c.b) === i),
    pairs: [
      { l: referee('indireto'), r: 'Tiro livre indireto' }, { l: referee('vantagem'), r: 'Lei da vantagem' }, { l: referee('gol'), r: 'Gol' },
      { l: referee('canto'), r: 'Tiro de canto' }, { l: referee('quatro'), r: '4 segundos' }, { l: referee('apontar'), r: 'Lateral / meta / livre direto' },
    ],
    games: [
      {
        key: 'gesto', icon: '👀', label: 'Qual é o gesto?', qs: [
          ['indireto', 'Tiro livre indireto'], ['vantagem', 'Lei da vantagem'], ['gol', 'Gol'], ['canto', 'Tiro de canto'], ['quatro', '4 segundos']
        ].map(([p, n]) => mc('O que o árbitro está marcando?', nameOpts(n, ['Tiro livre indireto', 'Lei da vantagem', 'Gol', 'Tiro de canto', '4 segundos']).slice(0, 4), `Gesto de <b>${n}</b>.`, referee(p)))
      },
      {
        key: 'faca', icon: '🧑‍⚖️', label: 'Faça o gesto certo',
        qs: SIGNS.map(s => { const others = distract(s.pose, Object.keys(POSES).filter(p => p !== s.pose), 3); return mc('Qual é o <b>gesto do árbitro</b> nesta jogada?', [referee(s.pose), ...others.map(referee)], `${s.n}: ${s.g}.`, SCENES[s.scene](), { vopts: true }); })
      },
    ],
    tf: [
      tf('Braço reto para cima indica tiro livre indireto.', true, 'Complemento do gesto.'),
      tf('O recuo (mãos) é marcado como tiro livre indireto.', true, 'Mesmo sinal.'),
      tf('Na lei da vantagem o árbitro estende os braços à frente.', true, '"Siga o jogo".'),
      tf('Para marcar gol, o árbitro aponta para o centro da quadra.', true, 'O jogo recomeça no meio.'),
      tf('O sinal dos 4 segundos usa os dedos.', true, 'Contagem nos dedos.'),
      tf('Lei da vantagem: o árbitro levanta o braço reto para cima.', false, 'Isso é tiro livre indireto.'),
      tf('O gol é marcado apontando para o canto.', false, 'Apontar o canto é tiro de canto.'),
    ],
    quiz: [
      mc('Gesto do tiro livre indireto:', ['Braço reto para cima', 'Braços à frente', 'Aponta para o centro', '4 dedos'], 'Braço reto para cima.'),
      mc('Braços estendidos à frente:', ['Lei da vantagem', 'Gol', 'Tiro de canto', 'Tiro de meta'], 'Vantagem.'),
      mc('Árbitro aponta para o meio da quadra:', ['Gol', 'Lateral', 'Tiro de canto', '4 segundos'], 'Gol.'),
      mc('Árbitro mostra 4 dedos:', ['4 segundos', 'Tiro de canto', 'Gol', 'Lateral'], '4 segundos.'),
      mc('Qual situação usa o mesmo gesto do tiro livre indireto?', ['Recuo para o goleiro', 'Gol', 'Lateral', 'Lei da vantagem'], 'Recuo.'),
    ],
  },
];
const STAGE = Object.fromEntries(STAGES.map(s => [s.id, s]));

/* conferência do quadro: tudo o que está legível, e onde aparece */
const BOARD = [
  { col: 'Coluna 1', secs: [
    { t: 'Futsal', items: [['2 tempos · 20 minutos', 'reg']] },
    { t: 'Fundamentos', items: [['Recepção', 'fund'], ['Passes: interna · externa · peito do pé · sola · bico/calcanhar', 'fund'], ['Chute: bico-peito · cavadinha', 'fund'], ['Drible', 'fund'], ['Finta', 'fund'], ['⚠ 1 anotação ilegível no início da chave de Passes (não incluída)', null]] },
    { t: 'Goleiro', items: [['Posição básica', 'gol'], ['Deslocamento', 'gol'], ['Defesa: alta · média · baixa', 'gol'], ['Lançamento: ombro, por cima e rasteira', 'gol'], ['Espalmada', 'gol'], ['Queda', 'gol']] },
    { t: 'Marcação', items: [['Por zona', 'mar'], ['Individual', 'mar'], ['Mista', 'mar']] },
  ] },
  { col: 'Coluna 2', secs: [
    { t: 'Posições', items: [['Pivô (1)', 'pos'], ['Ala D/E (2/3)', 'pos'], ['Fixo (4)', 'pos'], ['Goleiro', 'pos'], ['Desenho da quadra com os números 1 a 4', 'pos']] },
    { t: 'Sistemas táticos', items: [['2x2 · 1x3 · 1x2x1', 'sis'], ['3x1 · 2x1x1 · 4x0', 'sis'], ['⚠ 2 mini-quadras (pontos e X): não deu para ler qual sistema cada uma mostra. Usei desenhos próprios.', null]] },
  ] },
  { col: 'Coluna 3', secs: [
    { t: 'Sinais', items: [['Lateral', 'sin'], ['Tiro de canto', 'sin'], ['Tiro de meta', 'sin'], ['4 segundos', 'sin'], ['Lei da vantagem', 'sin'], ['Tiro livre direto', 'sin'], ['Tiro livre indireto', 'sin'], ['Gol', 'sin'], ['Goleiro → Recuo → mãos | com os pés', 'reg'], ['4 segundos (2ª vez)', 'reg'], ['⚠ Anotação a lápis no canto inferior (ilegível, não incluída)', null]] },
  ] },
];

/* ============ 4) ESTADO, XP E CONQUISTAS ============ */
const KEY = 'futsalquest.v1';
const blank = () => ({ xp: 0, done: {}, wrong: {}, cardsRev: {}, got: {}, ach: {}, cleared: 0, stageDone: {} });
let S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sem armazenamento: segue sem salvar */ } };
let combo = 0;

const LEVELS = ['Estreante', 'Reserva', 'Titular', 'Craque', 'Capitão', 'Camisa 10', 'Lenda'];
const level = () => Math.floor(S.xp / 100) + 1;
const ACH = {
  first: ['🌟', 'Primeiro acerto', 'Acertou sua primeira pergunta'],
  combo5: ['🔥', 'Em chamas', '5 acertos seguidos'],
  combo10: ['⚡', 'Imparável', '10 acertos seguidos'],
  perfect: ['🎯', 'Rodada perfeita', 'Terminou uma atividade sem errar'],
  xp100: ['💯', '100 XP', 'Chegou a 100 XP'],
  xp500: ['🏆', '500 XP', 'Chegou a 500 XP'],
  review5: ['🧠', 'Caçador de erros', 'Corrigiu 5 erros na revisão'],
  final: ['🥇', 'Campeão', '80% ou mais no desafio final'],
  all: ['👑', 'Craque do futsal', 'Concluiu as 7 etapas'],
};
STAGES.forEach(s => ACH['st_' + s.id] = [s.emoji, 'Etapa ' + s.n, 'Concluiu: ' + s.title]);

function updateHeader() {
  $('#lvl').textContent = `Nv ${level()} · ${LEVELS[Math.min(level() - 1, LEVELS.length - 1)]}`;
  $('#xp').textContent = S.xp;
  $('#xpbar').style.width = (S.xp % 100) + '%';
}
function unlock(id) {
  if (S.ach[id]) return;
  S.ach[id] = 1; save();
  const [ic, n, d] = ACH[id];
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="ic">${ic}</span><div><b>Conquista: ${n}</b><small>${d}</small></div>`;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), 3800);
}
function popXP(n, el) {
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const p = document.createElement('div');
  p.className = 'xp-pop'; p.textContent = '+' + n + ' XP';
  p.style.left = Math.max(10, Math.min(innerWidth - 90, r.left + r.width / 2 - 30)) + 'px'; p.style.top = (r.top - 10) + 'px';
  document.body.appendChild(p); setTimeout(() => p.remove(), 1100);
}
function addXP(n, el) {
  if (!n) return;
  S.xp += n; save(); updateHeader(); popXP(n, el);
  if (S.xp >= 100) unlock('xp100');
  if (S.xp >= 500) unlock('xp500');
}
function burst() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 26; i++) {
    const e = document.createElement('div');
    e.className = 'confetti'; e.textContent = rnd(['⚽', '⭐', '🎉', '🟩', '🟨', '✨']);
    e.style.left = Math.random() * 100 + 'vw'; e.style.top = '-30px'; e.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    e.style.animationDelay = Math.random() * .5 + 's';
    document.body.appendChild(e); setTimeout(() => e.remove(), 2400);
  }
}

/* ---- registro de itens (para a revisão de erros) ---- */
const REG = {};
STAGES.forEach(st => {
  const reg = (list, tag) => list.forEach((q, i) => { q.id = `${st.id}.${tag}.${i}`; q.stage = st.id; REG[q.id] = { kind: 'q', q, stage: st.id }; });
  reg(st.quiz, 'quiz'); reg(st.tf, 'tf'); st.games.forEach(g => reg(g.qs, g.key));
  st.cards.forEach((c, i) => { c.id = `${st.id}.c.${i}`; REG[c.id] = { kind: 'card', c, stage: st.id }; });
  st.pairs.forEach((p, i) => { const c = { id: `${st.id}.p.${i}`, f: p.l, b: p.r, s: 'PC' }; p.card = c; REG[c.id] = { kind: 'card', c, stage: st.id }; });
});

/* ---- progresso por etapa ---- */
const activitiesOf = st => [
  { k: 'learn', i: '📖', l: 'Aprender', d: 'Cartões rápidos' },
  { k: 'cards', i: '🃏', l: 'Flashcards', d: 'Vire e memorize' },
  { k: 'match', i: '🔗', l: 'Associar', d: 'Ligue os pares' },
  ...st.games.map(g => ({ k: 'g_' + g.key, i: g.icon, l: g.label, d: 'Jogo' })),
  { k: 'tf', i: '✅', l: 'Verdadeiro ou falso', d: 'Resposta rápida' },
  { k: 'quiz', i: '❓', l: 'Quiz rápido', d: 'Múltipla escolha' },
];
const doneCount = st => activitiesOf(st).filter(a => (S.done[st.id] || {})[a.k]).length;
const stageVars = st => st ? `--c:${st.color};--cd:${st.dark};--cl:${st.light};--ct:${st.ct}` : '';
function markDone(st, key) {
  S.done[st.id] = S.done[st.id] || {};
  S.done[st.id][key] = 1; save();
  if (doneCount(st) === activitiesOf(st).length && !S.stageDone[st.id]) {
    S.stageDone[st.id] = 1; save();
    setTimeout(() => { addXP(30); unlock('st_' + st.id); burst(); if (STAGES.every(s => S.stageDone[s.id])) unlock('all'); }, 300);
  }
}

/* ============ 5) ATIVIDADES ============ */
const CHEERS = ['Isso aí!', 'Mandou bem!', 'Golaço!', 'Perfeito!', 'Craque!'];
const OOPS = ['Quase!', 'Ops!', 'Na trave!', 'Bora de novo!'];
const TAGS = { mc: 'Escolha a resposta', tf: 'Verdadeiro ou falso', tap: 'Toque na resposta' };

/* ---- série de perguntas (quiz, V/F, jogos, revisão, desafio) ---- */
function runSet(o) {
  const { title, qs, st = null, key = null, review = false } = o;
  const back = o.back || (() => st ? showStage(st.id) : showHome());
  const queue = qs.map(q => ({ q, retry: false }));
  const total = qs.length;
  let idx = 0, correct = 0, xpGain = 0, locked = false; const wrongIds = [];
  combo = 0;

  const root = app();
  root.innerHTML = `<section class="run" style="${stageVars(st)}">
    <div class="run-top"><button class="x" aria-label="Sair">✕</button><div class="bar"><i></i></div><span class="combo">🔥 <b>0</b></span></div>
    <h2 class="run-title">${title}</h2><div id="qbox"></div><div class="fb" id="fb" hidden></div></section>`;
  $('.x', root).onclick = back;
  const box = $('#qbox'), fb = $('#fb');

  function next() { if (idx >= queue.length) return finish(); render(queue[idx]); }

  function render(item) {
    locked = false; fb.hidden = true; fb.className = 'fb';
    $('.bar i', root).style.width = (idx / queue.length * 100) + '%';
    $('.combo b', root).textContent = combo;
    const q = item.q;
    let h = `<div class="q card pop"><span class="qtag">${item.retry ? '🔁 Tente de novo' : TAGS[q.type]}</span>`;
    if (q.v) h += `<div class="qvis">${q.v}</div>`;
    h += `<h3 class="qtext">${q.q}</h3>`;
    if (q.type === 'mc') {
      const order = q.keep ? q.o.map((_, i) => i) : shuffle(q.o.map((_, i) => i));
      h += `<div class="opts ${q.vopts ? 'vopts' : ''}">${order.map(i => `<button class="opt" data-i="${i}">${q.o[i]}</button>`).join('')}</div>`;
    } else if (q.type === 'tf') {
      h += `<div class="opts tfo"><button class="opt" data-v="1">✔ Verdadeiro</button><button class="opt" data-v="0">✘ Falso</button></div>`;
    }
    box.innerHTML = h + '</div>';
    const card = $('.q', box);

    if (q.type === 'mc') {
      const right = q.a || 0;
      $$('.opt', box).forEach(b => b.onclick = () => {
        if (locked) return;
        const ok = +b.dataset.i === right;
        $$('.opt', box).forEach(x => { x.disabled = true; if (+x.dataset.i === right) x.classList.add('correct'); else if (x !== b) x.classList.add('dim'); });
        if (!ok) b.classList.add('wrong');
        answer(ok, item, q.vopts ? 'A resposta certa ficou destacada.' : `Resposta certa: <b>${q.o[right]}</b>`, b);
      });
    } else if (q.type === 'tf') {
      $$('.opt', box).forEach(b => b.onclick = () => {
        if (locked) return;
        const ok = (b.dataset.v === '1') === q.a;
        $$('.opt', box).forEach(x => { x.disabled = true; if ((x.dataset.v === '1') === q.a) x.classList.add('correct'); else if (x !== b) x.classList.add('dim'); });
        if (!ok) b.classList.add('wrong');
        answer(ok, item, `Era <b>${q.a ? 'verdadeiro' : 'falso'}</b>.`, b);
      });
    } else {
      const answers = [].concat(q.a);
      card.onclick = e => {
        const z = e.target.closest('[data-z]');
        if (!z || locked) return;
        const ok = answers.includes(z.dataset.z);
        $$('[data-z]', card).forEach(el => { if (answers.includes(el.dataset.z)) el.classList.add('z-ok'); });
        if (!ok) z.classList.add('z-bad');
        const f = $('.foot', card); if (f) f.classList.add('show');
        answer(ok, item, `Resposta: <b>${q.label}</b>`, z);
      };
    }
  }

  function answer(ok, item, detail, anchor) {
    locked = true;
    const q = item.q; let xp = 0;
    if (ok) {
      combo++; unlock('first'); if (combo >= 5) unlock('combo5'); if (combo >= 10) unlock('combo10');
      if (!item.retry) {
        correct++;
        xp = S.got[q.id] ? 2 : (q.type === 'tf' ? 5 : 10); S.got[q.id] = 1;
        if (S.wrong[q.id]) { delete S.wrong[q.id]; if (review) { S.cleared++; if (S.cleared >= 5) unlock('review5'); } }
      } else { xp = 3; if (review && S.wrong[q.id]) { delete S.wrong[q.id]; S.cleared++; if (S.cleared >= 5) unlock('review5'); } }
    } else {
      combo = 0;
      if (!item.retry) { wrongIds.push(q.id); S.wrong[q.id] = 1; queue.push({ q, retry: true }); }
      else if (!S.wrong[q.id]) S.wrong[q.id] = 1;
    }
    save();
    if (xp) { xpGain += xp; addXP(xp, anchor); }
    $('.combo b', root).textContent = combo;
    const last = idx === queue.length - 1;
    fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.hidden = false;
    fb.innerHTML = `<div class="fb-in"><div class="fb-ic">${ok ? '✔️' : '✖️'}</div><div class="fb-tx"><b>${ok ? rnd(CHEERS) : rnd(OOPS)}</b><div>${ok ? '' : detail + '<br>'}${q.e || ''}</div></div><button class="btn" id="go">${last ? 'Ver resultado' : 'Continuar'}</button></div>`;
    $('#go').focus();
    $('#go').onclick = () => { idx++; next(); };
  }

  function finish() {
    const pct = Math.round(100 * correct / total);
    if (st && key && !review && pct >= 70) markDone(st, key);
    if (!wrongIds.length && total >= 4) unlock('perfect');
    if (o.onFinish) o.onFinish(pct);
    if (pct >= 90) burst();
    const stars = pct >= 90 ? '⭐⭐⭐' : pct >= 70 ? '⭐⭐☆' : pct >= 40 ? '⭐☆☆' : '☆☆☆';
    const msg = pct >= 90 ? 'Arrasou!' : pct >= 70 ? 'Muito bem!' : pct >= 40 ? 'Está no caminho!' : 'Vamos treinar mais um pouco!';
    root.innerHTML = `<section class="run" style="${stageVars(st)}"><div class="card res"><div class="trophy">${pct >= 70 ? '🏆' : '💪'}</div><div class="stars">${stars}</div><h2>${msg}</h2>
      <p>Você acertou <b>${correct}</b> de <b>${total}</b> de primeira (${pct}%).</p><div class="xpg">⭐ +${xpGain} XP</div>
      ${wrongIds.length ? `<p><small>${wrongIds.length} pergunta(s) foram para a <b>Revisão</b>.</small></p>` : ''}
      ${pct < 70 && !review && key ? '<p><small>Acerte 70% para marcar esta atividade como concluída.</small></p>' : ''}
      <div class="row"><button class="btn ghost" id="again">🔄 Jogar de novo</button><button class="btn" id="done">${o.after ? 'Continuar' : 'Voltar'}</button></div></div></section>`;
    $('#again').onclick = () => runSet({ ...o, qs: shuffle(o.again ? o.again() : qs) });
    $('#done').onclick = o.after || back;
  }
  next();
}

/* ---- flashcards ---- */
function runCards(cards, o = {}) {
  const { st = null, key = null, review = false } = o;
  const back = o.back || (() => st ? showStage(st.id) : showHome());
  const queue = shuffle(cards).map(c => ({ c, retry: false }));
  let idx = 0, knew = 0, xpGain = 0; const again = [];
  const root = app();

  function badge(s) { return (s.includes('P') ? '<span class="badge p">📋 Quadro</span>' : '') + (s.includes('C') ? '<span class="badge c">💡 Complemento</span>' : ''); }
  function draw() {
    if (idx >= queue.length) return end();
    const { c } = queue[idx];
    root.innerHTML = `<section class="run" style="${stageVars(st)}">
      <div class="run-top"><button class="x" aria-label="Sair">✕</button><div class="bar"><i style="width:${idx / queue.length * 100}%"></i></div><span class="step">${idx + 1}/${queue.length}</span></div>
      <h2 class="run-title">${review ? 'Revisão · ' : ''}Flashcards</h2>
      <div class="fc" id="fc" tabindex="0" role="button" aria-label="Virar cartão"><div class="fc-in">
        <div class="face front card"><span class="src"></span>${c.f}<span class="hint">toque para virar 🔄</span></div>
        <div class="face back card"><span class="src">${badge(c.s)}</span>${c.b}</div></div></div>
      <div class="fc-act" id="act" style="visibility:hidden"><button class="btn red" id="rev">🔁 Preciso rever</button><button class="btn green" id="ok">✔ Já sei</button></div></section>`;
    $('.x', root).onclick = back;
    const fc = $('#fc');
    const flip = () => { fc.classList.toggle('flip'); $('#act').style.visibility = 'visible'; };
    fc.onclick = flip; fc.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
    $('#ok').onclick = () => { knew++; delete S.cardsRev[c.id]; if (!S.got[c.id]) { S.got[c.id] = 1; xpGain += 2; addXP(2, $('#ok')); } else save(); if (review) { S.cleared++; if (S.cleared >= 5) unlock('review5'); } idx++; draw(); };
    $('#rev').onclick = () => { S.cardsRev[c.id] = 1; save(); if (!queue[idx].retry) queue.push({ c, retry: true }); idx++; draw(); };
  }
  function end() {
    if (st && key && !review) markDone(st, key);
    root.innerHTML = `<section class="run" style="${stageVars(st)}"><div class="card res"><div class="trophy">🃏</div><h2>Cartões concluídos!</h2>
      <p>Você marcou <b>${knew}</b> como "já sei".</p><div class="xpg">⭐ +${xpGain} XP</div>
      <p><small>Os que você marcou "preciso rever" ficam na <b>Revisão</b>.</small></p>
      <div class="row"><button class="btn ghost" id="again">🔄 De novo</button><button class="btn" id="done">${o.after ? 'Continuar' : 'Voltar'}</button></div></div></section>`;
    $('#again').onclick = () => runCards(cards, o); $('#done').onclick = o.after || back;
  }
  draw();
}

/* ---- associar pares ---- */
function runMatch(st) {
  const pairs = st.pairs;
  let errors = 0, matched = 0, selL = null, selR = null;
  const root = app();
  const L = shuffle(pairs.map((p, i) => ({ i, h: p.l }))), R = shuffle(pairs.map((p, i) => ({ i, h: p.r })));
  root.innerHTML = `<section class="run" style="${stageVars(st)}" id="mt">
    <div class="run-top"><button class="x" aria-label="Sair">✕</button><div class="bar"><i></i></div></div>
    <h2 class="run-title">Associar</h2>
    <div class="mt-info"><span>Toque num item da esquerda e no par da direita</span><span id="er">❌ 0</span></div>
    <div class="mt"><div class="mt-col" id="cl">${L.map(x => `<button class="mi" data-i="${x.i}">${x.h}</button>`).join('')}</div>
    <div class="mt-col" id="cr">${R.map(x => `<button class="mi" data-i="${x.i}">${x.h}</button>`).join('')}</div></div></section>`;
  $('.x', root).onclick = () => showStage(st.id);
  const pick = (side, b) => {
    if (side === 'L') { if (selL) selL.classList.remove('sel'); selL = b; } else { if (selR) selR.classList.remove('sel'); selR = b; }
    b.classList.add('sel');
    if (selL && selR) {
      const l = selL, r = selR; selL = selR = null;
      if (l.dataset.i === r.dataset.i) {
        l.className = r.className = 'mi ok'; matched++;
        $('.bar i', root).style.width = (matched / pairs.length * 100) + '%';
        if (matched === pairs.length) setTimeout(end, 500);
      } else {
        errors++; $('#er').textContent = '❌ ' + errors; combo = 0;
        const card = pairs[+l.dataset.i].card; S.cardsRev[card.id] = 1; save();
        l.className = r.className = 'mi no';
        setTimeout(() => { l.className = r.className = 'mi'; }, 450);
      }
    }
  };
  $$('#cl .mi').forEach(b => b.onclick = () => pick('L', b));
  $$('#cr .mi').forEach(b => b.onclick = () => pick('R', b));
  function end() {
    markDone(st, 'match');
    const xp = Math.max(5, 20 - 3 * errors); addXP(xp);
    if (!errors) { unlock('perfect'); burst(); }
    root.innerHTML = `<section class="run" style="${stageVars(st)}"><div class="card res"><div class="trophy">🔗</div><h2>Tudo associado!</h2>
      <p>${errors ? `Você errou <b>${errors}</b> vez(es). Os pares errados foram para a <b>Revisão</b>.` : 'Sem nenhum erro. Incrível!'}</p><div class="xpg">⭐ +${xp} XP</div>
      <div class="row"><button class="btn ghost" id="again">🔄 De novo</button><button class="btn" id="done">Voltar</button></div></div></section>`;
    $('#again').onclick = () => runMatch(st); $('#done').onclick = () => showStage(st.id);
  }
}

/* ---- aprender (cartões ilustrados) ---- */
function runLearn(st) {
  let i = 0; const cards = st.learn, root = app();
  const draw = () => {
    const c = cards[i], last = i === cards.length - 1;
    root.innerHTML = `<section class="run" style="${stageVars(st)}">
      <div class="run-top"><button class="x" aria-label="Sair">✕</button><div class="bar"><i style="width:${i / cards.length * 100}%"></i></div><span class="step">${i + 1}/${cards.length}</span></div>
      <h2 class="run-title">${st.emoji} ${st.title}</h2>
      <article class="learn card pop"><div class="lv">${c.v || `<div class="big-emoji">${c.i}</div>`}</div><h2>${c.t}</h2>
        ${c.p ? `<div class="note p"><span class="badge p">📋 Quadro</span>${c.p}</div>` : ''}
        ${c.c ? `<div class="note c"><span class="badge c">💡 Complemento</span>${c.c}</div>` : ''}
        ${c.n ? `<div class="note n"><span class="badge n">🔎 Leitura</span>${c.n}</div>` : ''}</article>
      <div class="nav"><button class="btn ghost" id="pv" ${i ? '' : 'disabled'}>◀ Voltar</button><button class="btn" id="nx">${last ? 'Concluir ✔' : 'Próximo ▶'}</button></div></section>`;
    $('.x', root).onclick = () => showStage(st.id);
    $('#pv').onclick = () => { i--; draw(); };
    $('#nx').onclick = () => { if (last) { if (!(S.done[st.id] || {}).learn) addXP(10, $('#nx')); markDone(st, 'learn'); showStage(st.id); } else { i++; draw(); } };
    const sec = $('[data-sec]', root);
    if (sec) sec.onclick = () => {
      const t = $('.timer', root), n = $('[data-tn]', root); t.classList.remove('go'); void t.offsetWidth; t.classList.add('go');
      let s = 4; n.textContent = s; const iv = setInterval(() => { s--; n.textContent = s > 0 ? s : '⏰'; if (s <= 0) clearInterval(iv); }, 1000);
    };
  };
  draw();
}

/* ---- iniciar uma atividade ---- */
function launch(st, key) {
  if (key === 'learn') return runLearn(st);
  if (key === 'cards') return runCards(st.cards, { st, key });
  if (key === 'match') return runMatch(st);
  if (key === 'tf') return runSet({ title: 'Verdadeiro ou falso', qs: shuffle(st.tf), st, key });
  if (key === 'quiz') return runSet({ title: 'Quiz rápido', qs: shuffle(st.quiz), st, key });
  const g = st.games.find(x => 'g_' + x.key === key);
  return runSet({ title: g.label, qs: shuffle(g.qs), st, key });
}

/* ============ 6) TELAS ============ */
function showHome() {
  const total = STAGES.reduce((n, s) => n + activitiesOf(s).length, 0), done = STAGES.reduce((n, s) => n + doneCount(s), 0);
  const pct = Math.round(100 * done / total), nRev = Object.keys(S.wrong).length + Object.keys(S.cardsRev).length;
  const card = s => { const a = activitiesOf(s).length, d = doneCount(s);
    return `<button class="stage-card ${d === a ? 'complete' : ''}" data-st="${s.id}" style="${stageVars(s)}"><span class="nn">${s.n}</span><span class="em">${s.emoji}</span>${d === a ? '<span class="tick">✅</span>' : ''}
      <h3>${s.title}</h3><p>${s.sub}</p><div class="pbar"><i style="width:${d / a * 100}%"></i></div><div class="pmeta"><span>${d}/${a} atividades</span><span>${Math.round(d / a * 100)}%</span></div></button>`; };
  app().innerHTML = `
  <section class="card hero"><div class="hero-txt"><h1>Bora dominar o futsal! ⚽</h1><p>Estude em partidas rápidas: toque, associe, acerte e ganhe XP.</p>
    <div class="meter"><div class="meter-bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div></div>
    <button class="btn big" id="go">▶ ${done ? 'Continuar' : 'Começar'}</button></section>
  <h2 class="sec">Trilha de estudos</h2><div class="grid">${STAGES.map(card).join('')}</div>
  <h2 class="sec">Treino extra</h2>
  <div class="grid extra">
    <button class="stage-card" id="rv"><span class="em">🧠</span><h3>Revisão dos erros ${nRev ? `<span class="badge-n">${nRev}</span>` : ''}</h3><p>Refaça só o que você errou ou marcou "preciso rever".</p></button>
    <button class="stage-card" id="fn"><span class="em">🏁</span><h3>Desafio final</h3><p>10 perguntas misturadas de todas as etapas.</p></button>
    <button class="stage-card" id="bd"><span class="em">📋</span><h3>Conferir o quadro</h3><p>Veja tudo do quadro do professor e onde estudar cada item.</p></button>
  </div>
  <h2 class="sec">Conquistas</h2>
  <div class="ach-row">${Object.entries(ACH).map(([k, [ic, n, d]]) => `<div class="ach ${S.ach[k] ? 'on' : ''}"><div class="ic">${ic}</div><b>${n}</b><small>${d}</small></div>`).join('')}</div>
  <p class="foot-note">Seu progresso fica salvo neste navegador. <button id="reset">Zerar progresso</button></p>`;
  $$('.stage-card[data-st]').forEach(b => b.onclick = () => showStage(b.dataset.st));
  $('#go').onclick = () => showStage((STAGES.find(s => doneCount(s) < activitiesOf(s).length) || STAGES[0]).id);
  $('#rv').onclick = showReview; $('#fn').onclick = runFinal; $('#bd').onclick = showBoard;
  $('#reset').onclick = () => { if (confirm('Zerar XP, conquistas e erros?')) { S = blank(); save(); updateHeader(); showHome(); } };
  scrollTo(0, 0);
}

function showStage(id) {
  const st = STAGE[id], acts = activitiesOf(st), d = doneCount(st);
  const nextK = (acts.find(a => !(S.done[id] || {})[a.k]) || {}).k;
  app().innerHTML = `<div class="crumb"><button class="back" id="bk">← Início</button></div>
  <section class="card st-hero" style="${stageVars(st)}"><div class="em">${st.emoji}</div><div style="flex:1"><h2>${st.n}. ${st.title}</h2><p>${st.sub}</p>
    <div class="pbar"><i style="width:${d / acts.length * 100}%"></i></div><div class="pmeta" style="color:inherit"><span>${d}/${acts.length} atividades</span></div></div></section>
  <div class="acts" style="${stageVars(st)}">${acts.map((a, n) => { const dn = (S.done[id] || {})[a.k]; return `<button class="act ${dn ? 'done' : ''} ${a.k === nextK ? 'next' : ''}" data-k="${a.k}"><span class="ord">${n + 1}</span><span class="ai">${a.i}</span><b>${a.l}</b><small>${a.d}</small><span class="st">${dn ? '✅' : ''}</span></button>`; }).join('')}</div>`;
  $('#bk').onclick = showHome;
  $$('.act').forEach(b => b.onclick = () => launch(st, b.dataset.k));
  scrollTo(0, 0);
}

function reviewItems(stageId) {
  const qs = [], cs = [];
  Object.keys(S.wrong).forEach(id => { const r = REG[id]; if (r && r.kind === 'q' && (!stageId || r.stage === stageId)) qs.push(r.q); });
  Object.keys(S.cardsRev).forEach(id => { const r = REG[id]; if (r && r.kind === 'card' && (!stageId || r.stage === stageId)) cs.push(r.c); });
  return { qs, cs };
}
function startReview(stageId) {
  const { qs, cs } = reviewItems(stageId);
  const afterQ = () => cs.length ? runCards(cs, { review: true, back: showReview, after: showReview }) : showReview();
  if (qs.length) runSet({ title: 'Revisão dos erros', qs: shuffle(qs), review: true, back: showReview, after: afterQ, again: () => reviewItems(stageId).qs });
  else afterQ();
}
function showReview() {
  const rows = STAGES.map(s => { const { qs, cs } = reviewItems(s.id); return { s, n: qs.length + cs.length }; }).filter(r => r.n);
  app().innerHTML = `<div class="crumb"><button class="back" id="bk">← Início</button></div><h2 class="sec" style="margin-top:6px">🧠 Revisão dos erros</h2>` +
    (rows.length ? rows.map(r => `<div class="card rv" style="${stageVars(r.s)}"><span class="em">${r.s.emoji}</span><div class="grow"><b>${r.s.title}</b><br><small>${r.n} item(ns) para rever</small></div><button class="btn" data-r="${r.s.id}">Revisar</button></div>`).join('') +
      `<div style="text-align:center;margin-top:14px"><button class="btn big green" id="all">Revisar tudo</button></div>`
      : `<div class="card empty"><div class="big-emoji">🎉</div><h2>Nada para revisar!</h2><p>Quando você errar algo ou marcar "preciso rever", aparece aqui.</p></div>`);
  $('#bk').onclick = showHome;
  $$('[data-r]').forEach(b => b.onclick = () => startReview(b.dataset.r));
  const all = $('#all'); if (all) all.onclick = () => startReview(null);
  scrollTo(0, 0);
}

function runFinal() {
  const pool = Object.values(REG).filter(r => r.kind === 'q').map(r => r.q);
  runSet({ title: 'Desafio final', qs: pickN(pool, 10), onFinish: pct => { if (pct >= 80) unlock('final'); }, again: () => pickN(pool, 10) });
}

function showBoard() {
  const stagesDone = id => id && (S.done[id] || {}).learn;
  app().innerHTML = `<div class="crumb"><button class="back" id="bk">← Início</button></div><h2 class="sec" style="margin-top:6px">📋 Conferir o quadro do professor</h2>
  <p>Tudo o que dá para ler no quadro está aqui. Toque num item para ir à etapa. ✔ = você já passou pelo "Aprender" dessa etapa.</p>
  <div class="legend"><span class="badge p">📋 Quadro</span> escrito pelo professor <span class="badge c">💡 Complemento</span> explicação extra <span class="badge n">🔎 Leitura</span> dúvida na foto</div>
  <div class="board">${BOARD.map(c => `<div class="card bc"><h3>${c.col}</h3>${c.secs.map(s => `<div class="bsec">${s.t}</div>${s.items.map(([t, id]) => id ?
    `<button class="bi" data-st="${id}"><span class="v">${stagesDone(id) ? '✔' : '•'}</span>${t}<span class="go">${STAGE[id].emoji} ${STAGE[id].title}</span></button>` :
    `<div class="bi warn">${t}</div>`).join('')}`).join('')}</div>`).join('')}</div>`;
  $('#bk').onclick = showHome;
  $$('.bi[data-st]').forEach(b => b.onclick = () => showStage(b.dataset.st));
  scrollTo(0, 0);
}

/* ---- início ---- */
$('#logo').onclick = showHome;
updateHeader();
showHome();
