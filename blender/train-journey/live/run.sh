#!/bin/bash
# run.sh сценарий папка [ширина высота]
S="D:/Разработка/Проекты/interlink-front-train-work"; export TJ_ROOT="$S"; W=${3:-1280}; H=${4:-720}
node "D:/Разработка/Проекты/interlink-front/node_modules/rolldown/bin/cli.mjs" "$S/live/h/entry.ts" --format esm --file "$S/live/out/live.mjs" --log-level warn && node "$S/live/h/scene.mjs" "$S/live/shots/$2" $W $H "$S/live/h/$1.mjs" && "$S/py.sh" "$S/live/h/replay.py" "$S/live/shots/$2" $W $H
