#!/bin/bash
# Reinstalls the open-source media tools used by the video pipeline (the cloud container is ephemeral).
# Each step is skipped when the tool is already present. Heavy Python tools live in their own venvs under /opt/venvs.
#
#   rhubarb            lip-sync mouth cues A-H/X from a voice WAV         (MIT)       tools/install_rhubarb.sh
#   resvg              SVG -> PNG without a browser (~7 s/frame with our texture filters: stills/thumbnails only) (MPL-2.0)
#   vmaf               encode quality score vs. the master (needs .y4m in) (BSD-2)
#   rife-ncnn-vulkan   AI frame interpolation (CPU via llvmpipe: ~14 s/frame, too slow for whole films here) (MIT)
#   MuseScore General  richer General MIDI SoundFont -> /opt/soundfonts   (MIT)
#   jsfxr              procedural retro SFX (node, /opt/jsfxr)             (Unlicense)
#   whisperx           word-level forced alignment       /opt/venvs/whisperx    (BSD-2)
#   kokoro             local TTS (82M, voices like am_michael) /opt/venvs/kokoro (Apache-2.0)
#   chatterbox         local TTS with emotion control (adds a Perth watermark) /opt/venvs/chatterbox (MIT)
#   MFA                phoneme-level forced alignment    /opt/venvs/mfa, models /opt/mfa_models (MIT)
set -e
H=$(dirname "$(readlink -f "$0")")
bash "$H/install_rhubarb.sh"
# resvg: the prebuilt binary needs a newer glibc than this image -> build it
command -v resvg >/dev/null || { ~/.cargo/bin/cargo install resvg --locked && ln -sf ~/.cargo/bin/resvg /usr/local/bin/resvg; }
command -v vmaf >/dev/null || { curl -sSLf -o /usr/local/bin/vmaf https://github.com/Netflix/vmaf/releases/download/v3.0.0/vmaf && chmod +x /usr/local/bin/vmaf; }
if ! command -v rife-ncnn-vulkan >/dev/null; then
  apt-get install -y -q mesa-vulkan-drivers libvulkan1 vulkan-tools >/dev/null
  T=$(mktemp -d); curl -sSLf -o "$T/r.zip" https://github.com/nihui/rife-ncnn-vulkan/releases/download/20221029/rife-ncnn-vulkan-20221029-ubuntu.zip
  unzip -q "$T/r.zip" -d "$T" && mkdir -p /opt/rife && cp -r "$T"/rife-ncnn-vulkan-20221029-ubuntu/* /opt/rife/ && ln -sf /opt/rife/rife-ncnn-vulkan /usr/local/bin/rife-ncnn-vulkan; rm -rf "$T"
fi
if [ ! -f /opt/soundfonts/MuseScore_General.sf3 ]; then
  mkdir -p /opt/soundfonts; B=https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General
  curl -sSLf -o /opt/soundfonts/MuseScore_General.sf3 $B/MuseScore_General.sf3 && curl -sSLf -o /opt/soundfonts/MuseScore_General_License.md $B/MuseScore_General_License.md
fi
[ -d /opt/jsfxr/node_modules/jsfxr ] || { mkdir -p /opt/jsfxr && cd /opt/jsfxr && npm init -y >/dev/null && npm install -s jsfxr@1; cd - >/dev/null; }
# Python tools: one venv each (Python 3.11, CPU PyTorch)
CPU="--extra-index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match"
mk() { [ -x /opt/venvs/$1/bin/python ] || uv venv -q -p /usr/bin/python3.11 /opt/venvs/$1; }
mk whisperx; /opt/venvs/whisperx/bin/python -c "import whisperx" 2>/dev/null || uv pip install -q --python /opt/venvs/whisperx/bin/python whisperx $CPU
NLTK_ALLOW_PROXIED_URLOPEN=1 /opt/venvs/whisperx/bin/python -c "import nltk; nltk.download('punkt_tab', quiet=True)"
command -v espeak-ng >/dev/null || apt-get install -y -q espeak-ng >/dev/null
mk kokoro; /opt/venvs/kokoro/bin/python -c "import kokoro" 2>/dev/null || uv pip install -q --python /opt/venvs/kokoro/bin/python kokoro soundfile $CPU
/opt/venvs/kokoro/bin/python -c "import en_core_web_sm" 2>/dev/null || uv pip install -q --python /opt/venvs/kokoro/bin/python https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
mk chatterbox; /opt/venvs/chatterbox/bin/python -c "import chatterbox" 2>/dev/null || uv pip install -q --python /opt/venvs/chatterbox/bin/python chatterbox-tts $CPU
uv pip install -q --python /opt/venvs/chatterbox/bin/python "setuptools<81"   # perth (watermarker) still imports pkg_resources
# MFA: conda-forge env via micromamba; models fetched from release URLs (its own downloader uses the GitHub API)
command -v micromamba >/dev/null || { curl -sSLf -o /usr/local/bin/micromamba https://github.com/mamba-org/micromamba-releases/releases/latest/download/micromamba-linux-64 && chmod +x /usr/local/bin/micromamba; }
[ -x /opt/venvs/mfa/bin/mfa ] || MAMBA_ROOT_PREFIX=/opt/mamba micromamba create -y -q -p /opt/venvs/mfa -c conda-forge montreal-forced-aligner
mkdir -p /opt/mfa_models; R=https://github.com/MontrealCorpusTools/mfa-models/releases/download
[ -f /opt/mfa_models/english_us_arpa.zip ] || curl -sSLf -o /opt/mfa_models/english_us_arpa.zip $R/acoustic-english_us_arpa-v3.0.0/english_us_arpa.zip
[ -f /opt/mfa_models/english_us_arpa.dict ] || curl -sSLf -o /opt/mfa_models/english_us_arpa.dict $R/dictionary-english_us_arpa-v3.0.0/english_us_arpa.dict
MAMBA_ROOT_PREFIX=/opt/mamba micromamba clean -a -y -q >/dev/null 2>&1 || true; uv cache clean -q 2>/dev/null || true
echo "media tools ready"
# usage:
#   MAMBA_ROOT_PREFIX=/opt/mamba micromamba run -p /opt/venvs/mfa mfa align --clean --single_speaker IN_DIR(wav+.lab) /opt/mfa_models/english_us_arpa.dict /opt/mfa_models/english_us_arpa.zip OUT_DIR
