#!/bin/bash
nice -n 10 "/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup --disable-autoexec -noaudio --python-exit-code 1 --python "$@" 2>&1 | grep -v "^Fra:\|HIPEW\|^$\|Saved:\|Read blend\|Info:"
