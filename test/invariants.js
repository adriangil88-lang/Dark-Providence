const E=require('../dist/engine.js'); const {play}=require('./random.js');
function check(g){
  const s=g.s, errs=[];
  s.players.forEach(p=>{
    let board=0; for(const c of s.cities){board+=c.cubes[p.id]||0;board+=c.pcubes[p.id]||0;} for(const r of s.row)board+=r.cubes[p.id]||0;
    const tot=p.sup+p.gen+(s.limbo[p.id]||0)+board; if(tot!==19)errs.push(`cubos P${p.id}=${tot}`);
    if(p.agents.length>6)errs.push('agentes>6'); if(p.agents.length+p.frames!==6)errs.push(`frames P${p.id}: ${p.agents.length}+${p.frames}`);
    if(p.sup<0||p.gen<0)errs.push('neg');
  });
  const seen=new Set(); const add=(c,w)=>{ if(seen.has(c.u))errs.push('dup '+c.u+' '+w); seen.add(c.u); };
  s.players.forEach(p=>{for(const z of ['hand','deck','discard','played'])p[z].forEach(c=>add(c,z)); (p.hoover||[]).forEach(c=>add(c,'hoover')); p.mythos.forEach(c=>add(c,'mythos'));});
  s.cities.forEach(c=>c.deck.forEach(x=>add(x,'citydeck'))); s.cache.forEach(x=>add(x,'cache')); s.cityCards.forEach(x=>add(x,'citycards')); s.mdeck.forEach(x=>add(x,'mdeck')); s.row.forEach(r=>add(r.card,'row')); s.removed.forEach(x=>{if(x.u)add(x,'removed')});
  // locks
  let locks=0; s.cities.forEach(c=>{if(c.lock)locks++; if(c.plock)locks++;}); s.row.forEach(r=>{if(r.lock)locks++;}); if(locks+s.locksLeft!==12)errs.push(`locks ${locks}+${s.locksLeft}`);
  // control tokens vs vp
  return errs;
}
let bad={}; const N=+process.argv[2]||30;
for(const n of [2,3,4,5,1]) for(let seed=1;seed<=N;seed++){
  const solo=n===1; const r=(function(){ let a=seed*31+n; return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();
  const g=new E.Game({n,solo,seed,humans:[]}); let st=0;
  while(g.pending&&st++<8000){
    const pr=g.pending; if(pr.k==='info'){g.respond(0);}
    else if(pr.multi){const m=pr.opts.length;const k=Math.floor(r()*(Math.min(pr.max,m)+1));g.respond([...Array(m).keys()].sort(()=>r()-0.5).slice(0,Math.max(pr.min,k)));}
    else{let i=Math.floor(r()*pr.opts.length); if(pr.k==='menu'){const non=pr.opts.map((o,j)=>j).filter(j=>pr.opts[j].v.t!=='pass'&&pr.opts[j].v.t!=='discard'); if(non.length&&r()<0.9)i=non[Math.floor(r()*non.length)];} g.respond(i);}
    if(g.s&&g.s.started){const e=check(g); for(const x of e){const k=x.replace(/\d+/g,'#'); if(!bad[k]){bad[k]={n,seed,step:st,ex:x,last:g.logs.slice(-4)};}}}
  }
}
console.log(JSON.stringify(bad,null,1).slice(0,3000)); console.log('tipos de fallo:',Object.keys(bad).length);
