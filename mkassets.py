import json,glob,os,warnings,colorsys
warnings.filterwarnings('ignore')
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
def tex(h): 
    f=glob.glob('tex/%s*.img'%h[:40]) or glob.glob('tex/*%s*.img'%h[-12:]); return f[0]
def save(im,path,w,q=72,png=False):
    im=im.copy(); im.thumbnail((w,w*4)) if im.width>=im.height else im.thumbnail((w*4,w))
    if png: im.save(path,optimize=True)
    else: im.convert('RGB').save(path,quality=q,optimize=True)
# tablero y pista
if not os.path.exists('web/img/board.jpg'):
    im=Image.open('tex/C42BED6B10402E62F0F222EB6E411F83E15B73AA.img').convert('RGB'); im.resize((2048,2039),Image.LANCZOS).save('web/img/board.jpg',quality=80,optimize=True)
    im=Image.open('tex/71E0714C4522CAF2613DA17D85DBA9645D099A2C.img').convert('RGB'); im.resize((700,2388),Image.LANCZOS).save('web/img/track.jpg',quality=80,optimize=True)
# cartas
idx=json.load(open('data/cards_index.json')); seen=set(); manifest={}
for e in idx:
    key=(e['kind'],e['group'])
    if key in seen: continue
    seen.add(key)
    out='web/img/c/%s_%d.jpg'%(e['kind'][:3],e['group'])
    if not os.path.exists(out): save(Image.open(tex(e['face'])),out,420,70)
    manifest.setdefault(e['kind'],{})[str(e['group'])]=out.replace('web/','')
backs={'start':'5BDD8224','primary':'5BDD8224','city':'5BDD8224','mythos':'8FBEA3CF','behavior':'B91204F8','elder':'F7EFC3C6','allegiance':'65B9EEF6','aid':'E3E7C2F3'}
bk={}
for e in idx:
    if e['kind'] in bk: continue
    out='web/img/c/back_%s.jpg'%e['kind'][:3]
    if not os.path.exists(out): save(Image.open(tex(e['back'])),out,420,70)
    bk[e['kind']]=out.replace('web/','')
# cultistas (cartas por ambos lados) y cartas especiales
cult={}
for name,(f,b) in {'cultist1':('CC1AE6DD','EEF3047C'),'cultist2':('B105F99D','D9F520F3')}.items():
    for side,h in (('u',f),('r',b)):
        out='web/img/c/%s_%s.jpg'%(name,side)
        if not os.path.exists(out): save(Image.open(tex(h)),out,420,70)
    cult[name]={'u':'img/c/%s_u.jpg'%name,'r':'img/c/%s_r.jpg'%name}
# fichas (frente/dorso)
toks=json.load(open('tokens.json')); tk=[]
for i,t in enumerate(toks):
    fo='web/img/t/%d_f.png'%i; bo='web/img/t/%d_b.png'%i
    if not os.path.exists(fo): save(Image.open(tex(t[1])).convert('RGBA'),fo,200,png=True)
    if not os.path.exists(bo): save(Image.open(tex(t[2])).convert('RGBA'),bo,200,png=True)
    tk.append({'f':fo.replace('web/',''),'b':bo.replace('web/','')})
# fichas de cordura
for nm,h in (('ins','6568CE9D3C88B8714E4E11B8ED0A0DC099C160E3'),('san','892433F2CA8FC4AF9B2519DFF96B6AE38CA19C0A')):
    out='web/img/t/%s.png'%nm
    if not os.path.exists(out): save(Image.open('tex/%s.img'%h).convert('RGBA'),out,128,png=True)
# paneles de jugador
def sz(f):
    try: return Image.open(f).size
    except Exception: return None
dash=[f for f in glob.glob('tex/*.img') if sz(f)==(2551,2062)]
print('dashboards',len(dash))
cols=[]
for f in dash:
    im=Image.open(f).convert('RGB').resize((64,52)); px=list(im.getdata())
    r=sum(p[0] for p in px)/len(px); g=sum(p[1] for p in px)/len(px); b=sum(p[2] for p in px)/len(px)
    cols.append((f,(r,g,b)))
json.dump({'cards':manifest,'backs':bk,'cult':cult,'tokens':tk,'dash':[(f,c) for f,c in cols]},open('web/assets.json','w'),indent=0)
print('ok',sum(len(v) for v in manifest.values()))
