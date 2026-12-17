# anshsancheti.github.io

Personal portfolio and project index for Ansh Sancheti. The `/door/` artifact is a full-page endless hand-drawn door. Click or drag left to open another 180-degree door; drag right or click the opened-door side to close the most recent door.

## Emoji Preview

The standalone page at `/emoji/` needs a modern browser with Intl.Segmenter.
Text stays in the browser. Preferences use localStorage. Only static files,
including sheets of 36 glyphs, are requested from the same host.

The private preview uses a local, untracked artwork build. For this version use
the ZIP of [RealityRipple/emoji at c71981d](https://github.com/RealityRipple/emoji/archive/c71981d0e6dfa77d1e5662959d51e15f328612c1.zip)
and Python with Pillow installed. From the portfolio root run

```sh
python3 scripts/emoji-art.py /path/to/emoji.zip
node --test scripts/emoji.test.mjs
npm start
```

Keep the ZIP outside the checkout. The generator produces the local index,
sheets and upstream notices in `public/emoji/art/`. Check the vendors’ artwork
permissions and supply approved assets to the Pages build before public release.
A clean checkout contains no vendor artwork. The normal build copies the page
and generated files unchanged. For a visual check, try a family, skin tones,
flags, text with blank lines, and a long paste. Check platform selections
after reload and scroll the long previews together.
