#!/bin/bash
# publish.sh [имя_света] — файлы живого слоя в public/ репозитория
S="D:/Разработка/Проекты/interlink-front-train-work"; O="D:/Разработка/Проекты/interlink-front/public/scenes/train-journey"; L=${1:-light}
mkdir -p "$O"; cd "$S/live/assets" || exit 1
for f in *_a.png; do grep -q "\"$f\"" props.json || continue; ffmpeg -v error -y -i "$f" -c:v libwebp -quality 88 -compression_level 6 "$O/${f%.png}.webp"; done
# карты нормалей и шероховатости — без потерь: сжатие с потерями даёт на бликах квадраты
for f in *_n.png *_m.png; do grep -q "\"$f\"" props.json && ffmpeg -v error -y -i "$f" -c:v libwebp -lossless 1 -compression_level 6 "$O/${f%.png}.webp"; done
sed 's/\.png"/.webp"/g' props.json > "$O/props.json"; cp props.bin lut.bin "$O/"; cp "$L.bin" "$O/light.bin"; cp "$L.json" "$O/light.json"
du -ch "$O"/*.{webp,bin,json} | sort -h | tail -14
