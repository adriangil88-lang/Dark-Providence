/* ===== IA con autoaprendizaje (política softmax lineal, REINFORCE) =====
   Toda decisión OPCIONAL del motor (menú de acciones, objetivos, movimiento, asesinatos,
   sellar/proteger, sacrificios, retiradas, colocación, descartes...) pasa por esta política.
   Los pesos se aprenden jugando contra sí misma (self-play). */
(function (root) {
  'use strict';
  const E = (typeof DPEngine !== 'undefined') ? DPEngine : require('./engine.js');
  const { D, CITIES, NC, defOf, hasMythos, TRACK_END, VP_BY_IDX, END_VP } = E;

  function ctxOf(g, p) {
    const s = g.s;
    const side = g.effAlleg ? (g.effAlleg(p) || 'x').replace('Dissident ', 'D') : 'x';
    const thr = END_VP[s.n] || 35;
    const hand = { gold: 0, inf: 0, power: 0, rp: 0, rm: 0, ip: 0, im: 0 };
    for (const c of p.hand) { const d = defOf(c); for (const r of d.res || []) { if (r === 'gold') hand.gold++; else if (r === 'inf') hand.inf++; else if (r === 'power') hand.power++; else if (r === 'ritual+') hand.rp++; else if (r === 'ritual-') hand.rm++; else if (r === 'invest+') hand.ip++; else hand.im++; } }
    const myCubes = g.cubesOnBoard(p);
    const others = s.players.filter(q => q.id !== p.id);
    const maxOther = others.length ? Math.max(...others.map(q => q.vp)) : (s.sol ? s.sol.elderVP : 0);
    const ins = p.sanity.filter(x => x === 'I').length;
    return { side, thr, hand, myCubes, vp: p.vp, vpf: p.vp / thr, ritual: s.ritual / TRACK_END, invest: s.invest / TRACK_END, rb: Math.min(5, Math.floor(s.round / 8)), maxOther, ins, nAg: p.agents.length, sup: p.sup, gen: p.gen, limbo: g.limboOf(p.id), solo: !!s.sol, revealed: p.revealed ? 1 : 0, sideI: /Investigator/.test(p.alleg) ? 1 : 0, sideC: /Cultist/.test(p.alleg) ? 1 : 0, diss: /Dissident/.test(p.alleg) ? 1 : 0 };
  }

  function locFeat(g, p, loc, K, ctx, f) {
    const pre = K + ':loc:';
    f.push([pre + loc.t, 1]);
    if (loc.t === 'city' || loc.t === 'prim') {
      const c = CITIES[loc.c], st = g.city(loc.c);
      f.push([pre + 'ctl', c.control / 6]); f.push([pre + 'gate', c.gate / 7]);
      f.push([K + ':city:' + loc.c, 1]);
      const mine = (loc.t === 'city' ? st.cubes[p.id] : st.pcubes[p.id]) || 0;
      const cu = loc.t === 'city' ? st.cubes : st.pcubes;
      let oth = 0; for (const k of Object.keys(cu)) if (String(k) !== String(p.id)) oth = Math.max(oth, cu[k]);
      f.push([pre + 'mine', Math.min(mine, 8) / 8]); f.push([pre + 'oth', Math.min(oth, 8) / 8]); f.push([pre + 'lead', Math.max(-3, Math.min(3, mine + g.agentInfluence(p, loc.c) - oth)) / 3]);
      f.push([pre + 'myag', Math.min(2, g.agentsAt(p, loc.c).length)]);
      f.push([pre + 'lock', (loc.t === 'city' ? st.lock : st.plock) ? 1 : 0]);
      if (loc.t === 'city') { f.push([pre + 'mine_ctl', st.ctl === p.id ? 1 : 0]); f.push([pre + 'oth_ctl', (st.ctl !== null && st.ctl !== p.id) ? 1 : 0]); f.push([pre + 'gate_open', st.gate.st === null ? 1 : 0]); }
      if (loc.t === 'prim') { const card = g.primaryAt(loc.c); if (card) { f.push([K + ':prim:' + D.primary[card.g].name, 1]); f.push([pre + 'deck', st.deck.length / 4]); } }
    } else if (loc.t === 'myth') {
      const r = g.s.row[loc.i]; if (!r) return;
      f.push([K + ':myth:' + D.mythos[r.card.g].name, 1]);
      const mine = r.cubes[p.id] || 0; let oth = 0; for (const k of Object.keys(r.cubes)) if (String(k) !== String(p.id)) oth = Math.max(oth, r.cubes[k]);
      f.push([pre + 'mine', Math.min(mine, 8) / 8]); f.push([pre + 'oth', Math.min(oth, 8) / 8]); f.push([pre + 'lead', Math.max(-3, Math.min(3, mine - oth)) / 3]);
    }
  }

  function features(g, pr, o, idx, ctx) {
    const p = g.P[pr.p] || g.P[0]; const K = pr.k; const f = []; const v = o.v;
    f.push([K + ':bias', 1]);
    switch (K) {
      case 'menu': {
        const cat = o.cat; const t = v.t;
        f.push(['m:' + cat, 1]); f.push(['m:' + cat + ':' + ctx.side, 1]); f.push(['m:' + cat + ':rb' + ctx.rb, 1]);
        f.push(['m:' + cat + ':vpf', ctx.vpf]); f.push(['m:' + cat + ':ritual', ctx.ritual]); f.push(['m:' + cat + ':invest', ctx.invest]);
        f.push(['m:' + cat + ':hand', p.hand.length / 6]); f.push(['m:' + cat + ':ins', ctx.ins / 3]);
        f.push(['m:' + cat + ':acts', g.s.tm.actions / 3]);
        f.push(['m:' + cat + ':cubes', ctx.myCubes / 10]); f.push(['m:' + cat + ':sup', ctx.sup / 7]);
        if (cat === 'claim') { let best = 0, bm = 0, bp = 0; for (const l of g.claimables(p)) { if (l.t === 'city') best = Math.max(best, CITIES[l.c].control); else if (l.t === 'myth') bm = 1; else bp = 1; } f.push(['m:claim:city', best / 6]); f.push(['m:claim:myth', bm]); f.push(['m:claim:prim', bp]); }
        if (t === 'cardact' || t === 'free') { f.push(['m:card:' + defOf(v.card).name, 1]); f.push(['m:card:' + v.act.fn + ':' + ctx.side, 1]); }
        if (t === 'mfree' || t === 'mact') f.push(['m:mythos:' + v.f.id, 1]);
        if (cat === 'manip') { f.push(['m:manip:rp', ctx.hand.rp / 4]); f.push(['m:manip:ip', ctx.hand.ip / 4]); f.push(['m:manip:diff', (g.s.ritual - g.s.invest) / TRACK_END]); }
        if (cat === 'buy') f.push(['m:buy:gen', ctx.gen / 12]);
        if (cat === 'add') f.push(['m:add:inf', ctx.hand.inf / 5]);
        if (cat === 'travel') f.push(['m:travel:gold', ctx.hand.gold / 5]);
        if (cat === 'reveal') f.push(['m:reveal:always', 1]);
        break;
      }
      case 'target': case 'place': case 'claim': case 'retrieve': {
        if (v && typeof v === 'object' && v.t && (v.c !== undefined || v.i !== undefined)) locFeat(g, p, v, K, ctx, f);
        else if (typeof v === 'number') { f.push([K + ':city:' + v, 1]); const c = CITIES[v]; f.push([K + ':ctl', c.control / 6]); f.push([K + ':gate', c.gate / 7]); const st = g.city(v); f.push([K + ':mine', Math.min(8, st.cubes[p.id] || 0) / 8]); f.push([K + ':myag', Math.min(2, g.agentsAt(p, v).length)]); f.push([K + ':ctlme', st.ctl === p.id ? 1 : 0]); let oa = 0; for (const q of g.P) if (q.id !== p.id) oa += g.agentsAt(q, v).length; f.push([K + ':othag', Math.min(3, oa) / 3]); }
        else if (v && v.k === 'city') { f.push([K + ':corr:city', 1]); locFeat(g, p, { t: 'city', c: v.c }, K, ctx, f); }
        else if (v && v.k === 'agent') f.push([K + ':corr:agent', 1]);
        else if (v && v.z) { f.push([K + ':hart:' + v.z, 1]); if (v.c) f.push([K + ':hartcard:' + defOf(v.c).name, 1]); }
        else if (v && v.q) { f.push([K + ':pl', 1]); f.push([K + ':plvp', v.q.vp / ctx.thr]); }
        else if (v && v.t && v.t.t) { f.push([K + ':enemy_agent:' + g.agentName(v.t), 1]); f.push([K + ':enemy_vp', v.q.vp / ctx.thr]); }
        else if (v && v.cu) f.push([K + ':cultist', 1]);
        else f.push([K + ':lbl:' + String(o.label).replace(/[0-9]+/g, '#').slice(0, 40), 1]);
        break;
      }
      case 'travel': {
        if (!v) { f.push(['tr:done', 1]); break; }
        const a = g.P[pr.p].agents[v.ai]; f.push(['tr:agent:' + a.t, 1]); f.push(['tr:cost', v.cost / 5]); f.push(['tr:free', v.free ? 1 : 0]);
        const c = CITIES[v.c], st = g.city(v.c);
        f.push(['tr:dest:' + v.c, 1]); f.push(['tr:dctl', c.control / 6]); f.push(['tr:dgate', c.gate / 7]); f.push(['tr:dgate_open', st.gate.st === null ? 1 : 0]);
        f.push(['tr:dmine', Math.min(8, st.cubes[p.id] || 0) / 8]); f.push(['tr:dctlme', st.ctl === p.id ? 1 : 0]);
        let oa = 0; for (const q of g.P) if (q.id !== p.id) oa += g.agentsAt(q, v.c).length; f.push(['tr:dothag', Math.min(3, oa) / 3]); f.push(['tr:dmyag', Math.min(3, g.agentsAt(p, v.c).length) / 3]);
        f.push(['tr:from_myag', Math.min(3, g.agentsAt(p, a.city).length) / 3]);
        f.push(['tr:side:' + ctx.side + ':gate', c.gate / 7]);
        break;
      }
      case 'sealkill': {
        if (!v) { f.push(['sk:cancel', 1]); break; }
        f.push(['sk:' + v.k, 1]); f.push(['sk:' + v.k + ':' + ctx.side, 1]);
        const ci = v.a.city; if (ci >= 0) { f.push(['sk:' + v.k + ':gate', CITIES[ci].gate / 7]); f.push(['sk:' + v.k + ':ctl', CITIES[ci].control / 6]); }
        f.push(['sk:' + v.k + ':ins', ctx.ins / 3]); f.push(['sk:' + v.k + ':agent:' + v.a.t, 1]);
        f.push(['sk:' + v.k + ':vpf', ctx.vpf]);
        break;
      }
      case 'cards': {
        f.push(['cards:n', o.cards.length / 4]);
        for (const s of o.v.set) { if (s.kind === 'card') { const d = defOf(s.card); f.push(['cards:use:' + d.name, 1]); f.push(['cards:val', (d.res || []).length / 3]); if (d.text) f.push(['cards:texted', 1]); if (d.agent) f.push(['cards:agent', 1]); } else f.push(['cards:wh:' + s.key, 1]); }
        f.push(['cards:tot', o.v.total / 6]);
        const spare = (o.v.set.length ? 1 : 0); f.push(['cards:spare', p.hand.length - o.v.set.length]);
        break;
      }
      case 'discard': {
        if (v && v.u) { const d = defOf(v); f.push(['dc:' + d.name, 1]); f.push(['dc:res', (d.res || []).length / 3]); if (d.agent) f.push(['dc:agent', 1]); }
        else if (v && v.c) { f.push(['dc:' + defOf(v.c).name, 1]); }
        break;
      }
      case 'choice': case 'yesno': case 'number': default: {
        const lbl = String(o.label).replace(/[0-9]+/g, '#').slice(0, 48);
        f.push([K + ':lbl:' + lbl, 1]); f.push([K + ':lbl:' + lbl + ':' + ctx.side, 1]);
        if (typeof v === 'number') f.push([K + ':val', v / 4]);
        if (v && v.q) { f.push([K + ':pl', 1]); f.push([K + ':plvp', v.q.vp / ctx.thr]); }
        break;
      }
    }
    return f;
  }

  class Policy {
    constructor(w, temp, opts) { this.w = w || {}; this.temp = temp === undefined ? 1 : temp; this.opts = Object.assign({ greedyEps: 0 }, opts); this.rng = Math.random; }
    score(fs) { let s = 0; const w = this.w; for (const [k, v] of fs) { const x = w[k]; if (x) s += x * v; } return s; }
    // devuelve {resp, rec} ; rec = datos para aprender
    decide(g, pr, rng) {
      rng = rng || this.rng;
      const p = g.P[pr.p] || g.P[0]; const ctx = ctxOf(g, p);
      const feats = pr.opts.map((o, i) => features(g, pr, o, i, ctx));
      const sc = feats.map(fs => this.score(fs));
      if (pr.multi) {
        const chosen = []; const probs = [];
        for (let i = 0; i < sc.length; i++) { const pr1 = 1 / (1 + Math.exp(-(sc[i] + (pr.k === 'discard' ? -0.5 : 0)) / this.temp)); probs.push(pr1); if (rng() < pr1) chosen.push(i); }
        while (chosen.length < pr.min) { let b = -1, bp = -1; for (let i = 0; i < sc.length; i++) if (chosen.indexOf(i) < 0 && probs[i] > bp) { bp = probs[i]; b = i; } if (b < 0) break; chosen.push(b); }
        while (chosen.length > pr.max) chosen.pop();
        return { resp: chosen, rec: { multi: true, feats, chosen: chosen.slice(), probs } };
      }
      for (let q = 0; q < sc.length; q++) if (!isFinite(sc[q])) sc[q] = 0;
      const t = this.temp; let mx = -1e9; for (const x of sc) if (x > mx) mx = x;
      const ex = sc.map(x => Math.exp((x - mx) / t)); const Z = ex.reduce((a, b) => a + b, 0); const pb = ex.map(x => x / Z);
      let i;
      if (this.opts.greedy) { i = sc.indexOf(mx); } else { let r = rng() * Z; i = 0; for (; i < ex.length - 1; i++) { r -= ex[i]; if (r <= 0) break; } }
      return { resp: i, rec: { feats, probs: pb, chosen: i } };
    }
  }

  // Estadísticas simples para elegir en "info" y prompts sin opciones útiles
  function runGame(opts, pol, hooks) {
    // pol: función (playerId) => Policy | null (null = aleatorio)
    const g = new E.Game(Object.assign({ humans: [] }, opts));
    const recs = {}; let steps = 0; let noProg = 0; let lastSig = '';
    const rng = (hooks && hooks.rng) || Math.random;
    while (g.pending && steps < (opts.maxSteps || 25000)) {
      const pr = g.pending; steps++;
      if (pr.k === 'info') { g.respond(0); continue; }
      const P = pol(pr.p);
      let out;
      if (!P) { // aleatorio
        if (pr.multi) { const n = pr.opts.length; const idx = [...Array(n).keys()].filter(() => rng() < 0.3); while (idx.length < pr.min && idx.length < n) idx.push(idx.length); out = { resp: idx.slice(0, pr.max) }; }
        else out = { resp: Math.floor(rng() * pr.opts.length) };
      } else out = P.decide(g, pr, rng);
      // anti-bucle: demasiados menús sin consumir acción => forzar pasar
      if (pr.k === 'menu') {
        const sig = g.s.turn + ':' + g.s.round + ':' + g.s.tm.actions + ':' + g.s.tm.acted + ':' + g.cur().hand.length;
        if (sig === lastSig) noProg++; else { noProg = 0; lastSig = sig; }
        if (noProg > 25) { const pi = pr.opts.findIndex(o => o.v.t === 'pass'); out = { resp: pi }; noProg = 0; }
      }
      if (out.rec && P && P.learn) { (recs[pr.p] = recs[pr.p] || []).push(out.rec); }
      g.respond(out.resp);
    }
    return { g, recs, steps };
  }

  // recompensa por jugador al terminar
  function rewards(g) {
    const s = g.s, res = s.result, r = {};
    if (!res) return r;
    if (s.solo) { r[0] = res.winners.length ? 1 : -0.6; const sd = res.players[0].total - res.elder; r[0] += 0.02 * Math.max(-15, Math.min(15, sd)); return r; }
    const mean = res.players.reduce((a, x) => a + x.total, 0) / res.players.length;
    for (const x of res.players) {
      let v = 0;
      if (res.winners.indexOf(x.id) >= 0) v = 1 / res.winners.length; else if (res.eliminated.indexOf(x.id) >= 0) v = -0.5;
      v += 0.03 * Math.max(-15, Math.min(15, x.total - mean));
      r[x.id] = v;
    }
    return r;
  }

  function learn(pol, recs, rew, baseline, lr, l2) {
    const w = pol.w;
    for (const pid of Object.keys(recs)) {
      const R = (rew[pid] === undefined ? 0 : rew[pid]) - baseline; const list = recs[pid]; if (!list.length) continue;
      const scale = lr * R / Math.sqrt(list.length);
      for (const rec of list) {
        if (rec.multi) {
          for (let i = 0; i < rec.feats.length; i++) { const a = rec.chosen.indexOf(i) >= 0 ? 1 : 0; const gcoef = (a - rec.probs[i]) * scale; if (!gcoef) continue; for (const [k, v] of rec.feats[i]) w[k] = (w[k] || 0) + gcoef * v; }
        } else {
          const n = rec.feats.length; if (n < 2) continue;
          // grad = phi(chosen) - sum p_i phi_i
          for (let i = 0; i < n; i++) { const c = ((i === rec.chosen) ? 1 : 0) - rec.probs[i]; if (Math.abs(c) < 1e-6) continue; const gcoef = c * scale; for (const [k, v] of rec.feats[i]) w[k] = (w[k] || 0) + gcoef * v; }
        }
      }
    }
    for (const k of Object.keys(w)) { let x = w[k]; if (!isFinite(x)) { delete w[k]; continue; } if (x > 6) x = 6; if (x < -6) x = -6; if (l2) x *= (1 - l2); if (Math.abs(x) < 1e-5) delete w[k]; else w[k] = x; }
  }

  const API = { Policy, runGame, rewards, learn, features, ctxOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.DPAI = API;
})(typeof window !== 'undefined' ? window : globalThis);
