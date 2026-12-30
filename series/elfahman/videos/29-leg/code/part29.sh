#!/bin/sh
# half-size 30 fps preview of a stretch. usage: part29.sh <first frame> <last frame> <out.mp4>
npx remotion render out/build29 Elfahman29Preview "$3" --frames=$1-$2 --scale=0.5 --crf=20 --concurrency=4 --log=error
