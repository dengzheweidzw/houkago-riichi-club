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
TABLE_STYLES = (
    'table.css', 'anime-room.css', 'anime-board.css', 'fx.css', 'meld.css',
    'skills-state.css', 'waits.css', 'table-v2.css', 'skill-scene.css',
    'board-finish.css', 'tile-finish.css', 'win-show.css', 'situation.css', 'national-felt.css', 'cup.css', 'career.css', 'daily.css', 'bonds.css',
)
LOBBY_STYLES = (
    'lobby.css', 'records.css', 'lobby-v2.css', 'gallery.css', 'portraits.css',
    'draft-studio.css', 'scenery.css', 'feedback.css', 'cup-entry.css', 'club.css', 'wardrobe.css',
)
LOBBY_SCRIPTS = (
    'cast.js', 'nationals.js', 'styles-ai.js', 'rules.js', 'tiles.js', 'career.js', 'records.js', 'schools.js', 'rooms.js',
    'portrait-rigs.js', 'cup-save.js', 'club.js', 'lobby.js', 'cup-entry.js', 'gallery.js', 'portraits.js', 'skill-audio.js', 'music.js',
)
TABLE_SCRIPTS = (
    'tactical.js', 'game.js', 'mastery.js', 'career-ui.js', 'national-story.js', 'national-felt.js', 'cup.js', 'targets.js', 'banter.js', 'situation.js', 'fx.js', 'table.js', 'skill-lines.js',
    'skill-nature.js', 'skill-magic.js', 'skill-sound.js', 'skill-scene.js', 'win-show.js',
    'letters.js', 'daily.js', 'wardrobe.js', 'bonds.js',
)
VOICE_DIRS = ('voice', 'voice-ja')
SCENERY = ['hero', 'clubroom', 'sakura', 'rain', 'lodge', 'snow', 'arena']
EXTRA_IMAGES = ('discard-hand.webp', 'discard-release.webp', 'letters.webp')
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
    art.extend('assets/' + filename for filename in EXTRA_IMAGES)
    art.extend(f'assets/{folder}/{name}.mp3' for folder in VOICE_DIRS for name in names[:-len(SCENERY)])
    return art


def build_worker(names, stylesheet, script, table_css, table_js):
    core = ['index.html', stylesheet, script, table_css, table_js, 'manifest.webmanifest',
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


def build_online(shell, css, js, table_styles, table_code, names):
    table_css = write_bundle('web/table.css', table_styles)
    table_js = write_bundle('web/table.js', table_code)
    table_loader = read_source('table-pack.js').replace('__TABLE_CSS__', table_css).replace('__TABLE_JS__', table_js)
    stylesheet = write_bundle('web/game.css', css + '\n' + read_source('online.css'))
    size = sum((ROOT / path).stat().st_size for path in artwork_paths(names))
    installer = read_source('install.js').replace('__ART_MB__', f'{size / 1_000_000:.1f}')
    code = '\n'.join(('window.onlineArt=true;', table_loader, js, installer, "window.arrival('game');"))
    script = write_bundle('web/game.js', code)
    # Use the exact same time boundaries for the preload hints and the room picker.
    clock = re.search(r'const byHour=([^;]+);', read_source('rooms.js')).group(1)
    hints = read_source('launch.js').replace('__ROOM_CLOCK__', clock)
    hints = hints.replace('__CAST_IDS__', json.dumps(names[:-len(SCENERY)]))
    hints = hints.replace('__ROOM_IDS__', json.dumps(SCENERY[1:]))
    head = (read_source('launch.html') +
            '<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="apple-touch-icon" href="assets/icon-192.png">\n'
            f'<link rel="preload" as="style" href="{stylesheet}">\n'
            f'<link rel="stylesheet" id="lobbyStyle" href="{stylesheet}" media="print" '
            '''onload="this.onload=null;this.media='all';arrival('css')" onerror="arrival('error')">\n'''
            f'''<script defer src="{script}" onerror="arrival('error')"></script>\n'''
            f'<script>{hints}</script>')
    html = shell.replace('<style>/*__CSS__*/</style>', head)
    html = html.replace('<script>/*__JS__*/</script>', '')
    html = html.replace('<body>', '<body><noscript>请在浏览器中启用 JavaScript 以开始牌局。</noscript>'
                        '<div id="arrival"><div><i></i><i></i><i></i><b>雀一下</b>'
                        '<p role="status">正在加载大厅…</p><button type="button" hidden onclick="location.reload()">重新加载</button></div></div>')
    links = ('<div class="offline-links">'
             '<button class="offline-install" type="button" id="openInstall">安装与缓存</button>'
             '<a class="offline-download" href="./offline.html" download>下载离线版</a></div>')
    html = html.replace('</footer>', links + '</footer>')
    write_output('index.html', html)
    build_worker(names, stylesheet, script, table_css, table_js)


def build_offline(shell, css, js, names):
    clips = {f'{folder}/{name}': base64.b64encode((ASSETS / folder / (name + '.mp3')).read_bytes()).decode('ascii')
             for folder in VOICE_DIRS for name in names[:-len(SCENERY)]}
    js = js.replace('/*__CLIPS__*/null', json.dumps(clips, separators=(',', ':')))
    for filename in EXTRA_IMAGES:
        encoded_image = base64.b64encode((ASSETS / filename).read_bytes()).decode('ascii')
        css = css.replace('../assets/' + filename, 'data:image/webp;base64,' + encoded_image)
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
    def join(files):
        return '\n'.join(read_source(name) for name in files)

    names = image_names()
    css = join(LOBBY_STYLES)
    js = join(LOBBY_SCRIPTS).replace('/*__ART__*/null', 'window.gameArt')
    table_styles, table_code = join(TABLE_STYLES), join(TABLE_SCRIPTS) + '\nClub.start();'
    build_online(shell, css, js, table_styles, table_code, names)
    build_offline(shell, table_styles + '\n' + css, js + '\n' + table_code, names)


if __name__ == '__main__':
    build()
