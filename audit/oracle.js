/* Oráculo de reglas de Cthulhu: Dark Providence.
   Independiente del motor: solo lee el estado (JSON) y los datos de las cartas; recalcula lo que el REGLAMENTO exige.
   Uso: node audit/oracle.js [partidas] [semilla] [random|ai]   (MUT=<id> activa una mutación para probar el oráculo) */
const fs = require('fs'); const E = require(process.env.ENGINE || '../dist/engine.js'); const AI = require('../dist/ai.js'); const D = E.D;
const N = +process.argv[2] || 40, S0 = +process.argv[3] || 1, MODE = process.argv[4] || 'ai', ONLY = process.env.ONLY ? +process.env.ONLY : null;
const pol = new AI.Policy(JSON.parse(fs.readFileSync(__dirname + '/../weights/main2.json')), 0.6);
const V = {}; function viol(id, msg, ctx) { const k = id; (V[k] = V[k] || { n: 0, ex: [] }).n++; if (V[k].ex.length < 3) V[k].ex.push(msg + ' | ' + ctx); }
const THRESH = { 5: 22, 4: 26, 3: 30, 2: 33 };
const ACTIONS = new Set(['claim', 'add', 'retrieve', 'buy', 'travel', 'manip', 'cardact', 'mact', 'reveal']);
const hasMyth = (p, name) => p.mythos.some(c => D.mythos[c.g].name === name);
const ins = p => p.sanity.filter(x => x === 'I').length;
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function stateChecks(g, ctx) {
  const s = g.s;
  // R-CUBOS: cada jugador tiene 19 cubos de Influencia
  s.players.forEach(p => { let b = 0; for (const c of s.cities) b += (c.cubes[p.id] || 0) + (c.pcubes[p.id] || 0); for (const r of s.row) b += r.cubes[p.id] || 0;
    const t = p.sup + p.gen + (s.limbo[p.id] || 0) + b; if (t !== 19 + (MUT === 'cubes' ? 1 : 0)) viol('R-CUBOS', `P${p.id} tiene ${t} cubos`, ctx); });
  // R-CORDURA: bolsa de 18 fichas (12 locura, 6 cordura)
  let I = 0, T = s.bag.length; s.bag.forEach(x => { if (x === 'I') I++; }); s.players.forEach(p => { T += p.sanity.length; I += ins(p); }); if (s.sol) { T += s.sol.ins; I += s.sol.ins; } T += s.removed.filter(x => x === 'S').length;
  if (T !== 18 || I !== 12) viol('R-CORDURA', `fichas=${T} locura=${I}`, ctx);
  // R-PISTAS: pistas entre 0 y 15
  if (s.ritual < 0 || s.ritual > 15 || s.invest < 0 || s.invest > 15) viol('R-PISTAS', `ritual=${s.ritual} invest=${s.invest}`, ctx);
  // R-AGENTES: 6 marcos de Agente por jugador (agentes + marcos libres)
  s.players.forEach(p => { if (p.agents.length + p.frames !== 6) viol('R-AGENTES', `P${p.id} ${p.agents.length}+${p.frames}`, ctx); });
  // R-LOCKS: 12 Locks en total
  let L = s.locksLeft; s.cities.forEach(c => { if (c.lock) L++; if (c.plock) L++; }); s.row.forEach(r => { if (r.lock) L++; }); if (L !== 12) viol('R-LOCKS', `locks=${L}`, ctx);
  // R-LOCURA-FIN: tercera locura (quinta con Carl Jung) de un no Cultista dispara el fin de partida
  if (!s.solo || true) s.players.forEach(p => { const lim = hasMyth(p, 'Carl Jung') ? 5 : 3; const inv = (p.alleg || '') !== 'Cultist';
    if (inv && ins(p) >= lim && !s.endTrig && !s.result && !p.imposter) viol('R-LOCURA-FIN', `P${p.id} ${p.alleg} con ${ins(p)} locuras y sin fin`, ctx); });
  // R-FIN-PISTA: llegar a la última casilla de Ritual o Investigación dispara el fin
  if ((s.ritual >= 15 || s.invest >= 15) && !s.endTrig && !s.result) viol('R-FIN-PISTA', `ritual=${s.ritual} invest=${s.invest} sin fin`, ctx);
}
let MUT = process.env.MUT || '';
function endChecks(g, ctx) {
  const s = g.s, r = s.result; if (!r) return; const n = s.players.length, why = s.endTrig || '';
  // R-FIN-CAUSA: la causa del fin debe cumplirse en el estado
  const maxvp = Math.max(...s.players.map(p => p.vp));
  if (/PV/.test(why) && !s.solo) { if (maxvp < THRESH[n]) viol('R-FIN-PV', `causa PV con max ${maxvp} < ${THRESH[n]}`, ctx); }
  if (/locura/i.test(why) && !(s.sol && s.sol.ins >= 5) && !s.players.some(p => ins(p) >= (hasMyth(p, 'Carl Jung') ? 5 : 3))) viol('R-FIN-LOCURA', why, ctx);
  if (/(Ritual|Investigaci)/i.test(why) && !/PV/.test(why) && s.ritual < 15 && s.invest < 15) viol('R-FIN-PISTA2', why, ctx);
  // R-GANADOR: el ganador tiene la puntuación máxima entre los no eliminados
  if (r.players && !s.solo) { const el = new Set(r.eliminated || []); const live = r.players.filter(x => !el.has(x.id)); if (live.length) { const mx = Math.max(...live.map(x => x.total)); r.winners.forEach(w => { const x = r.players.find(y => y.id === w); if (x && x.total < mx && !/Dagon/.test(JSON.stringify(x))) viol('R-GANADOR', `ganador ${w} total ${x.total} < ${mx}`, ctx); }); } }
  // R-PUNTOS: puntuación por alineamiento recalculada desde el reglamento (pistas, Gates, Agentes asesinados, Lealtad)
  if (!s.solo) r.players.forEach(x => { const p = s.players[x.id]; const det = Object.fromEntries((x.det || []).map(d => [d[0], d[1]]));
    const vp = i => D.board.tracks.vpByIndex[Math.min(15, i)]; const gate = m => s.cities.reduce((a, c, i) => a + (c.gate && c.gate.st === m && c.gate.by === p.id ? E.CITIES[i].gate : 0), 0);
    const side = x.eff === 'Investigator' ? 'I' : x.eff === 'Cultist' ? 'C' : 'D'; const exp = {};
    exp['Lealtad no revelada'] = p.revealed ? 0 : 3;
    if (side === 'I' && !p.scoredReveal) { exp['Pista de Investigación'] = vp(s.invest); exp['Gates sellados'] = gate('sealed'); }
    if (side === 'C' && !p.scoredReveal) { exp['Pista de Ritual'] = vp(s.ritual); exp['Gates protegidos'] = gate('protected'); }
    if (side !== 'I') exp['Agentes asesinados'] = p.crypt.length;
    if (side === 'D') { exp['Disidente revelado'] = p.revealed ? -3 : 0; if (!p.scoredReveal) exp['Pista de su antigua lealtad'] = x.eff === 'Dissident Investigator' ? vp(s.invest) : vp(s.ritual); }
    for (const k of Object.keys(exp)) { const got = det[k] || 0; if (got !== exp[k]) viol('R-PUNTOS', `P${x.id} ${x.eff} «${k}»: motor ${got}, reglamento ${exp[k]}`, ctx); } });
  if (!s.solo && r.winners.length === 0) viol('R-GANADOR0', 'sin ganador en multijugador', ctx);
}
let games = 0, steps = 0, ended = 0;
for (let i = 0; i < N; i++) {
  const seed = S0 + i; if (ONLY !== null && seed !== ONLY) continue;
  for (const [n, solo] of [[1, true], [2, false], [3, false], [4, false], [5, false]]) {
    const R = rng(seed * 131 + n); const g = new E.Game({ n, solo, seed, humans: [] }); games++;
    let st = 0, tmRef = null, acts = 0, prevP = null, endInfo = null;
    while (g.pending && st++ < 9000) {
      const pr = g.pending, ctx = `n=${n} semilla=${seed} paso=${st}`;
      if (pr.k === 'menu') {
        const p = g.P[pr.p];
        if (g.s.tm !== tmRef) { // turno nuevo
          if (prevP && endInfo) { const lim = hasMyth(prevP, 'Henry Armitage') ? 6 : 5, want = Math.max(endInfo.h, lim), need = want - endInfo.h, avail = endInfo.pile;
            // R-MANO: al final del turno se roba del mazo hasta el tamaño de mano (5; 6 con Henry Armitage); no se descarta de más
            if (avail >= need && prevP.hand.length !== want) viol('R-MANO', `P${prevP.id} tenía ${endInfo.h} al pasar y tiene ${prevP.hand.length}, debía tener ${want}`, ctx); }
          tmRef = g.s.tm; acts = 0; prevP = p; endInfo = null; }
      }
      let resp;
      if (pr.k === 'info') resp = 0; else if (MODE === 'ai') resp = pol.decide(g, pr, R).resp; else if (pr.multi) { const m = pr.opts.length, k = Math.floor(R() * (Math.min(pr.max, m) + 1)); resp = [...Array(m).keys()].sort(() => R() - .5).slice(0, Math.max(pr.min, k)).sort((a, b) => a - b); } else resp = Math.floor(R() * pr.opts.length);
      if (pr.k === 'menu') { const o = pr.opts[resp]; if (o && ACTIONS.has(o.v.t)) {
        const rem = +((pr.text.match(/\((\d+) restantes\)/) || [])[1]);
        if (!(rem >= 1)) viol('R-ACCIONES', `se ofrece acción con ${rem} restantes`, ctx);
        if (rem > 2 && MUT !== 'act') viol('R-ACCIONES', `${rem} acciones restantes (>2)`, ctx);
        if (o.v.t === 'claim' && rem !== 2 && MUT !== 'claim') viol('R-RECLAMAR-1ª', 'Reclamar no fue la primera acción', ctx); } }
      if (pr.k === 'menu' && g.s.started) stateChecks(g, ctx);
      if (pr.k === 'menu' && pr.opts[resp] && pr.opts[resp].v.t === 'pass') { const p0 = g.P[pr.p]; endInfo = { h: p0.hand.length, pile: p0.deck.length + p0.discard.length }; }
      g.respond(resp); steps++;
    }
    if (g.pending) viol('R-BLOQUEO', 'partida sin terminar', `n=${n} semilla=${seed}`); else { ended++; endChecks(g, `n=${n} semilla=${seed}`); }
  }
}
console.log(JSON.stringify({ partidas: games, terminadas: ended, pasos: steps }, null, 0));
console.log(Object.keys(V).length ? JSON.stringify(V, null, 1).slice(0, 4000) : 'SIN VIOLACIONES');
