#!/bin/bash
# usage: ./make.sh <name> <scripts json> <speed> <out mp4>
set -e
cd "$(dirname "$0")"
SCRIPTS=$2 python3 tts2.py ${3:-1.0} $1 2>&1 | grep -vi warn
node render.js $1
CH="aresample=48000,highpass=f=70,equalizer=f=220:t=q:w=1.2:g=2.5,equalizer=f=6500:t=q:w=1.5:g=-2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120,loudnorm=I=-14:TP=-1.5"
ffmpeg -v error -y -i $1_silent.mp4 -i $1_voice.wav -filter_complex "[1:a]$CH[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest "$4"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$4"
