"""Build the offline village benchmark from the current game. Python 3.9+, no dependencies."""
import base64
import json
import mimetypes
from pathlib import Path
import re
import sys
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUTPUT = Path(sys.argv[1]) if len(sys.argv) == 2 else ROOT / "Noeul_25.html"


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def once(source, key, replacement):
    if source.count(key) != 1:
        raise ValueError(f"Check benchmark integration for {key!r}")
    return source.replace(key, replacement)


def manifest():
    world = read("js/03-world.js")
    village = read("js/04v-village.js")

    def strings(text, name):
        decl = re.search(r"const\s+" + name + r"\s*=([^;]+);", text)
        if not decl:
            raise ValueError(f"Missing {name}")
        return re.findall(r"'([^']+)'", decl[1])

    names = {x.split("?")[0] for x in strings(world, "MODEL_FILES")}
    names.update("env/" + x + ".gltf" for x in strings(world, "ENV_FILES"))
    slim = set(strings(village, "VL_NAT_S"))
    for n in strings(village, "VL_NAT"):
        names.add("env/nature/" + n + ("_s" if n in slim else "") + ".gltf")
    names.update(["env/nature/tex/Leaves_NormalTree.png", "env/nature/tex/Leaves_TwistedTree.png",
                  "models/p2/Lumi9.glb", "models/p2/RedScarfKnight5.glb",
                  "models/parts_rogue.glb", "models/pets/maple_fox_v10.glb",
                  "models/p2/staff.glb", "models/p2/bow_withString.glb", "models/p2/sword_1handed.glb"])
    for job in ("knight", "ranger", "mage"):
        names.add(f"models/p2/tex/{job}_texture.png")
    for name in sorted(names):
        path = ROOT / name
        if path.suffix == ".glb":
            raw = path.read_bytes()
            doc = json.loads(raw[20:20 + int.from_bytes(raw[12:16], "little")])
        elif path.suffix == ".gltf":
            doc = json.loads(read(name))
        else:
            continue
        for part in doc.get("images", []) + doc.get("buffers", []):
            url = part.get("uri", "")
            if url and not url.startswith("data:"):
                dep = (path.parent / unquote(url)).resolve().relative_to(ROOT)
                names.add(dep.as_posix())
    return sorted(names)


def pack():
    files = {}
    for name in manifest():
        path = (ROOT / name).resolve()
        if path.relative_to(ROOT).parts[0] not in ("env", "models"):
            raise ValueError(name)
        mime = mimetypes.guess_type(name)[0] or "application/octet-stream"
        files[name] = [mime, base64.b64encode(path.read_bytes()).decode("ascii")]
    return json.dumps(files, separators=(",", ":"))


def script(code):
    return "<script>" + code.replace("</script", r"<\/script") + "\n</script>"


def build():
    page = read("index.html")
    sources = [src.split("?")[0] for src in re.findall(r'<script src="([^"]+)"></script>', page)]
    # Keep the real DOM, game code, shader passes and model loaders. No external dependencies.
    page = re.sub(r'<link [^>]*>|<script src="[^"]+"></script>', "", page)
    policy = ("default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; "
              "img-src data: blob:; connect-src data: blob:; base-uri 'none'; form-action 'none'")
    page = once(page, "<title>사회 게임 RPG</title>",
                f'<meta http-equiv="Content-Security-Policy" content="{policy}">\n'
                '<title>노을 마을 · 25인 성능 테스트</title><style>' + read("style.css") + "</style>")
    parts = [(HERE / "panel.html").read_text(encoding="utf-8")]
    for src in sources:
        if not src.startswith(("lib/", "js/")):
            continue
        code = read(src)
        if src.startswith("js/"):
            code = re.sub(r"\blocalStorage\b", "vbtStore", code)
        if src == "js/03-world.js":
            key = "const loadMgr=new THREE.LoadingManager();"
            code = once(code, key, key + "\nloadMgr.setURLModifier(vbtURL);")
        elif src == "js/10-shop.js":
            code = once(code, 'i.src=`models/p2/tex/${n}.png?v=2`', 'i.src=vbtURL(`models/p2/tex/${n}.png`)')
        elif src == "js/11-gate-editor.js":
            code = once(code, "\ninitFirebase();", "")
        elif src == "js/13-loop.js":
            code = once(code, "villageFrame(dt,real,now);", "vbtFrame(dt,real,now);")
        parts.append(script(code))
        if src == "lib/three.min.js":
            loader = (HERE / "offline.js").read_text(encoding="utf-8")
            parts.append(script(once(loader, "/* ASSET_MAP */ null", pack())))
    parts.append(script((HERE / "benchmark.js").read_text(encoding="utf-8")))
    page = once(page, "</body>", "\n".join(parts) + "\n</body>")
    if "<script src=" in page:
        raise ValueError("Unexpected dependency")
    OUTPUT.write_text(page, encoding="utf-8")
    print(f"{OUTPUT}  {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    build()
