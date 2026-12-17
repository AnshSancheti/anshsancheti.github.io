# anshsancheti.github.io

Personal portfolio and project index for Ansh Sancheti. The `/door/` artifact is a full-page endless hand-drawn door. Click or drag left to open another 180-degree door; drag right or click the opened-door side to close the most recent door.

## Emoji Preview

The standalone artifact lives at `/emoji/`. Run `npm start` to try it and
`node --test scripts/emoji.test.mjs` to check the catalog and message handling.

The browser segments up to 32 KiB with Intl.Segmenter. Only platform choices
are stored locally. Visible emoji request individual PNGs from the pinned
RealityRipple/emoji revision on GitHub without a referrer. The URLs identify
the platform and emoji. No message body goes to a server.

The revision, example strings and supported Unicode sequences live in
`public/emoji/emoji.json`. Keep them in sync with the six upstream directories
and the source links in `credits.txt`. No image build or vendor fonts are needed.
