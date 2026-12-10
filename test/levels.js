const fs=require('fs'); const AI=require('../dist/ai.js');
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const L={easy:new AI.Policy(JSON.parse(fs.readFileSync(process.argv[2]||'weights/main_200.json')),2.5),
 medium:new AI.Policy(JSON.parse(fs.readFileSync(process.argv[3]||'weights/main_1500.json')),0.9),
 hard:new AI.Policy(JSON.parse(fs.readFileSync(process.argv[4]||'weights/main.json')),0.25,{greedy:false})};
const names=['easy','medium','hard']; const win={easy:0,medium:0,hard:0,rand:0}; const play={easy:0,medium:0,hard:0,rand:0};
const N=+process.argv[5]||150;
for(let i=0;i<N;i++){ const rot=i%3; const seats=[names[rot%3],names[(rot+1)%3],names[(rot+2)%3]];
  const r=AI.runGame({n:3,seed:5000+i},p=>L[seats[p]],{rng:mulberry(i+3)}); const res=r.g.s.result; if(!res)continue;
  seats.forEach((n,p)=>{play[n]++; if(res.winners.indexOf(p)>=0)win[n]+=1/res.winners.length;}); }
for(const n of names)console.log(n,(win[n]/play[n]).toFixed(3));
// vs random
for(const n of names){let w=0,t=0;for(let i=0;i<90;i++){const seat=i%3;const r=AI.runGame({n:3,seed:7000+i},p=>p===seat?L[n]:null,{rng:mulberry(i+9)});const res=r.g.s.result;if(!res)continue;t++;if(res.winners.indexOf(seat)>=0)w++;}console.log(n,'vs 2 aleatorios',(w/t).toFixed(2));}
for(const n of names){let w=0,t=0;for(let i=0;i<60;i++){const r=AI.runGame({n:1,solo:true,seed:8000+i},p=>L[n],{rng:mulberry(i+11)});const res=r.g.s.result;if(!res)continue;t++;if(res.winners.length)w++;}console.log(n,'solitario gana',(w/t).toFixed(2));}
