/* ===== Cthulhu: Dark Providence — motor de reglas (WIP rulebook) =====
   Prompts por generadores: cada `yield` pide una decisión a un jugador.
   Todo el estado vive en g.s (JSON serializable). RNG sembrado => reproducible. */
const D = (typeof DP_DATA !== 'undefined') ? DP_DATA : require('./data.js');
const CITIES = D.board.cities;               // 12 ciudades
const CID = {}; CITIES.forEach((c, i) => CID[c.id] = i);
const NC = CITIES.length;
const ROUTES = D.board.routes.map(r => [CID[r[0]], CID[r[1]], r[2]]);
const ADJ = Array.from({ length: NC }, () => []);
ROUTES.forEach(([a, b, c]) => { ADJ[a].push([b, c]); ADJ[b].push([a, c]); });
const TRACK_END = 15;
const VP_BY_IDX = D.board.tracks.vpByIndex;
const END_VP = D.board.tracks.endThresholdByPlayers;
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const COLORS = ['red', 'blue', 'green', 'yellow', 'purple'];
const CITY_BY_NAME = {}; CITIES.forEach((c, i) => CITY_BY_NAME[c.name] = i);
// camino fijo de cultistas (modo solitario): Arkham -> Nueva Orleans
const CULT_PATH = D.board.cultistPath_inferred.map(id => CID[id]);

function mulberry(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- definiciones de cartas ---------- */
function defOf(card) {
  if (card.k === 'start') { const d = D.start[card.wd][card.g]; return Object.assign({ name: 'Starting Asset' }, d); }
  if (card.k === 'primary') return D.primary[card.g];
  if (card.k === 'city') { const nm = D.cityCardGroups[card.g]; return { name: nm, res: D.cities[nm] || [], text: nm === "R'lyeh" ? D.rlyeh_text : '', city: nm }; }
  if (card.k === 'mythos') return D.mythos[card.g];
  return {};
}
function agentInfo(card) { return card.k === 'primary' && D.primary[card.g].agent ? D.agentTokens[card.g] : null; }
const SOLO_MYTHOS_OUT = ['Imposter', 'Mi-Go', 'Pandemonium'];

/* ---------- acciones de cartas (por nombre / id de inicio) ---------- */
// t: 'A' ACTION, 'F' FREE ACTION. who: 'main' | 'self' (el Agente de la carta) | 'any' (cualquier Agente tuyo)
const ACTS = {
  lockStart: { t: 'A', fn: 'lock' },
  skullsealMain: { t: 'A', fn: 'skullsealMain' },
};
const CARD_ACTS = {
  'Miskatonic University': [{ t: 'F', fn: 'draw2' }],
  'FBI': [{ t: 'A', fn: 'fbi' }],
  'Lethal Conspirator': [{ t: 'F', fn: 'sk_se', who: 'any', obl: 1 }],
  'Vicious Conspirator': [{ t: 'F', fn: 'sk_pr', who: 'any', obl: 1 }],
  'Arcane Conspirator': [{ t: 'F', fn: 'se_pr', who: 'any', obl: 1 }],
  'Shoggoth': [{ t: 'F', fn: 'shoggoth', obl: 1 }],
  'Freemasons': [{ t: 'F', fn: 'freemasons' }],
  'Roadster': [{ t: 'A', fn: 'roadster' }],
  'Martial Law': [{ t: 'A', fn: 'martial', obl: 1 }],
  'Otherworldly Gate': [{ t: 'A', fn: 'otherGate', who: 'any', obl: 1 }],
  'Secret Order': [{ t: 'A', fn: 'secretOrder' }],
  'Corruption': [{ t: 'A', fn: 'corruption', obl: 1 }],
  'Night-Gaunt': [{ t: 'F', fn: 'nightgaunt' }],
  'Deep Ones': [{ t: 'A', fn: 'deepones' }],
  'Propaganda': [{ t: 'F', fn: 'propaganda' }],
  'Elder Sign': [{ t: 'A', fn: 'eldersign' }],
  'Revenants': [{ t: 'A', fn: 'revenants' }],
  'Wall Street': [{ t: 'F', fn: 'wallstreet' }],
  'Hart Island': [{ t: 'F', fn: 'hart' }],
  'Explorers Club': [{ t: 'A', fn: 'explorers' }],
  // Agentes (la acción la realiza el Agente de la propia carta)
  'Agent Rock Samson': [{ t: 'A', fn: 'se', who: 'self' }],
  'Agent George Bright': [{ t: 'F', fn: 'se', who: 'self' }],
  'Agent Stephanie St. Claire': [{ t: 'A', fn: 'sk', who: 'self' }],
  'Agent Barnaby Black': [{ t: 'A', fn: 'sk_se', who: 'self' }],
  'Agent Daiyu Hark': [{ t: 'A', fn: 'daiyu', who: 'self' }],
  'Agent Moses Fleet': [{ t: 'A', fn: 'moses', who: 'self' }],
  'Agent James Horus Rose': [{ t: 'A', fn: 'sk_pr', who: 'self' }],
  'Agent Isabella Impossible': [{ t: 'A', fn: 'isabella', who: 'self' }],
  'Agent Nelson Coin': [{ t: 'A', fn: 'nelson', who: 'self' }],
  'Agent Adsila Chavos': [{ t: 'A', fn: 'adsila', who: 'self' }],
  'Agent Father Lachlan': [{ t: 'A', fn: 'lachlan', who: 'self' }],
  'Agent Gerard Lescaux': [{ t: 'A', fn: 'sk_se', who: 'self' }],
  'Agent Arnold Rothstein': [{ t: 'F', fn: 'sk', who: 'self' }],
  'Agent "The Widow"': [{ t: 'A', fn: 'widow', who: 'self' }],
  'Agent Wyatt Earp': [{ t: 'A', fn: 'seNoSanity', who: 'self' }],
  'Agent Eliot Ness': [{ t: 'A', fn: 'se', who: 'self' }],
};
function cardActs(card, p) {
  const d = defOf(card);
  let a = [];
  if (card.k === 'start') {
    if (/Place or remove a Lock/.test(d.text)) a.push({ t: 'A', fn: 'lock' });
    else if (/skull or seal/.test(d.text)) a.push({ t: 'A', fn: 'sk_se', who: 'main', obl: 1 });
  } else if (card.k === 'primary') {
    a = (CARD_ACTS[d.name] || []).slice();
    // Hastur: las cartas de tus Agentes reclutados ganan calavera
    if (p && hasMythos(p, 'Hastur') && d.agent && !a.some(x => /sk/.test(x.fn))) a.push({ t: 'A', fn: 'sk', who: 'self', hastur: 1 });
  }
  return a;
}

/* ---------- utilidades ---------- */
function shuffle(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
const clone = o => JSON.parse(JSON.stringify(o));
const sum = a => a.reduce((x, y) => x + y, 0);
function hasMythos(p, name) { return p.mythos.some(m => D.mythos[m.g].name === name); }
function hasMythosName(p, name) { return hasMythos(p, name); }
function amtOf(def, type, p) {
  let n = 0;
  if (!def.res) return 0;
  for (const r of def.res) if (r === type) n++;
  if (type === 'inf' && p && hasMythos(p, 'William Randolph Hearst')) for (const r of def.res) if (r === 'gold') n++;
  return n;
}
function pathCost(from, to, avoid) {
  const dist = Array(NC).fill(Infinity); dist[from] = 0; const q = [from];
  while (q.length) {
    q.sort((a, b) => dist[a] - dist[b]); const u = q.shift();
    for (const [v, c] of ADJ[u]) { if (avoid && avoid(v) && v !== from) continue; if (dist[u] + c < dist[v]) { dist[v] = dist[u] + c; q.push(v); } }
  }
  return dist[to];
}
