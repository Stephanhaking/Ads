#!/bin/bash
# frames + voice (narrator + characters) + score + original SFX -> out/<title>.mp4 (1080p30, ~-14 LUFS, < 100 MB)
set -e; cd "$(dirname "$0")"
T=out/What_If_You_Were_Reborn_as_the_Prince_Who_Was_Never_Meant_to_Rule.mp4; D=$(python3 -c "import json;print(json.load(open('story/landmarks.json'))['duration'])")
# 1) mix in float: voice + music (-7.5 dB) + sfx; gentle HF trim (the TTS has hot top end), oversampled limiter, then gain to ~-14 LUFS
ffmpeg -v error -y -i audio/voiceover.wav -i build/music.wav -i audio/sfx.wav -filter_complex "[0]aresample=48000,pan=stereo|c0=c0|c1=c0,apad[v];[1]aresample=48000,volume=0.42[m];[2]aresample=48000,volume=0.8[s];[v][m][s]amix=inputs=3:normalize=0:duration=longest,atrim=0:$D,afade=t=in:d=0.2,afade=t=out:st=$(python3 -c "print($D-2)"):d=2,lowpass=f=15000:poles=2,lowpass=f=15000:poles=2,aformat=sample_fmts=flt" -c:a pcm_f32le build/mix.wav
L=$(ffmpeg -hide_banner -nostats -i build/mix.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); G=$(python3 -c "print(-14.2-($L))")
ffmpeg -v error -y -i build/mix.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.56:attack=1:release=80:level=false,aresample=48000" -c:a pcm_f32le build/mix_final.wav
# 2) master (high quality) and the upload file (2-pass, < 100 MB)
printf "file 'seg_%s.mp4'\n" 0 4000 8000 12000 > build/segs/list.txt
ffmpeg -v error -y -f concat -safe 0 -i build/segs/list.txt -i build/mix_final.wav -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart build/master.mp4
SEC=$(ffprobe -v error -show_entries format=duration -of csv=p=0 build/master.mp4); VB=$(python3 -c "print(int((92e6*8/$SEC - 256e3)/1000))")
cd build && ffmpeg -v error -y -i master.mp4 -c:v libx264 -b:v ${VB}k -preset slow -pass 1 -an -f mp4 /dev/null && ffmpeg -v error -y -i master.mp4 -c:v libx264 -b:v ${VB}k -preset slow -pass 2 -pix_fmt yuv420p -c:a copy -movflags +faststart ../$T && rm -f ffmpeg2pass*; cd ..
ls -la $T; ffmpeg -hide_banner -nostats -i $T -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
