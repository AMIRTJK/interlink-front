#!/bin/bash
# Blender с общей очередью: одновременно работает ровно один процесс. Две тяжёлые сцены не помещаются в видеопамять,
# вытесняют друг друга и считаются в десять раз медленнее, чем по очереди. Кто раньше встал, тот раньше и считает.
S="D:/Разработка/Проекты/interlink-front-train-work"; export TJ_ROOT="$S"; mkdir -p "$S/lock/q"
L="$S/lock/one"; T="$S/lock/q/0$(date +%s%N)_$$"; : > "$T"
trap 'rm -f "$T"' EXIT
while :; do
  first=""
  for q in "$S"/lock/q/*; do                       # билет убитого процесса не должен держать очередь
    if kill -0 "${q##*_}" 2>/dev/null; then first="$q"; break; else rm -f "$q"; fi
  done
  [ "$first" = "$T" ] && mkdir "$L" 2>/dev/null && break
  # владелец отмечается каждые 30 с; если он убит, место освобождается через полторы минуты
  [ -n "$(find "$L" -maxdepth 0 -mmin +1.5 2>/dev/null)" ] && rmdir "$L" 2>/dev/null
  sleep 1
done
rm -f "$T"
( while sleep 30; do touch "$L"; done ) & hb=$!
trap 'kill $hb 2>/dev/null; rmdir "$L" 2>/dev/null' EXIT
"$S/bl.sh" "$@"
