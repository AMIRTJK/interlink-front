#!/bin/bash
# Процессов много, потоков в каждом один: внутри одного процесса потоки ждут друг друга на выделении памяти.
# compose.sh процессов кадр… — сборка купе с видом кусками по 120 кадров; готовые пропускаются.
cd "D:/Разработка/Проекты/interlink-front-train-work" || exit 1
P=$1; shift; mkdir -p fr/vid log
one() {
  [ -e STOP ] && exit 0; o=fr/vid/$(printf %05d $1).mkv; [ -e $o ] && exit 0
  OPENBLAS_NUM_THREADS=1 CT=1 SETUP_T=2 EXT=fr/ext,fr/spc FLOAT=none TJ_ROOT="$PWD" ./py.sh tj/comp.py video $1 $(($1+120)) 1 "$PWD/$o.part.mkv" cab100 > log/comp_$1.log 2>&1 && grep -q "COMP $1 $(($1+120)) 0" log/comp_$1.log && mv $o.part.mkv $o
}
export -f one; printf '%s\n' "$@" | xargs -P $P -I{} bash -c 'one {}'
echo "COMPOSED $(ls fr/vid | grep -vc part) $(date +%H:%M:%S)"
