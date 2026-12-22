# encode.sh [1440 1080 h264] — готовые куски в файлы для сайта. Три кодировщика идут одновременно:
# поодиночке каждый простаивает на чтении исходника. Пишем рядом с кусками, в проект файлы кладёт publish_video.sh.
S="D:/Разработка/Проекты/interlink-front-train-work"; cd "$S" || exit 1
# файл начинается с 70-й секунды цикла: стык попадает в тёмный космос
{ for f in $(seq 4200 120 4920) $(seq 0 120 4080); do p="$S/fr/vid/$(printf %05d $f).mkv"; [ -e "$p" ] || { echo "нет куска $f" >&2; exit 1; }; echo "file '$p'"; done; } > fr/vid/list.txt || exit 1
C="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an"
AV="-c:v libsvtav1 -preset ${PRESET:-5} -g 300 -pix_fmt yuv420p10le -svtav1-params tune=0:enable-overlays=1"
SM="-vf scale=1920:1080:flags=lanczos"
go() { n=$1; shift; t=$(date +%s); ffmpeg -v error -stats -y -f concat -safe 0 -i fr/vid/list.txt "$@" $C fr/enc/$n.part.mp4 2> log/enc_$n.log & p=$!
  sleep 1; ./py.sh bench/fullspeed.py $(cat /proc/$p/winpid) > /dev/null      # иначе Windows держит кодировщик на части ядер
  wait $p && mv fr/enc/$n.part.mp4 fr/enc/$n.mp4 && echo "ENC $n $(( $(date +%s) - t )) с $(( $(stat -c %s fr/enc/$n.mp4) / 1000 )) КБ" || echo "СБОЙ $n"; }
for w in ${@:-1440 1080 h264}; do case $w in
  1440) go journey-1440 $AV -crf ${Q1:-30} &;;
  1080) go journey-1080 $SM $AV -crf ${Q2:-32} &;;
  h264) go journey-1080-h264 $SM -c:v libx264 -preset slow -profile:v high -level 4.2 -crf ${Q3:-22} -maxrate 9M -bufsize 18M -g 300 -pix_fmt yuv420p &;;
esac; done; wait; echo "ENCODED $(date +%H:%M:%S)"
