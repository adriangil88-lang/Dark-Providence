const fs=require('fs'); const AI=require('../dist/ai.js');
const args=Object.fromEntries(process.argv.slice(2).map(a=>a.split('=')));
const GAMES=+args.games||500, N=+args.n||3, out=args.out||'weights/w.json', LR=+args.lr||0.3, TEMP=+args.temp||1, L2=+args.l2||0.00005;
const mode=args.mode||'mix'; const SNAP=(args.snap||'').split(',').filter(Boolean).map(Number); const DECAY=+args.decay||0; // mix: n variable
let w={}; if(args.init&&fs.existsSync(args.init)) w=JSON.parse(fs.readFileSync(args.init)); const start=+args.startGames||0;
const pol=new AI.Policy(w,TEMP); pol.learn=true;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
let base=0, t0=Date.now(), recent=[], endsum={};
function evalVs(nGames,nPl){ // política greedy vs aleatorios
  const g1=new AI.Policy(pol.w,0.3,{greedy:true}); let win=0,tot=0, wins1=0;
  for(let i=0;i<nGames;i++){ const seat=i%nPl; const solo=nPl===1;
    const r=AI.runGame({n:nPl,solo,seed:900000+i},p=>p===seat?g1:null,{rng:mulberry(i+7)});
    const res=r.g.s.result; if(!res)continue; tot++; if(res.winners.indexOf(seat)>=0) win++; }
  return win/Math.max(1,tot);
}
for(let gi=1;gi<=GAMES;gi++){
  const nPl = mode==='mix'?[2,3,3,4,5,1][gi%6]:N; const solo=nPl===1;
  const seed=start+gi*13+1; const rng=mulberry(seed);
  // 15%: un asiento aleatorio para robustez
  const randSeat = (!solo && rng()<0.15)? Math.floor(rng()*nPl):-1;
  const r=AI.runGame({n:nPl,solo,seed},p=>p===randSeat?null:pol,{rng});
  const rew=AI.rewards(r.g); const vals=Object.values(rew); const m=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0; base=0.99*base+0.01*m;
  const lrNow=LR*(DECAY?Math.max(0.15,1-DECAY*(start+gi)/200000):1);
  AI.learn(pol,r.recs,rew,solo?0.2:m,lrNow,L2);
  if(SNAP.indexOf(start+gi)>=0) fs.writeFileSync(out.replace('.json','_'+(start+gi)+'.json'),JSON.stringify(pol.w));
  const e=r.g.s.endTrig||'?'; endsum[e]=(endsum[e]||0)+1;
  if(gi%250===0){ const wr2=evalVs(60,2), wr3=evalVs(60,3), wr1=evalVs(40,1);
    console.log(`g=${start+gi} t=${((Date.now()-t0)/1000).toFixed(0)}s pesos=${Object.keys(pol.w).length} vs aleatorio: 2j=${wr2.toFixed(2)} 3j=${wr3.toFixed(2)} solo=${wr1.toFixed(2)}`);
    fs.writeFileSync(out,JSON.stringify(pol.w));
  }
}
fs.writeFileSync(out,JSON.stringify(pol.w)); console.log('fines',endsum);
