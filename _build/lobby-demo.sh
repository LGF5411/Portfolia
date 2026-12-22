#!/usr/bin/env bash
# Rebuild apps/lobby from a clone of LGF5411/lobby (the private repo). Nothing is committed there.
#   bash _build/lobby-demo.sh /path/to/lobby
set -euo pipefail
LOBBY="$(cd "$1" && pwd)"; HERE="$(cd "$(dirname "$0")" && pwd)"; SITE="$(cd "$HERE/.." && pwd)"
cd "$LOBBY" && git diff --quiet -- web/src/dev || { echo "web/src/dev has local changes — stop"; exit 1; }
[ -d node_modules ] || npm ci --no-audit --no-fund --ignore-scripts
python3 "$HERE/jslits.py" apply "$HERE/lobby-stubs-en.json" web/src/dev/*.ts web/src/dev/*.svelte   # English sample data
python3 - "$LOBBY/web/src/dev/Preview.svelte" <<'PY'
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
a = "{:else if srv && srv !== 'none'}\n  <Window><Sidebar /><ServerView room={app.room} /></Window>"
assert s.count(a) == 1, 'Preview.svelte changed: update the demo routing patch'
demo = ("{:else if q.get('demo')}\n  <!-- Portfolio demo: the same routing as App.svelte, over the preview's fake data. -->\n"
        "  {#if ui.server}\n    <Window><Sidebar /><ServerView room={app.room} onleave={() => {}} /></Window>\n"
        "  {:else if ui.chat}\n    <Window><Sidebar /><Chat chatId={ui.chat} room={ui.chat === 'c-k' ? r : null} onleave={() => {}} /></Window>\n"
        "  {:else}\n    <Home />\n  {/if}\n")
s = s.replace(a, demo + a)
# _build/film.py plays the call through this handle (who talks, the clutch, reactions)
b = "  const r = room as unknown as RoomController;\n"
assert s.count(b) == 1, 'Preview.svelte changed: update the film handle'
s = s.replace(b, b + "  Object.assign(window, { __room: room, __ui: ui });\n")
open(p, 'w', encoding='utf-8').write(s)
PY
mkdir -p "$SITE/_build/noenv"
cp "$HERE/vite.demo.config.mjs" web/vite.portfolio-demo.config.mjs
( cd web && LOBBY_WEB="$LOBBY/web" DEMO_OUT="$SITE/apps/lobby" DEMO_CONFIG="$HERE/app.config.demo.json" ../node_modules/.bin/vite build --config vite.portfolio-demo.config.mjs )
rm -f web/vite.portfolio-demo.config.mjs "$SITE/apps/lobby/_headers" "$SITE/apps/lobby/_redirects"
# motion stays on in the portfolio even with "reduce motion" in the OS
sed -i 's/(prefers-reduced-motion:reduce)/(prefers-reduced-motion:reduce) and (max-width:0px)/g' "$SITE"/apps/lobby/assets/*.css
git checkout -- web/src/dev
echo "apps/lobby rebuilt from $(git rev-parse --short HEAD)"
