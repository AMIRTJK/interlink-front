#!/bin/bash
# look.sh — снимок живого слоя в 2560×1440, числа против эталона и сравнение столика
S="D:/Разработка/Проекты/interlink-front-train-work"; cd "$S" || exit 1
LIGHT=${LIGHT:-light_p} live/run.sh s4 p 2560 1440 2>&1 | grep -i "glerr\|shader\|link\|error\|frame" | cut -c1-200
./py.sh measure.py live/shots/p/rest.png out/ref/r240.png &
ffmpeg -v error -y -i live/shots/p/rest.png -i out/ref/r240.png -filter_complex "[0]split[p][q];[1]split[r][t];[p]crop=330:130:1270:1070,scale=1320:-1:flags=neighbor[a];[r]crop=330:130:1270:1070,scale=1320:-1:flags=neighbor[b];[q]crop=2560:400:0:1040,scale=1320:-1[c];[t]crop=2560:400:0:1040,scale=1320:-1[d];[a][b][c][d]vstack=4" out/c_zoom.png & wait
