const E=require('../dist/engine.js');
function rnd(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function play(opts,seed,maxSteps){
  const r=rnd(seed*7+1); const g=new E.Game(opts); let steps=0; const kinds={};
  while(g.pending && steps<maxSteps){
    const pr=g.pending; kinds[pr.k]=(kinds[pr.k]||0)+1; steps++;
    if(pr.k==='info'){g.respond(0);continue;}
    if(pr.multi){ const n=pr.opts.length; const k=Math.floor(r()*(Math.min(pr.max,n)+1)); const idx=[...Array(n).keys()].sort(()=>r()-0.5).slice(0,Math.max(pr.min,k)); g.respond(idx); continue;}
    let i=Math.floor(r()*pr.opts.length);
    if(pr.k==='menu'){ // evitar pasar demasiado
      const non=pr.opts.map((o,j)=>j).filter(j=>pr.opts[j].v.t!=='pass'&&pr.opts[j].v.t!=='discard'); if(non.length&&r()<0.9) i=non[Math.floor(r()*non.length)]; }
    g.respond(i);
  }
  return {g,steps,kinds};
}
module.exports={play};
if(require.main===module){
  const N=+process.argv[2]||20, n=+process.argv[3]||3; const solo=process.argv[4]==='solo';
  let errs={},ends={},over=0,turns=0;
  for(let s=1;s<=N;s++){
    try{ const {g,steps}=play({n,seed:s,solo,humans:[]},s,20000);
      if(g.over||g.s.over){over++; ends[g.s.endTrig]=(ends[g.s.endTrig]||0)+1; turns+=g.s.round;} else { ends['(no terminó, steps='+steps+')']=(ends['(no terminó, steps='+steps+')']||0)+1; }
    }catch(e){ const k=(e.stack||String(e)).split('\n').slice(0,3).join(' | '); errs[k]=(errs[k]||0)+1; }
  }
  console.log('terminadas',over,'/',N,'rondas medias',(turns/Math.max(1,over)).toFixed(1)); console.log('fines',ends); console.log('errores',errs);
}
