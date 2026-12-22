#!/bin/bash
# Финальная сборка. Этапы: final.sh drv | light | ext | comp | encode | all
# Каждый этап пропускает уже готовые файлы: после остановки достаточно запустить снова.
# Остановка: создать файл STOP рядом со скриптом — новые куски не начнутся.
S="D:/Разработка/Проекты/interlink-front-train-work"; export TJ_ROOT="$S" S; cd "$S" || exit 1
P=${P:-4}; mkdir -p fr/env fr/ext fr/spc fr/vid log
one() { # одно задание, у каждого свой журнал
  [ -e "$S/STOP" ] && exit 0
  case $1 in
    drv) ./blh.sh tj/drivers.py -- $2 $3 $4 ${5:-12} > log/drv_$2_$3.log 2>&1;;
    ext) ${EXTQ:-./blh.sh} tj/render_ext.py -- $2 $3 $4 1 "$S/fr/$5" 100 > log/ext_$2_$3.log 2>&1;;
    comp) o=fr/vid/$(printf %05d $2).mkv; [ -e $o ] && exit 0
      EXT=fr/ext,fr/spc FLOAT=none ./py.sh tj/comp.py video $2 $3 1 "$S/$o.part.mkv" cab100 > log/comp_$2.log 2>&1 && grep -q "COMP $2 $3 0" log/comp_$2.log && mv $o.part.mkv $o;;
  esac
}
export -f one
run() { xargs -P "$P" -I{} bash -c 'one {}'; }
# Поезд меняет локацию внутри тоннелей (tj/tunnel_time.py): world 0–3755 и 4800–5039, space 3732–4823; в середине тоннеля нужны оба вида.
# фонари в тоннелях проходят каждые 25 кадров, поэтому свет там меряем через 3 кадра, а не через 12
drv() { { for f in $(seq 0 240 3600); do echo drv world $f $(( f+240 < 3756 ? f+240 : 3756 )); done; echo drv world 4800 5040; for f in 3732 3996 4260 4524 4788; do echo drv space $f $(( f+264 < 4824 ? f+264 : 4824 )); done; echo drv world 3672 3756 3; echo drv world 4800 4875 3; echo drv space 3732 3804 3; echo drv space 4743 4824 3; } | run; }
light() { LSTEP=6 ./py.sh tj/live_light.py live/assets/light && live/publish.sh light; }
ext() { { for f in $(seq 0 120 3720); do echo ext world $f $(( f+120 < 3756 ? f+120 : 3756 )) ext; done; for f in 4800 4920; do echo ext world $f $((f+120)) ext; done; for f in $(seq 3732 130 4772); do echo ext space $f $(( f+130 < 4824 ? f+130 : 4824 )) spc; done; } | run; }
space() { { for f in $(seq 3732 130 4772); do echo ext space $f $(( f+130 < 4824 ? f+130 : 4824 )) spc; done; for f in 3732 3996 4260 4524 4788; do echo drv space $f $(( f+264 < 4824 ? f+264 : 4824 )); done; echo drv space 3732 3804 3; echo drv space 4743 4824 3; } | run; }
nature() { { for f in $(seq 0 120 1080); do echo ext world $f $((f+120)) ext; done; for f in $(seq 0 240 960); do echo drv world $f $((f+240)); done; } | run; }
# поля, город и лагуна до подхода к тоннелю: от вида переходов не зависят
land() { { for f in $(seq 1200 120 3360); do echo ext world $f $((f+120)) ext; done; for f in $(seq 1200 240 3360); do echo drv world $f $(( f+240 < 3480 ? f+240 : 3480 )); done; } | run; }
alps() { { for f in 4800 4920; do echo ext world $f $((f+120)) ext; done; echo drv world 4800 5040; echo drv world 4800 4875 3; } | run; }
comp() { for f in $(seq 0 120 4920); do echo comp $f $((f+120)); done | run; }
encode() {
  # файл начинается с 70-й секунды цикла: стык попадает в тёмный космос
  O="D:/Разработка/Проекты/interlink-front/public/scenes/train-journey"; mkdir -p "$O"
  { for f in $(seq 4200 120 4920) $(seq 0 120 4080); do echo "file '$S/fr/vid/$(printf %05d $f).mkv'"; done; } > fr/vid/list.txt
  IN="-v error -stats -y -f concat -safe 0 -i fr/vid/list.txt"; C="-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart -an"
  ffmpeg $IN -c:v libsvtav1 -preset 5 -crf ${Q1:-30} -g 300 -pix_fmt yuv420p10le -svtav1-params tune=0:enable-overlays=1 $C "$O/journey-1440.mp4" 2> log/enc1.log
  ffmpeg $IN -vf scale=1920:1080:flags=lanczos -c:v libsvtav1 -preset 5 -crf ${Q2:-32} -g 300 -pix_fmt yuv420p10le -svtav1-params tune=0:enable-overlays=1 $C "$O/journey-1080.mp4" 2> log/enc2.log
  ffmpeg $IN -vf scale=1920:1080:flags=lanczos -c:v libx264 -preset slow -crf ${Q3:-22} -maxrate 9M -bufsize 18M -g 300 -pix_fmt yuv420p $C "$O/journey-1080-h264.mp4" 2> log/enc3.log
  ls -la "$O"/*.mp4
}
if [ "$1" = all ]; then drv && light && ext && comp && encode; else "$1"; fi
echo "FINAL $1 $(date +%H:%M) env:$(ls fr/env/*.npz 2>/dev/null | wc -l) ext:$(ls fr/ext | wc -l) spc:$(ls fr/spc | wc -l) vid:$(ls fr/vid/*.mkv 2>/dev/null | wc -l)"
