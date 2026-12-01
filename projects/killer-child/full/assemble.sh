#!/bin/bash
# opening (30 s, its own mix) + full film (narration + character voices + score) -> out/<title>.mp4 at 1080p, -14 LUFS
set -e; cd "$(dirname "$0")"; O=../opening; T="out/What_If_You_Were_Reborn_as_Your_Killers_Only_Child.mp4"
ffmpeg -v error -y -i audio/voiceover.wav -i build/music.wav -filter_complex "[0]aresample=48000,pan=stereo|c0=c0|c1=c0,apad[v];[1]aresample=48000,volume=0.42[m];[v][m]amix=inputs=2:normalize=0:duration=longest,atrim=0:$(python3 -c "import json;print(json.load(open('story/plan.json'))['duration'])"),afade=t=out:st=$(python3 -c "import json;print(json.load(open('story/plan.json'))['duration']-2)"):d=2,volume=3dB,alimiter=limit=0.89:level=false[a]" -map "[a]" build/mix_full.wav
ffmpeg -v error -y -framerate 30 -i $O/frames/%04d.png -i $O/track.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -r 30 -c:a pcm_s16le -ar 48000 -ac 2 -shortest build/seg_open.mov
ffmpeg -v error -y -framerate 30 -i build/frames/%05d.png -i build/mix_full.wav -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -r 30 -c:a pcm_s16le -ar 48000 -ac 2 -shortest build/seg_full.mov
ffmpeg -v error -y -i build/seg_open.mov -i build/seg_full.mov -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a0];[a0]volume=0.8dB,alimiter=limit=0.89:level=false[a]" -map "[v]" -map "[a]" -c:v libx264 -crf 19 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$T"
ffprobe -v error -show_entries format=duration -of csv=p=0 "$T"
