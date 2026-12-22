#!/bin/bash
# Сцена собирается заранее, на процессоре, пока видеокарта считает предыдущий кусок. Рендер по-прежнему ровно один:
# место в общей очереди (blh.sh) занимается, только когда сцена уже готова.
S="D:/Разработка/Проекты/interlink-front-train-work"; export TJ_ROOT="$S"; mkdir -p "$S/lock/q" "$S/lock/g"
L="$S/lock/one"; N="$(date +%s%N)_$$"; export GATE="$S/lock/g/$N"; T="$S/lock/q/$N"
: > "$GATE.alive"
"$S/bl.sh" "$@" & bp=$!
trap 'rm -f "$T" "$GATE".*; kill $bp 2>/dev/null' EXIT
alive() { kill -0 $bp 2>/dev/null && touch "$GATE.alive"; }
until [ -e "$GATE.ready" ]; do alive || { wait $bp; exit $?; }; sleep .5; done
: > "$T"
while :; do
  alive || exit 1
  first=""
  for q in "$S"/lock/q/*; do
    if kill -0 "${q##*_}" 2>/dev/null; then first="$q"; break; else rm -f "$q"; fi
  done
  [ "$first" = "$T" ] && mkdir "$L" 2>/dev/null && break
  [ -n "$(find "$L" -maxdepth 0 -mmin +1.5 2>/dev/null)" ] && rmdir "$L" 2>/dev/null
  sleep .3
done
rm -f "$T"
( while sleep 30; do touch "$L"; done ) & hb=$!
trap 'kill $hb $bp 2>/dev/null; rm -f "$GATE".*; rmdir "$L" 2>/dev/null' EXIT
: > "$GATE.go"
wait $bp
