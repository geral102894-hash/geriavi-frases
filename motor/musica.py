# Música propia (sin muestras ajenas): marimba + bajo + palmas suaves. musica.py <nombre> <segundos> salida.wav
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
n, dur, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]; sr = 44100; N = int(dur * sr); m = np.zeros(N + sr * 3); rg = np.random.default_rng(5)
hz = lambda k: 440 * 2 ** ((k - 69) / 12)
def pon(s, t, g): i = int(t * sr); j = min(len(m), i + len(s)); m[i:j] += s[:j - i] * g
def mar(k, d=.9): t = np.arange(int(d * sr)) / sr; f = hz(k); return (np.sin(2*np.pi*f*t)*np.exp(-t*6) + .35*np.sin(2*np.pi*f*4*t)*np.exp(-t*18) + .1*np.sin(2*np.pi*f*10*t)*np.exp(-t*45)) * np.minimum(1, t / .003)
def bajo(k, d=.5): t = np.arange(int(d * sr)) / sr; f = hz(k); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * np.exp(-t*5) * np.minimum(1, t / .006)
def ruido(d, lo, hi, dc): t = np.arange(int(d * sr)) / sr; return sosfilt(butter(2, [lo, hi], 'band', fs=sr, output='sos'), rg.standard_normal(len(t))) * np.exp(-t * dc)
def bombo(): t = np.arange(int(.25 * sr)) / sr; return np.sin(2*np.pi*(50*t + 9*(1-np.exp(-t*30)))) * np.exp(-t*14)
bpm = 112 if n == 'bateria' else 104; q = 60 / bpm; ac = [[60,64,67,71],[57,60,64,67],[65,69,72,76],[55,59,62,67]] if n == 'bateria' else [[62,65,69,72],[55,59,62,65],[60,64,67,71],[57,61,64,67]]
pat = [0, 2, 1, 3, None, 2, 3, 1]; t = 0; c = 0
while t < dur - .15:
    a = ac[c % 4]; ult = t + 4*q > dur - .3
    for e in range(8):
        te = t + e*q/2 + (.018 if e % 2 else 0)
        if te > dur - .5: break
        if pat[e] is not None: pon(mar(a[pat[(e + c) % 8] or 0] + 12), te, .30 if e % 4 == 0 else .21)
        if e in (0, 3, 6): pon(bajo(a[0] - 24), te, .42)
        if e in (0, 4): pon(bombo(), te, .5)
        if e in (2, 6): pon(ruido(.16, 900, 5200, 32), te, .22)
        pon(ruido(.05, 7000, 14000, 90), te, .10)
    t += 4*q; c += 1
for k in (0, 4, 7, 12): pon(mar(ac[0][0] + 12 + k, 1.4), dur - .48, .16)
w = np.stack([m[:N], np.roll(m, 330)[:N] * .55 + m[:N] * .45], 1); fo = int(.18 * sr); w[-fo:] *= np.linspace(1, 0, fo)[:, None]
w = np.tanh(w / np.abs(w).max() * 1.25) * .62; wavfile.write(out, sr, (w * 32767).astype(np.int16))
