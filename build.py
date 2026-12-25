"""Make a single portable HTML file. Requires Python 3.9 or later, no external packages."""
import base64
import hashlib
from pathlib import Path
import sys

root = Path(__file__).resolve().parent
source = root / 'src'
page = (source / 'page.html').read_text(encoding='utf-8')
styles = []
notices = []
for stem, family, weights in (('brico', 'Brico', [800]), ('dm', 'DM', [400, 600, 700])):
    license_text = (root / 'licenses' / (stem + 'license.txt')).read_text(encoding='utf-8')
    notices.append(license_text.replace('--', '—'))
    for weight in weights:
        data = (root / 'assets' / f'{stem}{weight}.ttf').read_bytes()
        body = base64.b64encode(data).decode('ascii')
        styles.append('@font-face{font-family:' + family + ';font-weight:' + str(weight) +
                      ';font-style:normal;font-display:swap;src:url(data:font/ttf;base64,' +
                      body + ') format("truetype")}')
blocks = {'FONTDATA': '\n'.join(styles), 'LICENSE': '\n'.join(notices),
          'THEME': (source / 'theme.css').read_text(encoding='utf-8')}
for name in ['app', 'draw', 'engine']:
    blocks[name.upper()] = (source / (name + '.js')).read_text(encoding='utf-8')
for key, content in blocks.items():
    marker = f'/*{key}*/'
    if page.count(marker) != 1:
        raise ValueError('Expected exactly one copy of ' + marker)
    page = page.replace(marker, content)
result = page.encode('utf-8')
target = root / 'index.html'
if sys.argv[1:] == ['--check']:
    if target.read_bytes() != result:
        raise SystemExit('The bundled file differs. Run python3 build.py first.')
elif not sys.argv[1:]:
    target.write_bytes(result)
else:
    raise SystemExit('Usage: python3 build.py [--check]')
print('index.html', len(result), 'bytes', hashlib.sha256(result).hexdigest())
