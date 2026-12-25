"""Pack the original Noeul scene and the valley additions into a single offline game."""
from pathlib import Path
from argparse import ArgumentParser
import base64, json, mimetypes, re
HERE=Path(__file__).resolve().parent
parser=ArgumentParser()
parser.add_argument('--root',type=Path,default=HERE.parents[1])
parser.add_argument('--out',type=Path,default=Path('Noeul_Valley.html'))
args=parser.parse_args()
root=args.root
def text(p): return p.read_text(encoding="utf8")
def encoded(p): return base64.b64encode(p.read_bytes()).decode()
def script(s): return '<script>\n'+s.replace('</script',r'<\/script')+'\n</script>'
def section(s,a,b): return s[s.index(a):s.index(b,s.index(a))]
def patch(s,old,new):
    if s.count(old)!=1: raise ValueError('Recheck upstream hook: '+old)
    return s.replace(old,new)

base=text(root/'js/04v-village.js')
art=text(root/'js/04w-village-art.js')
env=text(root/'js/04x-village-env.js').split('function vlEnvReset()')[0]
# Keep the original 33 plant, rock and tree models with their relative dependencies.
urls={}
for f in sorted((root/'env/nature').rglob('*')):
    if f.suffix in ('.gltf','.jpg','.png','.bin'):
        urls[f.relative_to(root).as_posix()]=[mimetypes.guess_type(f.name)[0] or 'application/octet-stream',encoded(f)]
for f in (root/'env/nature').glob('*.gltf'):
    doc=json.loads(text(f))
    for child in doc.get('buffers',[])+doc.get('images',[]):
        if child.get('uri') and not child['uri'].startswith('data:'):
            assert (f.parent/child['uri']).resolve().relative_to(root.resolve()).as_posix() in urls
models={k:encoded(root/'models'/name) for k,name in [('lumi','p2/Lumi9.glb'),('knight','p2/RedScarfKnight5.glb'),('fox','pets/maple_fox_v10.glb')]}
assets="const packagedModels="+json.dumps(models)+", plantFiles="+json.dumps(urls)+";"
# Reuse the village renderer. Only the old lobby, fallback primitives and school network are omitted.
v=base.split('  /* 장소 이름표')[0]+'\n  extendValley(R); vlParticles(R); vlGroundFinish(); vlEnvBuild(R); VL.built=true;\n}\n'+section(base,'const VL_NAT=[','function villageReset()')
v=v[:v.index('  const ltex=')]+'  vlNatureTrees();\n'+v[v.index('  /* 집 */'):]
v=v[:v.index('  if (VL.natOK) vlNatureGround')]+'  vlNatureGround();\n'+v[v.index('  // 소품\n'):]
v=v[:v.index('  for (let i=0;i<80;i++){ const a=i/80')] + v[v.index('  [[-16,-30'):]
v=patch(v,'[-44,26,1.05','[-52,27,1.05')
v=patch(v,'VL_MAP=140','VL_MAP=284')
v=patch(v,'const MS=512','const MS=1024')
v=patch(v,'const a=A.getContext','maskValley(A,MS);const a=A.getContext')
v=patch(v,'out.data[i+2]=0;', 'out.data[i+2]=heightChannel(i>>2,MS);')
v=patch(v,'vec3(root.x,0.,root.y)','vec3(root.x,mk.b*17.-4.,root.y)')
v=patch(v,'const GMAX=240000','const GMAX=93000')
v=patch(v,'function vlFree(x,z,pad){','function vlFree(x,z,pad){ if (newReserve(x,z,pad))return false;')
v=patch(v,'let v=inF(x,y,z,rad);','if(!withinRange(x,z,r,rad)){if(vis[i]){vis[i]=0;ch=true}continue} let v=inF(x,y,z,rad);')
v=patch(v,'natCullReg(im,sh,natQKind(name,opt));','natCullReg(im,sh,natQKind(name,opt));r.kind=name;')
v=patch(v,'vec3 wp=vec3(root.x,mk.b*17.-4.,root.y)', 'vec3 wp=vec3(root.x,mk.b*17.-4.-.023,root.y)')
art=patch(art,'new THREE.PlaneGeometry(VL_MAP,VL_MAP)','rollingGround()')
art=patch(art,'VL.gcv={R:cR','drawValley(cR,cB,S); VL.gcv={R:cR')
art=patch(art,'par.add(water);','par.add(water); VL.waterMaterial=water.material;')
art=art.replace('🛒 상점','노을 상점').replace('const S=1024, mp=v=>(v/VL_MAP','const S=1536, mp=v=>(v/VL_MAP')
art=art.replace('VL.miniSrc=vlCanvas(1024,1024','VL.miniSrc=vlCanvas(S,S')
env=patch(env,'const pools=[];', 'const pools=extraLamps.slice();')
def convert(s):
    return s.replace('#include <tonemapping_fragment>','#include <tonemapping_fragment>\n        #include <encodings_fragment>')
modules=['common','land','craft','buildings','districts','travel','people','panels','test','game']
code='\n'.join([convert(v),convert(art),env]+[text(HERE/(name+'.js')) for name in modules])
parts=[script(text(root/'lib'/name)) for name in ['three.min.js','GLTFLoader.js','SkeletonUtils.js']]
parts += [script(assets),script("(()=>{\n'use strict';\n"+code+"\n})();")]
args.out.write_text(patch(text(HERE/'index.html'),'<!-- WORLD -->','\n'.join(parts)),encoding='utf8')
print(args.out,args.out.stat().st_size)

