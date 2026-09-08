"""Subset actual glyph outlines and merge Fontsource slices per family/weight.

Invoked by prune_fonts.mjs using the project uv environment. Source package
fonts are untouched. Generated fonts remain OFL licensed.
"""
import json
import sys
import tempfile
from pathlib import Path

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
request = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
output_dir = ROOT / 'src/generated-fonts'
output_dir.mkdir(parents=True, exist_ok=True)
groups = {}
for face in request['faces']:
    groups.setdefault((face['family'], face['weight']), []).append(face)

results = []
for (family, weight), faces in groups.items():
    available = set()
    paths = []
    with tempfile.TemporaryDirectory(prefix='font-subset-', dir=Path(sys.argv[1]).resolve().parent) as working:
        for index, face in enumerate(faces):
            font = TTFont(ROOT / 'src' / face['relativeFile'])
            wanted = set(request['codePoints']) & set(font.getBestCmap())
            if not wanted:
                font.close()
                continue
            available.update(wanted)
            options = subset.Options()
            # This display font set uses default CJK shapes. Removing contextual
            # tables avoids importing unused alternate forms from every slice.
            options.layout_features = []
            options.notdef_glyph = True
            subsetter = subset.Subsetter(options=options)
            subsetter.populate(unicodes=wanted)
            subsetter.subset(font)
            for table in ('GSUB', 'GPOS', 'GDEF', 'BASE', 'DSIG'):
                if table in font:
                    del font[table]
            font.flavor = None
            path = Path(working) / f'{index}.ttf'
            font.save(path)
            font.close()
            paths.append(str(path))
        merged = Merger().merge(paths)
        merged.flavor = 'woff2'
        name = f'{family.lower().replace(" ", "-")}-{weight}.woff2'
        destination = output_dir / name
        merged.save(destination)
        merged.close()
        check = TTFont(destination)
        missing = available - set(check.getBestCmap())
        if missing:
            raise RuntimeError(f'{name}: lost glyphs {sorted(missing)}')
        for character in request['requiredText']:
            if ord(character) not in check.getBestCmap():
                raise RuntimeError(f'{name}: missing required character {character}')
        check.close()
        results.append({'family': family, 'weight': weight, 'name': name,
                        'bytes': destination.stat().st_size, 'glyphCoverage': len(available)})
print(json.dumps(results))
