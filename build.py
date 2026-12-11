"""Build the standalone game using Python's standard library."""

import base64
import json
import re
import zlib
from pathlib import Path


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / 'src'
ASSETS = ROOT / 'assets'
STYLES = (
    'lobby.css', 'table.css', 'anime-room.css', 'anime-board.css',
    'fx.css', 'meld.css', 'skills-state.css', 'waits.css',
)
SCRIPTS = (
    'cast.js', 'rules.js', 'tiles.js', 'tactical.js',
    'game.js', 'fx.js', 'table.js', 'lobby.js',
)


def read_source(filename):
    return (SOURCE / filename).read_text(encoding='utf-8')


def encode(data):
    # Keep the payload safe inside the inline script element.
    return base64.b85encode(data).decode('ascii').replace('<', '.')


def pack_images():
    characters = re.findall(r'''\bid\s*:\s*['"]([^'"]*)['"]''', read_source('cast.js'))
    names = characters + ['hero', 'clubroom']
    if len(characters) < 4 or len(names) != len(set(names)):
        raise ValueError('At least four different characters and two scene images are required.')
    if not all(re.fullmatch(r'[a-z][a-z0-9_-]*', name) for name in names):
        raise ValueError('Invalid image ID in cast.js.')

    formats = []
    for suffix in ('.avif', '-mini.webp'):
        images = {name: encode((ASSETS / (name + suffix)).read_bytes()) for name in names}
        formats.append(images)
    return json.dumps(formats, separators=(',', ':'))


def build():
    css = '\n'.join(read_source(name) for name in STYLES)
    for filename in ('discard-hand.webp', 'discard-release.webp'):
        hand_image = base64.b64encode((ASSETS / filename).read_bytes()).decode('ascii')
        css = css.replace('../assets/' + filename, 'data:image/webp;base64,' + hand_image)
    js = '\n'.join(read_source(name) for name in SCRIPTS)
    js = js.replace('/*__ART__*/', 'window.gameArt')
    js = js.replace("type:'image/webp'", 'type:window.gameImageType')
    js = js.replace("'data:image/webp;base64,'", "'data:'+window.gameImageType+';base64,'")
    raw = json.dumps([css, js], ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    compressor = zlib.compressobj(9, wbits=-15)
    payload = compressor.compress(raw) + compressor.flush()

    boot = read_source('boot.js').rstrip('\n')
    boot = boot.replace('MEDIA_ASSETS', pack_images())
    boot = boot.replace('DEFLATE_DATA', encode(payload)).replace('UNPACKED_SIZE', str(len(raw)))
    loader = '\n'.join((read_source('unpack.js'), read_source('compact-media.js'), boot))
    initial_style = '<style id="app-css">html{background:#191620;color:#fff7f2}body{margin:0}#lobby,#game,#overlay{display:none}</style>'
    html = read_source('shell.html').replace('<style>/*__CSS__*/</style>', initial_style)
    html = html.replace('/*__JS__*/', loader)
    html = html.replace('<body>', '<body><noscript>请在浏览器中启用 JavaScript 以开始离线牌局。</noscript>')
    output = ROOT / 'index.html'
    output.write_bytes(html.encode('utf-8'))
    print(f'Built {output.name} ({output.stat().st_size:,} bytes)')


if __name__ == '__main__':
    build()
