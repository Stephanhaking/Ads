#!/bin/bash
# Installs Rhubarb Lip Sync 1.13.0 (MIT, github.com/DanielSWolf/rhubarb-lip-sync) -> /opt/rhubarb, `rhubarb` on PATH.
# Phoneme-based mouth cues (A-H, X) from a voice WAV; with -d <text file> it uses the known line for better timing.
#   rhubarb -q -r phonetic -f json -d line.txt line.wav  ->  {"mouthCues":[{"start","end","value"}...]}
set -e
command -v rhubarb >/dev/null && { rhubarb --version; exit 0; }
T=$(mktemp -d); cd "$T"
curl -sSL -o rh.zip https://github.com/DanielSWolf/rhubarb-lip-sync/releases/download/v1.13.0/Rhubarb-Lip-Sync-1.13.0-Linux.zip
echo "bd260905e88d0bdadbd4d7b452cae3b78a880fe27d10d51586772f84aac69f71  rh.zip" | sha256sum -c -
unzip -q rh.zip -d x && mkdir -p /opt/rhubarb && cp -r x/*/* /opt/rhubarb/ && ln -sf /opt/rhubarb/rhubarb /usr/local/bin/rhubarb
cd / && rm -rf "$T" && rhubarb --version
