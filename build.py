"""Build the GitHub Pages game and its self-contained offline edition."""

import base64
import hashlib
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
    'records.css', 'table-v2.css', 'lobby-v2.css', 'gallery.css', 'portraits.css', 'skill-scene.css',
    'draft-studio.css', 'board-finish.css', 'tile-finish.css', 'scenery.css',
)
SCRIPTS = (
    'cast.js', 'rules.js', 'tiles.js', 'tactical.js',
    'game.js', 'fx.js', 'records.js', 'schools.js', 'rooms.js', 'portrait-rigs.js',
    'table.js', 'lobby.js', 'gallery.js', 'portraits.js', 'skill-lines.js',
    'skill-nature.js', 'skill-magic.js', 'skill-sound.js', 'skill-audio.js', 'skill-scene.js',
)
VOICE_DIRS = ('voice', 'voice-ja')
SCENERY = ['hero', 'clubroom', 'sakura', 'rain', 'lodge', 'snow', 'arena']
HAND_IMAGES = ('discard-hand.webp', 'discard-release.webp')
IMAGE_SUFFIXES = ('.avif', '-mini.webp')


def read_source(filename):
    return (SOURCE / filename).read_text(encoding='utf-8')


def encode(data):
    # Keep the payload safe inside the inline script element.
    return base64.b85encode(data).decode('ascii').replace('<', '.')


def image_names():
    characters = re.findall(r'''\bid\s*:\s*['"]([^'"]*)['"]''', read_source('cast.js'))
    names = characters + SCENERY
    if len(characters) < 4 or len(names) != len(set(names)):
        raise ValueError('At least four different characters and two scene images are required.')
    if not all(re.fullmatch(r'[a-z][a-z0-9_-]*', name) for name in names):
        raise ValueError('Invalid image ID in cast.js.')

    return names


def pack_images(names):
    formats = []
    for suffix in IMAGE_SUFFIXES:
        images = {name: encode((ASSETS / (name + suffix)).read_bytes()) for name in names}
        formats.append(images)
    return json.dumps(formats, separators=(',', ':'))


def write_output(filename, content):
    path = ROOT / filename
    path.parent.mkdir(parents=True, exist_ok=True)
    data = content.encode('utf-8')
    path.write_bytes(data)
    print(f'Built {filename} ({len(data):,} bytes)')


def write_bundle(filename, content):
    write_output(filename, content)
    digest = hashlib.sha256(content.encode('utf-8')).hexdigest()[:16]
    return f'{filename}?v={digest}'


def artwork_paths(names):
    art = ['assets/' + name + suffix for name in names for suffix in IMAGE_SUFFIXES]
    art.extend('assets/' + filename for filename in HAND_IMAGES)
    art.extend(f'assets/{folder}/{name}.mp3' for folder in VOICE_DIRS for name in names[:-len(SCENERY)])
    return art


def build_worker(names, stylesheet, script):
    core = ['index.html', stylesheet, script, 'manifest.webmanifest',
            'assets/icon-192.png', 'assets/icon-512.png']
    art = artwork_paths(names)

    def digest(path):
        data = (ROOT / path.split('?')[0]).read_bytes()
        return base64.b64encode(hashlib.sha256(data).digest()).decode('ascii')

    # Only the tiny worker index contains the hashes. The game never embeds web artwork.
    worker = read_source('service-worker.js')
    for marker, paths in [('__APP_SHELL__', core), ('__ARTWORK__', art)]:
        listing = {path: digest(path) for path in paths}
        worker = worker.replace(marker, json.dumps(listing, separators=(',', ':')))
    write_output('sw.js', worker)


def build_online(shell, css, js, names):
    stylesheet = write_bundle('web/game.css', css + '\n' + read_source('online.css'))
    size = sum((ROOT / path).stat().st_size for path in artwork_paths(names))
    installer = read_source('install.js').replace('__ART_MB__', f'{size / 1_000_000:.1f}')
    script = write_bundle('web/game.js', 'window.onlineArt=true;\n' + js + '\n' + installer)
    head = ('<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="apple-touch-icon" href="assets/icon-192.png">\n'
            f'<link rel="stylesheet" href="{stylesheet}">\n'
            f'<script defer src="{script}"></script>')
    html = shell.replace('<style>/*__CSS__*/</style>', head)
    html = html.replace('<script>/*__JS__*/</script>', '')
    html = html.replace('<body>', '<body><noscript>请在浏览器中启用 JavaScript 以开始牌局。</noscript>')
    links = ('<div class="offline-links">'
             '<button class="offline-install" type="button" id="openInstall">安装与缓存</button>'
             '<a class="offline-download" href="./offline.html" download>下载离线版</a></div>')
    html = html.replace('</footer>', links + '</footer>')
    write_output('index.html', html)
    build_worker(names, stylesheet, script)


def build_offline(shell, css, js, names):
    clips = {f'{folder}/{name}': base64.b64encode((ASSETS / folder / (name + '.mp3')).read_bytes()).decode('ascii')
             for folder in VOICE_DIRS for name in names[:-len(SCENERY)]}
    js = js.replace('/*__CLIPS__*/null', json.dumps(clips, separators=(',', ':')))
    for filename in HAND_IMAGES:
        hand_image = base64.b64encode((ASSETS / filename).read_bytes()).decode('ascii')
        css = css.replace('../assets/' + filename, 'data:image/webp;base64,' + hand_image)
    js = js.replace("type:'image/webp'", 'type:window.gameImageType')
    js = js.replace("'data:image/webp;base64,'", "'data:'+window.gameImageType+';base64,'")
    raw = json.dumps([css, js], ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    compressor = zlib.compressobj(9, wbits=-15)
    payload = compressor.compress(raw) + compressor.flush()

    boot = read_source('boot.js').rstrip('\n')
    boot = boot.replace('MEDIA_ASSETS', pack_images(names))
    boot = boot.replace('DEFLATE_DATA', encode(payload)).replace('UNPACKED_SIZE', str(len(raw)))
    loader = '\n'.join((read_source('unpack.js'), read_source('compact-media.js'), boot))
    initial_style = '<style id="app-css">html{background:#191620;color:#fff7f2}body{margin:0}#lobby,#game,#overlay{display:none}</style>'
    html = shell.replace('<style>/*__CSS__*/</style>', initial_style)
    html = html.replace('/*__JS__*/', loader)
    html = html.replace('<body>', '<body><noscript>请在浏览器中启用 JavaScript 以开始离线牌局。</noscript>')
    write_output('offline.html', html)


def build():
    shell = read_source('shell.html')
    css = '\n'.join(read_source(name) for name in STYLES)
    js = '\n'.join(read_source(name) for name in SCRIPTS).replace('/*__ART__*/null', 'window.gameArt')
    names = image_names()
    build_online(shell, css, js, names)
    build_offline(shell, css, js, names)


if __name__ == '__main__':
    build()
