#!/bin/bash
# салон без предметов: короткими порциями, чтобы не занимать видеокарту у агентов надолго
S="D:/Разработка/Проекты/interlink-front-train-work"
"$S/blq.sh" "$S/tj/probe.py" | grep "rror\|PROBE"
for r in $(seq 1 14); do "$S/blq.sh" "$S/tj/basis.py" -- 0 1 100 10 | grep "rror"; n=$(ls "$S/cab100"/*.exr 2>/dev/null | grep -vc tmp); [ "$n" -ge 118 ] && break; done
echo BASISDONE $n
