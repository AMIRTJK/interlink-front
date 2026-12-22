#!/bin/bash
# seamt.sh кадр — считает один и тот же кадр из двух соседних кусков и сравнивает: на стыке не должно быть скачка.
S="D:/Разработка/Проекты/interlink-front-train-work"; cd "$S" || exit 1; f=$1; n=$(printf %05d $f); mkdir -p out/seam/${f}a out/seam/${f}b
./blh.sh tj/render_ext.py -- world $((f-120)) $((f+1)) 120 "$S/out/seam/${f}a" 100 > log/seam_${f}a.log 2>&1
./blh.sh tj/render_ext.py -- world $f $((f+121)) 120 "$S/out/seam/${f}b" 100 > log/seam_${f}b.log 2>&1
echo "== $f"; ./py.sh seam2.py out/seam/${f}a/$n.exr out/seam/${f}b/$n.exr out/seam/d$f.png && ffmpeg -v error -y -i out/seam/d$f.png -vf scale=900:-1 out/seam/d${f}s.png
