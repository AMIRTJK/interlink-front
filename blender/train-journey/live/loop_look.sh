#!/bin/bash
# loop_look.sh — предметы поверх готового видео в восьми точках цикла: out/loop_look.png
S="D:/Разработка/Проекты/interlink-front-train-work"; cd "$S" || exit 1; D=live/shots/f; mkdir -p $D
for t in 4 17 28.2 35.5 53.4 62 71 82; do ffmpeg -v error -y -ss $(awk "BEGIN{x=$t+14; print x>=84?x-84:x}") -i fr/enc/journey-1440.mp4 -frames:v 1 -vf scale=1280:720 $D/t$t.bg.png & done; wait
LIGHT=light live/run.sh s5 f 1280 720
i=""; k=0; f=""; for t in 4 17 28.2 35.5 53.4 62 71 82; do i="$i -i $D/t$t.png"; f="$f[$k]"; k=$((k+1)); done
ffmpeg -v error -y $i -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[6][7]hstack[d];[a][b][c][d]vstack=4" -frames:v 1 out/loop_look.png
