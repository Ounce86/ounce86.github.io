# ounce86 website

```sh
npm install
npm run dev      # live preview while editing
npm run build    # the finished site, in dist/
npm run preview  # serves dist/
```

- `src/data/results.json`: every game and benchmark. Add a result here and all pages pick it up, the counts and the charts too.
  `status` is `plays` or `not-yet`. Leave `fps` empty when it wasn't measured. `id` is the name of the game's config in the project (`games/ID.cfg`).
  The Games page sorts by `tested`, so change it with every new result. Within a day the order in the file counts: put the newest first.
- `src/pages/`: home, compatibility (Games) and launchers. The home page's clips are the lists `stage` and `wall` in `index.astro`;
  its to-do list is there as well.
- `scripts/clips.txt` says which part of which recording each clip is, `scripts/cut-clips.sh` cuts them (needs `ffmpeg` and the folder with the recordings).
  A clip named after a game's `id` also shows in that game's row on the Games page. No HOME menu, no account names, no old logo.
- `src/components/Logo.astro`, `src/styles/logo.css`, `src/scripts/logo.ts`: the logo, its "Rail Snap" animation and its click sound.
- `public/og.png`: the picture shown when somebody shares a link.
- For hosting in a subfolder: `SITE_BASE=/name/ npm run build`.
