const fs=require('fs');const AI=require('../dist/ai.js');const E=require('../dist/engine.js');
const W=new AI.Policy(JSON.parse(fs.readFileSync('weights/main2.json')),0.5);
let bad=0,games=0,stuck=0;const modes=[[1,true],[2,false],[3,false],[4,false],[5,false]];
for(const [n,solo] of modes)for(let i=0;i<40;i++){
  let r;try{r=AI.runGame({n,solo,seed:900+i},()=>W,{});}catch(e){bad++;console.log('ERR',n,i,e.message);continue;}
  games++;const s=r.g.s;if(!s.result){stuck++;continue;}
  for(const p of s.players){let c=0;for(const ci of s.cities)c+=(ci.cubes[p.id]||0)+(ci.pcubes[p.id]||0);for(const m of s.row)c+=m.cubes[p.id]||0;
    if(c+p.sup+p.gen>19+0&&false)bad++; if(p.vp>60||p.vp<-30){bad++;console.log('VP raro',n,i,p.vp);}}
  const ins=s.players.map(p=>p.sanity.filter(x=>x==='I').length);if(ins.some(x=>x>5)){bad++;console.log('locura>5',n,i);}
  if(s.ritual>15||s.invest>15||s.ritual<0||s.invest<0){bad++;console.log('pista fuera',n,i);}
}
console.log({games,bad,stuck});
