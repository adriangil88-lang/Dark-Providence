const {play}=require('./random.js'); const t=Date.now(); let st=0;
for(let s=1;s<=20;s++){const r=play({n:3,seed:s,humans:[]},s,20000); st+=r.steps;}
console.log('20 partidas',Date.now()-t,'ms, prompts',st);
