"""Pack the private preview's local RealityRipple/emoji archive. Requires Pillow."""
from io import BytesIO
import json
from pathlib import Path
import sys
from zipfile import ZipFile

from PIL import Image

REVISION = 'c71981d0e6dfa77d1e5662959d51e15f328612c1'
DEST = Path(__file__).resolve().parents[1] / 'public/emoji/art'
SIDE = 6
EXAMPLES = [
    '🫠 🥹 😭 🤠 🫶 🐸 🍑 💀', '😬 🤡 🙃 🫣 💅🏽 🦆 🍣 ❤️‍🔥',
    '🥰 🤭 😵‍💫 🥲 👀 🙌🏻 🪩 🦋', '🫡 🤥 🤪 😤 🧑🏾‍🚀 🦖 🌚 💌',
]
CELL = 80
SETS = ['apple', 'noto', 'whatsapp', 'oneui', 'facebook', 'twemoji']
LICENSES = ['APPLE', 'NOTO+BLOB', 'WHATSAPP', 'ONEUI', 'FACEBOOK', 'TWEMOJI-GRAPHICS+XERO']


def pack(archive):
    def read(name):
        return archive.read(f'emoji-{REVISION}/{name}')

    data = json.loads(read('list.min.json'))
    keys = [k for k, v in data.items() if v == 1 or 't' not in v]
    sequences = [''.join(chr(int(cp, 16)) for cp in k.split('-')) for k in keys]
    # Only one small sheet per vendor is needed for all example rows.
    lookup = dict(zip(sequences, keys))
    first = ' '.join(EXAMPLES).split()
    sequences = first + [s for s in sequences if s not in first]
    keys = [lookup[s] for s in sequences]
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / 'index.json').write_text(json.dumps(dict(side=SIDE, sequences=sequences,
                                                 examples=[s.replace(' ', '') for s in EXAMPLES]),
                                                 ensure_ascii=False), encoding='utf8')
    with (DEST / 'credits.txt').open('wb') as out:
        out.write(f'PNG artwork resized and packed as WebP from https://github.com/RealityRipple/emoji/tree/{REVISION}\n'.encode())
        for name in LICENSES:
            out.write(f'\n\n{name}\n'.encode())
            out.write(read('LICENSE-' + name))

    for vendor in SETS:
        print(vendor, flush=True)
        for offset in range(0, len(keys), SIDE**2):
            sheet = Image.new('RGBA', (SIDE * CELL,) * 2)
            for index, key in enumerate(keys[offset:offset + SIDE**2]):
                glyph = Image.open(BytesIO(read(f'{vendor}/{key}.png'))).convert('RGBA')
                glyph = glyph.resize((CELL - 4,) * 2, Image.Resampling.LANCZOS)
                sheet.paste(glyph, ((index % SIDE) * CELL + 2, (index // SIDE) * CELL + 2))
            sheet.save(DEST / f'{vendor}-{offset // SIDE**2}.webp', quality=90, method=3)


if __name__ == '__main__':
    with ZipFile(sys.argv[1]) as source:
        pack(source)
