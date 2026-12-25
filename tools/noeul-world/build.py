"""Build a self-contained walkable map from the game's own art and actors."""
from pathlib import Path
import argparse, base64, json

HERE=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('--root',type=Path,default=HERE.parents[1])
parser.add_argument('--out',type=Path,default=Path('Noeul_Village.html'))
args=parser.parse_args()
def read(p):
    return p.read_text(encoding='utf-8')
def script(code):
    return '<script>\n'+code.replace('</script',r'<\/script')+'\n</script>'
def between(s,a,b):
    i=s.index(a)
    return s[i:s.index(b,i)]
# Share the same house, roof textures, lights, well and props as the main game.
source=read(args.root/'js/04w-village-art.js')
art=between(source,'const VL_AO','function vlBuildGround(')+between(source,'function vlLamp(','function vlProps(')
art=art.replace('🛒 상점','마을 시장')
html=read(HERE/'index.html')
assets={k:base64.b64encode((args.root/'models'/f).read_bytes()).decode('ascii') for k,f in
        [('lumi','p2/Lumi9.glb'),('knight','p2/RedScarfKnight5.glb'),('fox','pets/maple_fox_v10.glb')]}
parts=[script(read(args.root/'lib'/f)) for f in ('three.min.js','GLTFLoader.js','SkeletonUtils.js')]
parts.append(script('const packagedModels='+json.dumps(assets)+';'))
game='\n'.join([read(HERE/'common.js'),art,read(HERE/'town.js'),read(HERE/'districts.js'),read(HERE/'world.js'),read(HERE/'travel.js'),read(HERE/'panels.js'),read(HERE/'game.js')])
parts.append(script("(()=>{\n'use strict';\n"+game+'\n})();'))
assert html.count('<!-- WORLD -->')==1
html=html.replace('<!-- WORLD -->','\n'.join(parts))
args.out.write_text(html, encoding='utf-8')
print(args.out, args.out.stat().st_size)
