@echo off
chcp 65001 >nul
title Interlink
if not exist "%~dp0app\server.mjs" goto unpack
where node >nul 2>nul
if errorlevel 1 goto nonode
attrib +h "%~dp0app" >nul 2>nul
start "Interlink" /min /D "%TEMP%" node "%~dp0app\server.mjs"
exit /b 0

:unpack
echo.
echo  Сначала распакуйте архив: правая кнопка мыши - "Извлечь все".
echo  Затем запустите этот файл из распакованной папки.
echo.
pause
exit /b 1

:nonode
echo.
echo  На компьютере не найден Node.js. Сообщите разработчикам.
echo.
pause
exit /b 1
