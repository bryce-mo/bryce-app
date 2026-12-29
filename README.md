# Bryce App

One home for the little apps I build for myself, at https://bryce-mo.github.io/bryce-app/

Open it in Safari on the iPhone, then Share, Add to Home Screen. It works offline after the first visit and picks up new versions when there is a connection. Everything it saves stays on the phone, and only the Notifications tester and the Works Out folder contact anything else.

- `index.html`: the page, and the list of sub app files to load
- `app.js`, `app.css`: the shell (home page, folders, saving, update button)
- `games/`: the Games folder, one file per game
- `utilities/`: the Utilities folder, one file per tool
- `works-out/`: the Works Out folder: a window onto the game, and its admin portal
- `sw.js`: offline copy, updates and showing notifications
- `sender/`: a small Cloudflare Worker that sends pushes, separate from the web app
- `tools/release.mjs`: raises the version everywhere

## Adding something

1. Make a file such as `games/name.js` or `home/name.js`, starting with a `VERSION='…'` comment that matches the current version, and call `App.add({…})`. The options are listed at the top of `app.js`.
2. Add its `<script>` line to `index.html`, above `App.start()`.
3. For a new folder, add an `App.folder({…})` line at the end of `app.js`. Lower `order` numbers sit higher; Games is 90.
4. Run `node tools/release.mjs`, then push to `main`.

Phones only pick up a change when the version goes up, so do step 4 every time.

## Notifications

A web page can't wake itself up, so real pushes come from `sender/`, which runs in Bryce's own Cloudflare account. Set it up from Utilities, Notifications in the app, then paste its `workers.dev` address there. It makes its own keys, so there are no secrets to add, and only accepts requests from the site in `APP_ORIGIN`. Changes to `sender/` here don't reach the running copy: Cloudflare makes its own repo from it.

## Works Out

The game lives in its own repo, `Works-Out`, with its own server. `works-out/play.js` shows the live web app in a frame, so there is nothing to keep in step. `works-out/admin.js` talks to the same server using a key that only this phone holds, given in exchange for a one-time setup code. Both need a connection.
