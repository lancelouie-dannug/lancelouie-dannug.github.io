"""Build the copy of the model that is uploaded as the claude.ai preview page.

    python3 binangonan-plaza/tools/make_preview.py OUTPUT_DIR

The preview loads three.js from a CDN instead of carrying the bundled copy in vendor/.
"""
import shutil
import sys
from pathlib import Path

CDN = "https://cdn.jsdelivr.net/npm/three@0.188.0"
SHIM = """// Preview copy: three.js comes from the CDN named in index.html's import map.
export * from 'three';
export { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
"""
SCRIPT = '<script type="module" src="scene.js"></script>'
IMPORT_MAP = (
    '<script type="importmap">{"imports":{"three":"%s/build/three.module.js",'
    '"three/addons/":"%s/examples/jsm/"}}</script>\n' % (CDN, CDN)
)

source = Path(__file__).resolve().parent.parent
out = Path(sys.argv[1])
(out / "vendor").mkdir(parents=True, exist_ok=True)
for name in ("scene.js", "blocks.js", "map-data.json"):
    shutil.copy(source / name, out / name)
html = (source / "index.html").read_text()
assert html.count(SCRIPT) == 1, "index.html no longer has the expected script tag"
(out / "index.html").write_text(html.replace(SCRIPT, IMPORT_MAP + SCRIPT))
(out / "vendor" / "three.bundle.min.js").write_text(SHIM)
print("wrote", out)
