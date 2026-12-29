#!/bin/zsh
# Rebuilds the announcer clips in public/voice from macOS voices. Needs ffmpeg. Usage: zsh tools/make-voices.sh
cd "${0:A:h}/.." && mkdir -p public/voice; T=$(mktemp -d)
typeset -A PHRASES=(
  fight "Let the battle begin!" first "First blood!" double "Double kill!" triple "Triple kill!" quadra "Quadra kill!" penta "Penta kill!"
  spree "Killing spree!" rampage "Rampage!" unstoppable "Unstoppable!" dominating "Dominating!" godlike "Godlike!" legendary "Legendary!"
  shutdown "Shut down!" slew "You have slain an enemy." died "You have been slain." minute "One minute remaining." victory "Victory!" defeat "Defeat."
  wave "Defend the crystal!" cleared "Wave cleared!" dragon "The dragon awakens!" moved "The objective has moved." giant "A new giant rises!" danger "The crystal is in danger!"
)
make() { # name, voice, words per minute, pitch
  local n=$1 v=$2 r=$3 p=$4
  for k in ${(k)PHRASES}; do
    ( say -v "$v" -r $r -o $T/$n-$k.aiff "${PHRASES[$k]}"
      # lower the pitch, add a quieter copy an octave-ish below for weight, then hall echo and even loudness
      ffmpeg -v error -y -i $T/$n-$k.aiff -filter_complex "[0]aresample=44100,silenceremove=start_periods=1:start_threshold=-45dB,asplit[a][b];[a]asetrate=44100*$p,aresample=44100[hi];[b]asetrate=44100*$p*0.72,aresample=44100,atempo=1.3889,lowpass=f=900,volume=0.55[lo];[hi][lo]amix=inputs=2:normalize=0,highpass=f=55,equalizer=f=140:t=q:w=1:g=5,equalizer=f=3200:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=5:attack=4:release=90:makeup=3,apad=pad_dur=0.9,aecho=0.85:0.75:47|83|131|211|330:0.32|0.26|0.2|0.14|0.09,afade=t=in:d=0.01,loudnorm=I=-14:TP=-1.5,aresample=44100" -ac 1 -b:a 96k public/voice/$n-$k.mp3 ) &
    (( ++c % 6 )) || wait
  done; wait
}
make warlord Daniel 165 0.80
make valkyrie Moira 160 0.92
rm -rf $T
