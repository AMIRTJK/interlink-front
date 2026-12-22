#!/bin/bash
# Звук сцены «Поезд»: петли дороги и стук предметов → public/scenes/train-journey/sound
cd "$(dirname "$0")" || exit 1; mkdir -p out; O="D:/Разработка/Проекты/interlink-front/public/scenes/train-journey/sound"; mkdir -p "$O"
for n in rail tunnel space lagoon; do ( ../py.sh ambient.py $n out && ffmpeg -v error -y -i out/$n.wav -c:a libmp3lame -b:a 128k -map_metadata -1 "$O/$n.mp3" ) & done
# Стук предметов — без потерь: у FLAC старт каждого звука точен до отсчёта, у MP3 он сдвинут.
../py.sh props.py out && ffmpeg -v error -y -i out/props.wav -c:a flac -compression_level 12 -map_metadata -1 "$O/props.flac"; wait; ls -la "$O"
