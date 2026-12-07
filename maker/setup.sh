#!/bin/bash
# One-time setup in a fresh Linux cloud container (Playwright + Chromium are preinstalled there).
set -e
cd "$(dirname "$0")"
npm install --silent
pip install -q --break-system-packages kokoro-onnx soundfile pyworld onnx
mkdir -p tts
[ -f tts/kokoro_fp32.onnx ] || curl -sL -o tts/kokoro_fp32.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -f tts/voices.bin ] || curl -sL -o tts/voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
which ffmpeg >/dev/null || (apt-get update -qq && apt-get install -y -qq ffmpeg)
echo "setup done"
