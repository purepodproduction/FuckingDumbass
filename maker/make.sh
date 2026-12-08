#!/bin/bash
# usage: ./make.sh <name> <scripts json> <speed> <out mp4>
# Narration: ElevenLabs when maker/voice.json has a selected voice (needs ELEVENLABS_API_KEY), else Kokoro.
# Optional background music: maker/music/<name>.mp3, or MUSIC=<file> for every video. It is looped,
# kept ~20 dB under the voice and ducked further whenever the narrator speaks. No music = voice only (as before).
set -e
cd "$(dirname "$0")"
SCRIPTS=$2 python3 tts2.py ${3:-1.0} $1 2>&1 | grep -vi warn
node render.js $1
read PROV DUR < <(python3 -c "import json;m=json.load(open('$1.json'));print(m.get('provider','kokoro').split(':')[0], m['duration'])")
if [ "$PROV" = "elevenlabs" ]; then
  # ElevenLabs is already natural and full-range: gentle cleanup only
  VOICE="aresample=48000,highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=10:release=150"
else
  VOICE="aresample=48000,highpass=f=70,equalizer=f=220:t=q:w=1.2:g=2.5,equalizer=f=6500:t=q:w=1.5:g=-2,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120"
fi
NORM="loudnorm=I=-14:TP=-1.5:LRA=9"
FO=$(python3 -c "print(max(0, $DUR - 0.5))")
EDGES="afade=t=in:d=0.04,afade=t=out:st=$FO:d=0.5"   # clean start/end, no clicks
M=${MUSIC:-music/$1.mp3}
if [ -f "$M" ]; then
  # Fixed gains (no lookahead filters inside the ducking graph): voice to ~-14 LUFS, music to -34 LUFS
  # (~20 LU under the voice) whatever its own loudness; the music then ducks a few dB more while the narrator
  # speaks, and the final mix gets one loudnorm pass.
  lufs() { ffmpeg -nostats -i "$1" -af "${2:+$2,}loudnorm=print_format=json" -f null - 2>&1 | python3 -c "import sys,json;t=sys.stdin.read();v=json.loads(t[t.rindex('{'):])['input_i'];print(v if v not in ('-inf','inf') else -70)"; }
  VG=$(python3 -c "print(round(-14 - float('$(lufs $1_voice.wav "$VOICE")'), 2))")
  MG=$(python3 -c "print(round(min(0, -34 - float('$(lufs "$M")')), 2))")
  ffmpeg -v error -y -i $1_silent.mp4 -i $1_voice.wav -stream_loop -1 -i "$M" -filter_complex \
    "[1:a]$VOICE,volume=${VG}dB,asplit=2[v][sc];[2:a]atrim=0:$DUR,aresample=48000,aformat=channel_layouts=mono,volume=${MG}dB[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=500[md];[v][md]amix=inputs=2:duration=first:normalize=0,$NORM,$EDGES[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -t $DUR "$4"
else
  ffmpeg -v error -y -i $1_silent.mp4 -i $1_voice.wav -filter_complex "[1:a]$VOICE,$NORM,$EDGES[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest "$4"
fi
ffprobe -v error -show_entries format=duration -of csv=p=0 "$4"
