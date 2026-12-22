#!/bin/bash
# Весь рендер по очереди: на видеокарте один кусок, следующая сцена тем временем грузится. После отключения света запустить снова: готовые кадры пропускаются. Остановить: создать файл STOP. Можно назвать этапы: chain.sh land drv ext.
cd "D:/Разработка/Проекты/interlink-front-train-work" || exit 1
for s in ${*:-nature space alps land drv ext}; do P=2 EXTQ=./blw.sh ./final.sh $s; [ -e STOP ] && break; done
