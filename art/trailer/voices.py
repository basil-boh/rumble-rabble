# The voices, made on this computer with Kokoro (free, Apache licence). Usage: <venv>/bin/python voices.py <folder with the model files>
import sys, os, subprocess, soundfile as sf
from kokoro_onnx import Kokoro
M = sys.argv[1]; k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin'); v = k.get_voice_style
TELLER = v('bf_emma') * .62 + v('af_heart') * .38; KING = v('bm_george') * .5 + v('am_fenrir') * .5; BIG = v('am_fenrir') * .5 + v('am_michael') * .5
SAY = {  # name: (who, speed, words)
 't_once': ('t', .80, 'Once upon a time, in a valley of green and gold, there was a magic crown.'),
 't_every': ('t', .84, 'Every year, heroes came from far away to brawl for it.'),
 't_until': ('t', .76, 'Until the night... it shattered.'),
 't_who': ('t', .82, 'And whoever picked up a piece, was never the same again.'),
 't_goblins': ('t', .86, 'Goblins took the road.'),
 't_wolves': ('t', .84, 'Wolves came down, with eyes of gold.'),
 't_woods': ('t', .80, 'And deep in the woods, something began to sing.'),
 't_so': ('t', .80, 'So the valley called for heroes.'),
 't_nothing': ('t', .80, 'They came with nothing.'),
 't_legends': ('t', .78, 'And they became legends.'),
 't_king': ('t', .84, 'But the Goblin King would not give it back.'),
 't_far': ('t', .74, 'And far beneath his fort, something much older... opened her eyes.'),
 't_name': ('t', .72, 'Morrakh.'),
 't_every2': ('t', .80, 'Every fairytale needs its heroes.'),
 't_you': ('t', .76, 'Will you be one of them?'),
 't_oh': ('t', .80, 'So the heroes came. And oh, how they fought!'),
 't_wake': ('t', .80, 'But something old... is waking up.'),
 't_begins': ('t', .78, 'Your story begins now.'),
 'k_turn': ('k', .9, 'Now, it is MY turn!'),
 'a_one': ('a', .92, 'One arena.'), 'a_nofriends': ('a', .92, 'No friends.'), 'a_norules': ('a', .92, 'No mercy.'),
 'a_ffa': ('a', .95, 'Free for all!'), 'a_hill': ('a', .95, 'King of the hill!'), 'a_souls': ('a', .92, 'Soul harvest!'), 'a_giant': ('a', .92, 'One, against all!'),
 'a_eighteen': ('a', .92, 'Eighteen fighters!'), 'a_last': ('a', .88, 'Who will be the last one standing?'), 'a_title': ('a', .82, 'Rumble Rabble!'),
 'a_crystal': ('a', .92, 'Defend the crystal!'), 'a_dragon': ('a', .9, 'Slay the dragon!'), 'a_together': ('a', .92, 'Fight together!'), 'a_each': ('a', .92, 'Or fight each other!'),
}
hall = 'aecho=0.9:0.6:{}:{}'
FX = {
 't': 'highpass=f=70,equalizer=f=220:t=q:w=1:g=2,equalizer=f=5200:t=q:w=1.2:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=2,apad=pad_dur=1.4,aecho=0.92:0.8:61|97|149|233|341:0.13|0.11|0.09|0.07|0.05',
 'k': 'asetrate=48000*0.80,aresample=48000,atempo=1.08,highpass=f=50,equalizer=f=130:t=q:w=1:g=6,equalizer=f=2800:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=5:makeup=3,apad=pad_dur=1.0,aecho=0.85:0.75:47|83|131|211:0.25|0.2|0.14|0.1',
 'a': 'asplit[a][b];[a]asetrate=48000*0.84,aresample=48000[hi];[b]asetrate=48000*0.62,aresample=48000,atempo=1.355,lowpass=f=900,volume=0.45[lo];[hi][lo]amix=inputs=2:normalize=0,highpass=f=55,equalizer=f=140:t=q:w=1:g=4,equalizer=f=3200:t=q:w=1:g=4,acompressor=threshold=-20dB:ratio=5:attack=4:release=90:makeup=3,apad=pad_dur=0.8,aecho=0.85:0.75:47|83|131|211:0.2|0.16|0.12|0.08',
}
os.makedirs('voice', exist_ok=True); only = sys.argv[2:]
for n, (w, sp, text) in SAY.items():
    if only and n not in only: continue
    sp *= .85 if w == 't' else 1; a, r = k.create(text, voice={'t': TELLER, 'k': KING, 'a': BIG}[w], speed=sp, lang='en-gb' if w != 'a' else 'en-us'); sf.write(M + '/_v.wav', a, r)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', M + '/_v.wav', '-filter_complex', f"[0]aresample=48000,silenceremove=start_periods=1:start_threshold=-45dB,{FX[w]},loudnorm=I=-16:TP=-1.5,aresample=48000", '-ac', '1', f'voice/{n}.wav'], check=True)
    d = sf.info(f'voice/{n}.wav').duration; print(f'{n:12} {d - (1.7 if w == "t" else 1.2):.2f}s  {text}')
