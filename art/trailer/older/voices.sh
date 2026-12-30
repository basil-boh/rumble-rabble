#!/bin/zsh
# The narrator and the Goblin King, made from macOS voices the same way as the game's announcer.
cd "${0:A:h}" && mkdir -p voice; T=$(mktemp -d)
one() { # file, voice, words a minute, pitch, text
  say -v "$2" -r $3 -o $T/$1.aiff "$5"
  ffmpeg -v error -y -i $T/$1.aiff -filter_complex "[0]aresample=48000,silenceremove=start_periods=1:start_threshold=-45dB,asplit[a][b];[a]asetrate=48000*$4,aresample=48000[hi];[b]asetrate=48000*$4*0.74,aresample=48000,atempo=1.3513,lowpass=f=900,volume=0.4[lo];[hi][lo]amix=inputs=2:normalize=0,highpass=f=55,equalizer=f=140:t=q:w=1:g=4,equalizer=f=3200:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=5:attack=4:release=90:makeup=3,apad=pad_dur=0.7,aecho=0.85:0.75:47|83|131|211:0.2|0.16|0.12|0.08,loudnorm=I=-15:TP=-1.5,aresample=48000" -ac 1 voice/$1.wav
}
one town Daniel 160 0.88 "This was a quiet little town." &
one crown Daniel 165 0.86 "Then, the crown was broken." &
one road Daniel 170 0.86 "And the goblins took the road." &
one king "Grandpa (English (UK))" 170 0.8 "Now, it is MY turn!" &
one begin Daniel 175 0.82 "Let the battle begin!" &
one fight Daniel 170 0.82 "Fight for the crown!" &
one eighteen Daniel 165 0.82 "Eighteen fighters!" &
one six Daniel 175 0.82 "Six ways to rumble!" &
one crystal Daniel 170 0.82 "Defend the crystal!" &
one dragon Daniel 165 0.80 "Slay the dragon!" &
one title Daniel 150 0.80 "Rumble Rabble!" &
wait; rm -rf $T; for f in voice/*.wav; do echo "$f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f)"; done
