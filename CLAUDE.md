# Bryce App

A personal iPhone web app that holds many small sub apps. Read `README.md` for the layout and how to add one, and the comments at the top of `app.js` for the sub app options and kit.

- No build step and no outside requests: plain files on GitHub Pages, everything must work offline.
- Every change needs `node tools/release.mjs` (patch number only, unless Bryce asks for a bigger bump). Each loaded file carries the same `VERSION='x.y.z'`; `sw.js` refuses mixed versions.
- Keep the shell generic. Anything specific to a sub app belongs in that sub app's own file, including its CSS.
- Sub app ids are the save keys. Don't rename them, and keep reading older saves.
- Games: no ads, coins, lives, timers or shops. Undo and hints are free.
