#!/bin/bash
# generate each character line with its own Gemini voice -> dialogue/dNN.wav (skips existing)
K=/home/user/Ads/plugins/aitrends-reconstruction-studio/skills/make-reconstruction-video/kit
P=/home/user/Ads/projects/secretchild
python3 -c "import json;[print(i+'\t'+v+'\t'+t) for i,w,v,t in json.load(open('$P/dialogue/lines.json'))]" | while IFS=$'\t' read -r id voice text; do
  [ -s "$P/dialogue/$id.wav" ] && continue
  st=calm-story; { [ "$voice" = "Zephyr" ] || [ "$voice" = "Leda" ]; } && st=story
  python3 $K/tools/gemini_tts.py sample --project $P --voice "$voice" --style $st --text "$text" -o "$P/dialogue/$id.wav" < /dev/null 2>&1 | tail -1
  sleep 4
done
