import os
parts=['e1_core','e2_game','e3_turn','e4_claim','e5_acts','e6_fns','e7_end','e8_api']
data=open('src/data.js').read().replace('if(typeof module!=="undefined")module.exports=DP_DATA;','')
out="(function(root){'use strict';\n"+data+"\n"
for p in parts: out+=open('src/%s.js'%p).read()+"\n"
out+="if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.DPEngine=API;\n})(typeof window!=='undefined'?window:globalThis);\n"
os.makedirs('dist',exist_ok=True); open('dist/engine.js','w').write(out); print(len(out))
import shutil; shutil.copy('src/ai.js','dist/ai.js')
