// Original pixel art for TRI, drawn in code (no external assets).
export const T = 16;

const P = {
  ink: '#2a2420', top: '#3a3631', topHi: '#4a453e',
  face: '#efe4cf', faceLine: '#dccdb0', base: '#b39a74',
  carpet: '#e4d5bb', carpetDot: '#d6c4a3',
  wood: '#d3a168', woodLine: '#bd8b54', woodDark: '#a97a47',
  tile: '#eee6d6', tileAlt: '#e6dcc8', grout: '#d8ccb5',
  glass: '#a9cfd0', glass2: '#cfe5e2', frame: '#fbf8f1',
  desk: '#f6f0e3', deskEdge: '#d6c9b1', screen: '#4f8f92', mon: '#2b2a28',
  chair: '#d8432f', chairDark: '#ab3324',
  pot: '#c8643b', potDark: '#a24d2a', leaf: '#5f8b4e', leafHi: '#86b066', leafDark: '#476c3a',
  table: '#c8945a', tableEdge: '#a2733f',
  shelf: '#9a6a3e', shelfDark: '#7a5230',
  box: '#d6a468', boxDark: '#b8864c', tape: '#efd6a8',
  teal: '#2c6a73', tealDark: '#22545c', counterTop: '#efe8da',
  fridge: '#e3e9e8', fridgeLine: '#9aa7a6',
  steel: '#b9c2c3', steelDark: '#8d999a', red: '#d8432f',
  cork: '#c99a62', corkFrame: '#8a5a32', paper: '#fbf6ea'
};

const SOLID_WALL = '#WBNLQMEVCY';
export const WALK = '.,=yr';
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }

export function floorKind(x, y) {
  if (y >= 11 && x <= 9) return 'wood';
  if (y >= 11 && x >= 11) return 'tile';
  return 'carpet';
}

function floor(g, kind, tx, ty) {
  if (kind === 'wood') {
    R(g, 0, 0, 16, 16, P.wood);
    for (let y = 3; y < 16; y += 4) R(g, 0, y, 16, 1, P.woodLine);
    const off = (ty % 2) * 6;
    R(g, (3 + off) % 16, 0, 1, 3, P.woodLine); R(g, (11 + off) % 16, 4, 1, 3, P.woodLine);
    R(g, (7 + off) % 16, 8, 1, 3, P.woodLine); R(g, (1 + off) % 16, 12, 1, 3, P.woodLine);
  } else if (kind === 'tile') {
    R(g, 0, 0, 16, 16, (tx + ty) % 2 ? P.tile : P.tileAlt);
    R(g, 0, 0, 16, 1, P.grout); R(g, 0, 0, 1, 16, P.grout);
  } else if (kind === 'epoxy') {
    R(g, 0, 0, 16, 16, '#d9dbd2'); R(g, 0, 15, 16, 1, '#cdd0c5'); R(g, 15, 0, 1, 16, '#cdd0c5');
    R(g, 4 + (tx % 3) * 3, 6, 1, 1, '#c5c9bd'); R(g, 10 - (ty % 2) * 5, 11, 1, 1, '#c5c9bd');
  } else if (kind === 'grass') {
    R(g, 0, 0, 16, 16, '#9cc77f');
    const o = (tx * 5 + ty * 3) % 7;
    R(g, 2 + o, 3, 1, 2, '#86b36a'); R(g, 10 - (o % 4), 9, 1, 2, '#86b36a'); R(g, 5 + (o % 3), 12, 1, 2, '#b2d796'); R(g, 12, 4 + (o % 5), 1, 1, '#b2d796');
  } else if (kind === 'pave') {
    R(g, 0, 0, 16, 16, '#dedbd3'); R(g, 0, 0, 16, 1, '#c9c5bb'); R(g, 0, 0, 1, 16, '#c9c5bb');
    R(g, (ty % 2) * 8, 8, 8, 1, '#c9c5bb'); R(g, 3 + (tx % 3) * 3, 4, 1, 1, '#d0ccc3');
  } else if (kind === 'deck') {
    R(g, 0, 0, 16, 16, '#cf9f68');
    for (let x = 3; x < 16; x += 4) R(g, x, 0, 1, 16, '#b8874f');
    R(g, 1, (tx * 5 + ty) % 16, 1, 1, '#a9793f'); R(g, 9, (tx * 3 + ty * 7) % 16, 1, 1, '#a9793f');
  } else if (kind === 'soft') {
    R(g, 0, 0, 16, 16, '#c9d6c6'); R(g, 3 + (ty % 2) * 5, 4, 2, 1, '#bccab8'); R(g, 9 - (tx % 2) * 4, 11, 2, 1, '#bccab8');
  } else {
    R(g, 0, 0, 16, 16, P.carpet);
    R(g, 3 + (ty % 2) * 4, 5, 1, 1, P.carpetDot); R(g, 11 - (tx % 2) * 3, 12, 1, 1, P.carpetDot);
  }
}

function wallFace(g) {
  R(g, 0, 0, 16, 16, P.face);
  R(g, 0, 12, 16, 1, P.faceLine);
  R(g, 0, 13, 16, 3, P.base);
}

export function drawTile(g, ch, tx, ty, map, floorFn = floorKind) {
  g.save(); g.translate(tx * T, ty * T);
  const below = (map[ty + 1] || '')[tx];
  switch (ch) {
    case '#':
      if (below && !SOLID_WALL.includes(below)) wallFace(g);
      else { R(g, 0, 0, 16, 16, P.top); R(g, 0, 15, 16, 1, P.topHi); }
      break;
    case 'W':
      wallFace(g);
      R(g, 1, 2, 14, 10, P.frame);
      R(g, 2, 3, 12, 8, P.glass); R(g, 2, 3, 12, 3, P.glass2);
      R(g, 7, 3, 2, 8, P.frame);
      R(g, 3, 9, 1, 1, P.glass2); R(g, 10, 4, 2, 1, '#e8f4f2');
      break;
    case 'B':
      wallFace(g);
      R(g, 0, 2, 16, 10, '#7d7a75'); R(g, 0, 3, 16, 8, '#fbfbf6');
      R(g, 2, 5, 7, 1, P.red); R(g, 2, 7, 10, 1, P.teal); R(g, 2, 9, 5, 1, '#555');
      R(g, 0, 11, 16, 1, '#9a968f');
      break;
    case 'N':
      wallFace(g);
      R(g, 1, 2, 14, 10, P.corkFrame); R(g, 2, 3, 12, 8, P.cork);
      R(g, 3, 4, 4, 4, P.paper); R(g, 8, 5, 4, 5, '#f3c7b8'); R(g, 4, 8, 4, 2, '#bfe0dc');
      R(g, 4, 4, 1, 1, P.red); R(g, 9, 5, 1, 1, P.teal);
      break;
    case 'L':
      R(g, 0, 0, 16, 16, P.steelDark); R(g, 1, 1, 14, 15, P.steel);
      R(g, 7, 1, 2, 15, P.steelDark); R(g, 2, 2, 1, 12, '#d6dcdc');
      R(g, 6, 0, 4, 1, P.red);
      break;
    case 's': {
      const sky = ['#7fbde8', '#9fd0f0', '#bfe0f5'][Math.min(2, ty)] || '#bfe0f5';
      R(g, 0, 0, 16, 16, sky);
      if (ty === 0 && tx === 24) { R(g, 4, 4, 9, 9, '#fff3b0'); R(g, 5, 3, 7, 11, '#fff3b0'); R(g, 6, 5, 5, 5, '#fff8d6'); }
      const k = (tx * 7 + ty * 13) % 17;
      if (k < 3) { R(g, 2, 6 + k, 12, 4, '#ffffff'); R(g, 5, 4 + k, 7, 3, '#ffffff'); R(g, 3, 9 + k, 10, 1, '#e3f1fa'); }
      else if (k === 9) { R(g, 0, 10, 9, 3, '#f4fafd'); R(g, 3, 8, 4, 2, '#f4fafd'); }
      break;
    }
    case 'I': {
      if (ty <= 3) {
        R(g, 0, 0, 16, 8, '#bfe0f5'); R(g, 0, 8, 16, 8, '#cfd7d4');
        R(g, 0, 3, 16, 10, 'rgba(180,220,235,.55)'); R(g, 0, 3, 16, 2, '#8d999a'); R(g, 0, 3, 16, 1, '#dfe6e6');
        R(g, 0, 5, 1, 8, '#8d999a'); R(g, 2, 6, 1, 5, '#eef8fb');
        R(g, 0, 13, 16, 3, '#9aa7a6');
      } else {
        R(g, 0, 0, 16, 16, '#bfe0f5');
        const ix = tx === 0 ? 11 : 2;
        R(g, ix, 0, 3, 16, 'rgba(180,220,235,.75)'); R(g, tx === 0 ? 14 : 1, 0, 1, 16, '#8d999a');
      }
      break;
    }
    case 'Q':
      R(g, 0, 0, 16, 16, '#9fb7a7'); R(g, 0, 13, 16, 3, '#6f8b7a');
      for (let i = 0; i < 4; i++) { R(g, i * 4, 1, 3, 11, i % 2 ? '#86a493' : '#b3c8b8'); R(g, i * 4, 1, 3, 1, '#c9dacd'); }
      break;
    case 'M':
      wallFace(g);
      R(g, 0, 2, 16, 10, '#2a2420'); R(g, 1, 3, 14, 8, '#fbf8f1');
      R(g, 2, 4, 3, 3, '#bfe0dc'); R(g, 7, 4, 3, 3, '#f3c7b8'); R(g, 12, 4, 2, 3, '#f1dc9a');
      R(g, 5, 5, 2, 1, P.red); R(g, 10, 5, 2, 1, P.red); R(g, 2, 8, 12, 1, '#999'); R(g, 2, 9, 8, 1, '#bbb');
      break;
    case 'E':
      wallFace(g);
      R(g, 7, 2, 2, 2, '#7d7a75'); R(g, 4, 4, 8, 2, '#2a2420');
      R(g, 3, 5, 3, 5, P.red); R(g, 10, 5, 3, 5, P.red); R(g, 4, 6, 1, 3, '#f08a7a'); R(g, 11, 6, 1, 3, '#f08a7a');
      break;
    case 'V':
      wallFace(g);
      R(g, 5, 3, 6, 7, '#f8f8f4'); R(g, 5, 3, 6, 1, '#999'); R(g, 6, 4, 4, 4, P.red); R(g, 7, 5, 2, 2, '#ffb3a6');
      R(g, 3, 5, 1, 1, '#f3d36b'); R(g, 12, 5, 1, 1, '#f3d36b'); R(g, 3, 8, 1, 1, '#f3d36b'); R(g, 12, 8, 1, 1, '#f3d36b');
      break;
    case 'C':
      wallFace(g);
      R(g, 5, 6, 6, 5, '#2a2420'); R(g, 6, 7, 4, 2, '#4f8f92'); R(g, 7, 9, 2, 1, '#5fd38a');
      break;
    case 'Y':
      wallFace(g);
      R(g, 1, 1, 14, 12, '#8d999a'); R(g, 2, 2, 12, 11, '#dfe6e6'); R(g, 8, 2, 1, 11, '#b9c2c3');
      R(g, 3, 4, 4, 4, '#2f6fb3'); R(g, 4, 5, 1, 1, '#fff'); R(g, 4, 6, 2, 1, '#fff'); R(g, 5, 7, 1, 1, '#fff');
      R(g, 10, 6, 2, 3, '#7d7a75');
      break;
    default: {
      floor(g, floorFn(tx, ty), tx, ty);
      if (ch === 'y') {
        const row = map[ty] || '', h = row[tx - 1] === 'y' || row[tx + 1] === 'y', v = (map[ty - 1] || '')[tx] === 'y' || (map[ty + 1] || '')[tx] === 'y';
        R(g, 3, 0, 10, 16, '#e8b92f'); if (h) R(g, 0, 3, 16, 10, '#e8b92f');
        if (h && v) { for (let y = 4; y < 13; y += 3) for (let x = 4; x < 13; x += 3) R(g, x, y, 2, 2, '#f6d66a'); }
        else if (h) { for (let x = 1; x < 16; x += 4) R(g, x, 5, 2, 6, '#f6d66a'); }
        else { for (let y = 1; y < 16; y += 4) R(g, 5, y, 6, 2, '#f6d66a'); }
      } else if (ch === 'r') {
        R(g, 1, 0, 14, 16, '#c9ccc1'); for (let y = 1; y < 16; y += 3) R(g, 2, y, 12, 1, '#b5b9ac');
        R(g, 7, 4, 2, 6, '#e8b92f'); R(g, 6, 9, 4, 1, '#e8b92f'); R(g, 7, 10, 2, 1, '#e8b92f');
      } else if (ch === 'H') {
        R(g, 6, 0, 4, 16, '#8d999a'); R(g, 7, 0, 1, 16, '#dfe6e6'); R(g, 5, 2, 6, 2, '#6f7a7b'); R(g, 5, 12, 6, 2, '#6f7a7b');
      } else if (ch === 'n') {
        R(g, 0, 3, 16, 10, '#3a3631'); R(g, 0, 4, 16, 8, '#5a554d');
        for (let x = 1; x < 16; x += 3) R(g, x, 4, 1, 8, '#6d675e');
        R(g, 0, 12, 16, 2, '#2a2420');
        if (tx % 3 === 0) { R(g, 3, 1, 9, 8, P.box); R(g, 3, 7, 9, 2, P.boxDark); R(g, 7, 1, 1, 8, P.tape); }
      } else if (ch === 'm') {
        R(g, 1, 1, 14, 14, '#2a2420'); R(g, 2, 2, 12, 12, P.teal); R(g, 2, 2, 12, 2, '#3d8a94');
        R(g, 4, 6, 8, 4, '#1f3f44'); R(g, 5, 7, 2, 1, '#5fd38a'); R(g, 8, 7, 2, 1, P.red); R(g, 5, 11, 6, 1, '#1f3f44');
      } else if (ch === 'U') {
        R(g, 0, 3, 16, 4, '#d7a56b'); R(g, 0, 6, 16, 1, '#b4844f');
        R(g, 1, 7, 1, 8, '#6f7a7b'); R(g, 14, 7, 1, 8, '#6f7a7b'); R(g, 1, 11, 14, 1, '#8d999a');
        R(g, 3, 1, 4, 2, '#7d7a75'); R(g, 10, 2, 3, 1, P.red);
        if (tx % 2) { R(g, 6, 8, 4, 4, '#2f6fb3'); R(g, 7, 9, 1, 1, '#fff'); R(g, 7, 10, 2, 1, '#fff'); }
      } else if (ch === 'A') {
        R(g, 0, 4, 16, 6, P.desk); R(g, 0, 9, 16, 1, P.deskEdge);
        R(g, 6, 10, 4, 5, '#8d999a'); R(g, 3, 14, 10, 2, '#6f7a7b');
        R(g, 4, 0, 8, 5, P.mon); R(g, 5, 1, 6, 3, P.screen);
        R(g, 13, 6, 2, 1, '#5fd38a'); R(g, 13, 8, 2, 1, '#e8b92f');
      } else if (ch === 'Z') {
        R(g, 1, 6, 14, 9, '#8a5a32'); R(g, 1, 6, 14, 2, '#a87444'); R(g, 2, 13, 12, 1, '#6f4826');
        R(g, 2, 2, 12, 6, '#5f8b4e'); R(g, 3, 1, 4, 3, '#6f9d5c'); R(g, 9, 0, 4, 4, '#6f9d5c');
        R(g, 4, 2, 1, 1, '#9b7fd1'); R(g, 7, 3, 1, 1, '#b79be3'); R(g, 11, 1, 1, 1, '#9b7fd1'); R(g, 12, 4, 1, 1, '#f3d36b'); R(g, 5, 5, 1, 1, '#b79be3');
      } else if (ch === 'e') {
        R(g, 1, 6, 14, 2, '#b8874f'); R(g, 1, 9, 14, 2, '#c99a62'); R(g, 1, 12, 14, 1, '#a9793f');
        R(g, 0, 5, 2, 9, '#3a3631'); R(g, 14, 5, 2, 9, '#3a3631'); R(g, 0, 5, 3, 1, '#4a453e'); R(g, 13, 5, 3, 1, '#4a453e');
        R(g, 2, 13, 1, 3, '#3a3631'); R(g, 13, 13, 1, 3, '#3a3631');
      } else if (ch === 'O') {
        R(g, 0, 1, 16, 3, '#b8874f'); R(g, 0, 4, 16, 8, '#d7a56b'); R(g, 0, 11, 16, 1, '#b4844f');
        R(g, 2, 12, 1, 4, '#6f7a7b'); R(g, 13, 12, 1, 4, '#6f7a7b');
        R(g, 6, 6, 4, 4, '#2f6fb3'); R(g, 7, 7, 1, 1, '#fff'); R(g, 7, 8, 2, 1, '#fff'); R(g, 8, 9, 1, 1, '#fff');
      } else if (ch === 'k' || ch === 'G' || ch === 'J') {
        const low = ch === 'k';
        R(g, 0, low ? 6 : 2, 16, low ? 3 : 5, P.counterTop); R(g, 0, low ? 9 : 7, 16, low ? 7 : 9, P.teal); R(g, 0, low ? 9 : 7, 16, 1, P.tealDark);
        if (low) { R(g, 6, 11, 4, 4, '#2f6fb3'); R(g, 7, 12, 1, 1, '#fff'); R(g, 7, 13, 2, 1, '#fff'); }
        if (ch === 'G') { R(g, 3, 0, 10, 6, '#1f1d1a'); R(g, 4, 1, 8, 4, '#fbf8f1'); R(g, 5, 2, 3, 1, '#1f1d1a'); R(g, 9, 2, 1, 1, '#888'); R(g, 10, 3, 1, 1, '#888'); R(g, 9, 4, 1, 1, '#888'); }
        if (ch === 'J') { R(g, 4, 0, 8, 6, '#2f6fb3'); R(g, 6, 1, 3, 4, '#fff'); R(g, 7, 2, 1, 2, '#2f6fb3'); R(g, 10, 2, 1, 2, '#fff'); }
      } else if (ch === 'b') {
        R(g, 2, 6, 12, 8, '#7a9a68'); R(g, 3, 5, 10, 2, '#8fb07c'); R(g, 1, 9, 14, 4, '#6a8a59'); R(g, 4, 7, 4, 2, '#a3c290');
      }
      if (ch === 'D') {
        R(g, 0, 5, 16, 9, P.desk); R(g, 0, 12, 16, 2, P.deskEdge); R(g, 1, 14, 1, 2, P.ink); R(g, 14, 14, 1, 2, P.ink);
        R(g, 4, 1, 8, 6, P.mon); R(g, 5, 2, 6, 4, P.screen); R(g, 5, 2, 6, 1, '#7fb3b1'); R(g, 7, 7, 2, 1, P.mon);
        R(g, 5, 9, 6, 2, '#c9bfae'); R(g, 12, 8, 2, 2, (tx + ty) % 2 ? P.red : P.teal);
      } else if (ch === 'h') {
        R(g, 4, 2, 8, 5, P.chairDark); R(g, 3, 6, 10, 6, P.chair); R(g, 4, 7, 8, 1, '#e6705f');
        R(g, 7, 12, 2, 2, P.ink); R(g, 4, 14, 2, 1, P.ink); R(g, 10, 14, 2, 1, P.ink);
      } else if (ch === 'P') {
        R(g, 4, 15, 9, 1, 'rgba(0,0,0,.12)');
        R(g, 5, 10, 6, 5, P.pot); R(g, 4, 10, 8, 2, P.potDark); R(g, 9, 11, 1, 4, P.potDark);
        R(g, 2, 3, 5, 4, P.leaf); R(g, 9, 2, 5, 5, P.leaf); R(g, 5, 0, 6, 5, P.leafDark);
        R(g, 3, 6, 4, 3, P.leafDark); R(g, 9, 6, 5, 3, P.leaf); R(g, 7, 5, 2, 5, P.leafDark);
        R(g, 3, 3, 2, 1, P.leafHi); R(g, 10, 3, 2, 1, P.leafHi); R(g, 6, 1, 2, 1, P.leafHi);
      } else if (ch === 'T') {
        R(g, 0, 3, 16, 10, P.table); R(g, 0, 11, 16, 2, P.tableEdge); R(g, 0, 3, 16, 1, '#dbab73');
        if ((tx * 7 + ty) % 3 === 0) { R(g, 5, 5, 4, 4, '#fbf8f1'); R(g, 6, 6, 2, 2, '#c58b52'); }
      } else if (ch === 'S') {
        R(g, 1, 0, 14, 16, P.shelf); R(g, 2, 1, 12, 14, P.shelfDark);
        R(g, 2, 5, 12, 1, P.shelf); R(g, 2, 10, 12, 1, P.shelf);
        R(g, 3, 2, 4, 3, P.box); R(g, 8, 3, 5, 2, P.teal); R(g, 3, 7, 3, 3, '#f1ede4'); R(g, 7, 7, 6, 3, P.box);
        R(g, 4, 12, 8, 3, P.boxDark);
      } else if (ch === 'x') {
        R(g, 1, 15, 14, 1, 'rgba(0,0,0,.12)');
        R(g, 1, 7, 14, 8, P.box); R(g, 1, 13, 14, 2, P.boxDark); R(g, 7, 7, 2, 8, P.tape);
        R(g, 3, 1, 10, 7, P.box); R(g, 3, 6, 10, 1, P.boxDark); R(g, 7, 1, 2, 6, P.tape);
      } else if (ch === 'K') {
        R(g, 0, 2, 16, 5, P.counterTop); R(g, 0, 7, 16, 9, P.teal); R(g, 0, 7, 16, 1, P.tealDark);
        R(g, 3, 10, 4, 1, P.tealDark); R(g, 9, 10, 4, 1, P.tealDark);
        if (tx % 2) { R(g, 4, 0, 7, 4, '#d9d4c9'); R(g, 5, 1, 5, 2, '#f0a35e'); }
      } else if (ch === 'F') {
        R(g, 2, 0, 12, 16, P.fridgeLine); R(g, 3, 1, 10, 14, P.fridge); R(g, 3, 6, 10, 1, P.fridgeLine);
        R(g, 11, 2, 1, 3, P.fridgeLine); R(g, 11, 8, 1, 4, P.fridgeLine); R(g, 5, 9, 3, 3, '#f3c7b8');
      }
    }
  }
  g.restore();
}

// ---------- characters ----------
const DOWN = [
  '................', '....oooooooo....', '...ohhhhhhhho...', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..',
  '..ohssssssssho..', '..ossessssesso..', '..ossessssesso..', '..ossssmmsssso..', '...oossssssoo...',
  '...occcccccco...', '..osccccccccso..', '..osccccccccso..', '..ooccccccccoo..'];
const UP = [
  '................', '....oooooooo....', '...ohhhhhhhho...', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..',
  '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..', '...oohhhhhhoo...',
  '...occcccccco...', '..osccccccccso..', '..osccccccccso..', '..ooccccccccoo..'];
const SIDE = [
  '................', '....oooooooo....', '...ohhhhhhhho...', '..ohhhhhhhhhho..', '..ohhhhhhhhhho..',
  '..ohhhhhssssso..', '..ohhhhsssseso..', '..ohhhhsssseso..', '..ohhhssssmsso..', '...oohhssssoo...',
  '....occcccco....', '....occsccco....', '....occsccco....', '....occcccco....'];
const LEGS = [['....oppppppo....', '....offooffo....'], ['....oppppppo....', '...offo..offo...']];
const CHAIR = [
  '.wwoccccccccoww.', 'wwwoppppppppowww', 'wwwoppppppppowww', '.ww..offffo..ww.'];

function styled(rows, style, dir) {
  const g = rows.map(r => r.split(''));
  const set = (y, x, c) => { if (g[y] && x >= 0 && x < 16) g[y][x] = c; };
  if (style === 'long') {
    for (let y = 5; y <= 11; y++) {
      if (dir !== 'side' || true) { if (g[y][2] === 'o' || g[y][3] === 'o') { set(y, 2, 'h'); set(y, 1, 'o'); } }
      if (dir !== 'side') { if (g[y][13] === 'o' || g[y][12] === 'o') { set(y, 13, 'h'); set(y, 14, 'o'); } }
    }
  }
  if (style === 'curly') {
    g[0] = '....oooooooo....'.split(''); g[1] = '...ohhhhhhhho...'.split(''); g[2] = '..ohhhhhhhhhho..'.split('');
    g[3] = '.ohhhhhhhhhhhho.'.split(''); g[4] = '.ohhhhhhhhhhhho.'.split('');
    for (let y = 5; y <= 7; y++) {
      if (g[y][2] === 'o') { set(y, 2, 'h'); set(y, 1, 'o'); }
      if (g[y][13] === 'o') { set(y, 13, 'h'); set(y, 14, 'o'); }
    }
  }
  if (style === 'ponytail') {
    if (dir === 'up') { for (let y = 9; y <= 11; y++) { set(y, 7, 'h'); set(y, 8, 'h'); } set(12, 7, 'o'); set(12, 8, 'o'); }
    if (dir === 'side') { for (let y = 4; y <= 8; y++) { set(y, 1, 'h'); set(y, 0, 'o'); } }
  }
  if (style === 'buzz' && dir !== 'up') { for (let x = 3; x <= 12; x++) if (g[4][x] === 'h') set(4, x, 's'); }
  if (style === 'fringe' && dir === 'down') { for (let x = 3; x <= 7; x++) set(5, x, 'h'); }
  if (style === 'bun') {
    g[0] = '......oooo......'.split('');
    g[1] = '....oohhhhoo....'.split('');
  }
  if (style === 'hijab') {
    if (dir === 'down') {
      for (let y = 6; y <= 8; y++) { set(y, 3, 'h'); set(y, 12, 'h'); }
      g[9] = '...ohhhhhhhho...'.split('');
      g[10] = '..ohhhhhhhhhho..'.split('');
    } else if (dir === 'up') {
      g[9] = '...ohhhhhhhho...'.split(''); g[10] = '..ohhhhhhhhhho..'.split('');
    } else {
      g[9] = '...ohhhhhhhho...'.split(''); g[10] = '...ohhhhhcco...'.padEnd(16, '.').split('');
    }
  }
  return g;
}

function paint(g, grid, ox, oy, col, shade) {
  for (let y = 0; y < grid.length; y++) for (let x = 0; x < 16; x++) {
    const k = grid[y][x]; if (k === '.' || !col[k]) continue;
    let c = col[k];
    if (k === 'c' && x >= 11 && shade) c = shade;
    R(g, ox + x, oy + y, 1, 1, c);
  }
}

function darker(hex, f = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Returns a canvas strip: 4 directions (down, up, left, right) x 2 frames, each 16x18 (2px headroom for bun bob).
export function makeSprite(spec) {
  const c = document.createElement('canvas'); c.width = 16 * 8; c.height = 16;
  const g = c.getContext('2d');
  const col = { o: P.ink, h: spec.style === 'bald' ? darker(spec.skin, 0.9) : spec.hair, s: spec.skin, e: '#1d1a18', m: darker(spec.skin, 0.8), c: spec.shirt, p: spec.pants || '#3b3a40', f: '#3a2f28', w: '#3d3d3d' };
  const shade = darker(spec.shirt, 0.88);
  const dirs = ['down', 'up', 'left', 'right'];
  dirs.forEach((d, di) => {
    for (let f = 0; f < 2; f++) {
      const ox = (di * 2 + f) * 16;
      if (spec.chair) {
        const rows = DOWN.slice(0, 10).map(r => r);
        const grid = styled(rows.concat(['................', '................', '................', '................']), spec.style, 'down');
        const top = grid.slice(0, 10);
        const full = [['................'.split('')], ['................'.split('')]].flat().concat(top);
        const all = full.slice(0, 12).concat(CHAIR.map(r => r.split('')));
        paint(g, all, ox, 0, col, shade);
        R(g, ox + 1, 13, 1, 1, f ? '#777' : '#555'); R(g, ox + 14, 13, 1, 1, f ? '#555' : '#777');
        extras(g, spec, ox, 2, 'down');
        continue;
      }
      const base = d === 'down' ? DOWN : d === 'up' ? UP : SIDE;
      let grid = styled(base.concat(LEGS[f]), spec.style, d === 'left' || d === 'right' ? 'side' : d);
      if (d === 'left') grid = grid.map(r => r.slice().reverse());
      paint(g, grid, ox, 0, col, d === 'left' ? null : shade);
      if (spec.cane) { const cx = d === 'left' ? 2 : 13; R(g, ox + cx, 8, 1, 7, '#f4f4f0'); R(g, ox + cx, 15, 1, 1, '#d8432f'); }
      if (spec.stick) { const cx = d === 'left' ? 2 : 13; R(g, ox + cx, 9, 1, 7, '#8a5a32'); R(g, ox + cx + (d === 'left' ? 0 : -1), 9, 2, 1, '#6b4424'); }
      extras(g, spec, ox, 0, d);
      const ear = spec.muffs || spec.phones;
      if (ear) {
        R(g, ox + 4, 1, 8, 1, ear);
        if (d === 'left' || d === 'right') { const ex = d === 'left' ? 9 : 5; R(g, ox + ex, 5, 2, 3, ear); }
        else { R(g, ox + 1, 5, 2, 3, ear); R(g, ox + 13, 5, 2, 3, ear); }
      }
    }
  });
  return c;
}

// Glasses, hearing aids and top styles, painted over a sprite frame. oy shifts down for seated sprites.
function extras(g, spec, ox, oy, d) {
  const frame = '#1d1a18', lens = '#bfe0f5';
  if (spec.glasses && d === 'down') {
    for (const lx of [4, 9]) { R(g, ox + lx, oy + 5, 3, 1, frame); R(g, ox + lx, oy + 6, 3, 2, lens); R(g, ox + lx + 1, oy + 6, 1, 2, '#1d1a18'); }
    R(g, ox + 7, oy + 6, 2, 1, frame);
  } else if (spec.glasses && (d === 'left' || d === 'right')) {
    const lx = d === 'right' ? 10 : 3;
    R(g, ox + lx, oy + 5, 3, 1, frame); R(g, ox + lx, oy + 6, 3, 2, lens); R(g, ox + lx + 1, oy + 6, 1, 2, '#1d1a18');
  }
  if (spec.aid) {
    const c = '#e9b44c';
    if (d === 'down' || d === 'up') { R(g, ox + 2, oy + 6, 1, 2, c); R(g, ox + 13, oy + 6, 1, 2, c); }
    else R(g, ox + (d === 'right' ? 6 : 9), oy + 6, 1, 2, c);
  }
  const top = spec.top, sh = spec.shirt || '#888';
  if (top && top !== 'tee' && d === 'down') {
    if (top === 'collar') { R(g, ox + 5, oy + 10, 2, 1, '#ffffff'); R(g, ox + 9, oy + 10, 2, 1, '#ffffff'); R(g, ox + 7, oy + 11, 2, 2, darker(sh, 0.8)); }
    if (top === 'hoodie') { R(g, ox + 3, oy + 9, 2, 1, sh); R(g, ox + 11, oy + 9, 2, 1, sh); R(g, ox + 6, oy + 11, 1, 2, '#ffffff'); R(g, ox + 9, oy + 11, 1, 2, '#ffffff'); }
    if (top === 'blazer') { R(g, ox + 7, oy + 10, 2, 4, '#f4f4f0'); R(g, ox + 6, oy + 10, 1, 3, darker(sh, 0.7)); R(g, ox + 9, oy + 10, 1, 3, darker(sh, 0.7)); }
  }
  if (top === 'hoodie' && d === 'up') R(g, ox + 5, oy + 9, 6, 2, darker(sh, 0.85));
}

// Turns a player's saved look into a sprite spec.
export function playerSpec(look = {}) {
  return { ...look, pants: look.pants || '#3a3a44', cane: look.mob === 'cane', stick: look.mob === 'stick', chair: look.mob === 'chair', phones: look.phones ? '#2a2a2a' : undefined };
}

export const DIRS = { down: 0, up: 1, left: 2, right: 3 };

// kind: null (someone needs you), 'feature' (accessibility feature), and colour-blind versions
// '-cb' that also change shape: an orange "!" for people, a blue "i" for features.
export function drawMarker(g, x, y, t, kind) {
  const b = Math.round(Math.sin(t / 180) * 1.5), f = kind === 'feature' || kind === 'feature-cb', cb = kind && kind.endsWith('-cb');
  const clue = kind === 'clue';
  const box = clue ? '#f6c443' : f ? '#2f6db0' : cb ? '#E69F00' : '#fffdf7', mark = clue ? '#14263a' : f ? '#ffffff' : cb ? '#14263a' : P.red;
  if (clue) {
    // A taller box for the clue "?", with a clear margin around the glyph.
    R(g, x + 4, y - 12 + b, 9, 11, P.ink); R(g, x + 5, y - 11 + b, 7, 9, box);
    R(g, x + 7, y - 9 + b, 3, 1, mark); R(g, x + 9, y - 8 + b, 1, 1, mark); R(g, x + 8, y - 7 + b, 1, 2, mark); R(g, x + 8, y - 4 + b, 1, 1, mark);
    R(g, x + 8, y - 1 + b, 1, 1, P.ink);
    return;
  }
  R(g, x + 5, y - 10 + b, 7, 9, P.ink); R(g, x + 6, y - 9 + b, 5, 7, box);
  if (kind === 'feature-cb') { R(g, x + 8, y - 8 + b, 1, 1, mark); R(g, x + 8, y - 6 + b, 1, 3, mark); R(g, x + 7, y - 3 + b, 3, 1, mark); }
  else { R(g, x + 8, y - 8 + b, 1, 3, mark); R(g, x + 8, y - 4 + b, 1, 1, mark); }
  R(g, x + 8, y - 1 + b, 1, 1, P.ink);
}

// A small pixel-art office scene for the dashboard, built from the game's own tiles and sprites.
const SCENE = [
  'WWWWBBWWWNWWWW',
  'P............P',
  '.DD..DD..DD...',
  '.hh..hh..hh...',
  '..............',
  'P.....TT.....P',
  '..............'
];
export function pixelScene(cast) {
  const c = document.createElement('canvas'); c.width = SCENE[0].length * T; c.height = SCENE.length * T;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.save(); g.translate(0, -T);
  SCENE.forEach((row, y) => [...row].forEach((ch, x) => drawTile(g, ch, x, y + 1, ['', ...SCENE])));
  g.restore();
  const people = [
    ['aisha', 2, 1, 'down'], ['marcus', 5, 1, 'down'], ['huimin', 10, 1, 'down'],
    ['kelvin', 2, 4, 'right'], ['ben', 3, 4, 'left'],
    ['siti', 8, 4, 'right'], ['daniel', 9, 4, 'left'],
    ['priya', 11, 5, 'left'], ['tan', 4, 6, 'up'], ['jun', 12, 3, 'down']
  ];
  people.sort((a, b) => a[2] - b[2]).forEach(([id, x, y, d]) => {
    const s = makeSprite(cast[id]);
    g.fillStyle = 'rgba(42,36,32,.18)'; g.fillRect(x * T + 3, y * T + 14, 10, 2);
    g.drawImage(s, (DIRS[d] * 2) * 16, 0, 16, 16, x * T, y * T - 2, 16, 16);
  });
  // Mugs and a laptop glow on the meeting table
  g.fillStyle = '#d8432f'; g.fillRect(6 * T + 4, 5 * T + 4, 3, 4);
  g.fillStyle = '#2c6a73'; g.fillRect(7 * T + 8, 5 * T + 5, 3, 4);
  return c;
}

// Scale2x (EPX): doubles pixel art while rounding diagonals and stair-steps, so edges look smoother
// without blurring. Run twice for 4x.
function scale2x(src) {
  const w = src.width, h = src.height;
  const si = src.getContext('2d').getImageData(0, 0, w, h).data;
  const out = document.createElement('canvas'); out.width = w * 2; out.height = h * 2;
  const og = out.getContext('2d'), od = og.createImageData(w * 2, h * 2), d = od.data;
  const px = (x, y) => { x = x < 0 ? 0 : x >= w ? w - 1 : x; y = y < 0 ? 0 : y >= h ? h - 1 : y; return (y * w + x) * 4; };
  const eq = (a, b) => si[a] === si[b] && si[a + 1] === si[b + 1] && si[a + 2] === si[b + 2] && si[a + 3] === si[b + 3];
  const put = (x, y, s) => { const o = (y * w * 2 + x) * 4; d[o] = si[s]; d[o + 1] = si[s + 1]; d[o + 2] = si[s + 2]; d[o + 3] = si[s + 3]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = px(x, y), A = px(x, y - 1), B = px(x + 1, y), C = px(x - 1, y), D = px(x, y + 1);
    put(2 * x, 2 * y, eq(C, A) && !eq(C, D) && !eq(A, B) ? A : P);
    put(2 * x + 1, 2 * y, eq(A, B) && !eq(A, C) && !eq(B, D) ? B : P);
    put(2 * x, 2 * y + 1, eq(D, C) && !eq(D, B) && !eq(C, A) ? C : P);
    put(2 * x + 1, 2 * y + 1, eq(B, D) && !eq(B, A) && !eq(D, C) ? D : P);
  }
  og.putImageData(od, 0, 0);
  return out;
}
const smoothCache = new WeakMap();
export function smooth4(c) {
  let s = smoothCache.get(c);
  if (!s) { s = scale2x(scale2x(c)); smoothCache.set(c, s); }
  return s;
}


// One floor of the TRI building for the dashboard cutaway: a slice of that chapter's real map,
// with the colleagues who work there standing in it.
export function floorSlice(mod, cast, y0, y1) {
  const M = mod.MAP, W = M[0].length, H = y1 - y0 + 1;
  const c = document.createElement('canvas'); c.width = W * T; c.height = H * T;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.save(); g.translate(0, -y0 * T);
  for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) drawTile(g, M[y][x], x, y, M, mod.FLOOR || floorKind);
  const people = (mod.NPCS || []).filter(n => !n.when && n.y >= y0 && n.y <= y1 && cast[n.id]).sort((a, b) => a.y - b.y);
  for (const n of people) {
    const s = makeSprite(cast[n.id]);
    g.fillStyle = 'rgba(42,36,32,.18)'; g.fillRect(n.x * T + 3, n.y * T + 14, 10, 2);
    g.drawImage(s, (DIRS[n.dir] || 0) * 32, 0, 16, 16, n.x * T, n.y * T - 2, 16, 16);
  }
  g.restore();
  return c;
}
