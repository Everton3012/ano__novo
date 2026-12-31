"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { LETTER_CONFIG } from "@/config/letter";

export interface MusicPlayerHandle {
  start: () => void;
}

/**
 * Balada romântica em Fá maior (~66 BPM):
 * Fmaj9 → C/E → Dm9 → Bbmaj7 → Gm9 → F/A → Bbmaj7 → Csus4 → C
 * Piano acústico sintetizado + cama de cordas suave + reverb quente + compressor
 * para soar claro, envolvente e audível tanto no notebook quanto no celular.
 */
interface BarData {
  bass: number;
  pad: number[];
  arp: number[];
  melody: Array<{ note: number; beat: number; dur: number; vel?: number }>;
}

const BALLAD: BarData[] = [
  {
    bass: 87.31, // F2
    pad: [174.61, 220.0, 261.63, 329.63],
    arp: [174.61, 261.63, 329.63, 392.0, 329.63, 261.63],
    melody: [
      { note: 523.25, beat: 0.0, dur: 2.4, vel: 1.0 },
      { note: 587.33, beat: 2.0, dur: 1.4, vel: 0.9 },
      { note: 659.25, beat: 3.0, dur: 1.9, vel: 0.95 },
    ],
  },
  {
    bass: 82.41, // E2
    pad: [164.81, 196.0, 261.63, 329.63],
    arp: [196.0, 261.63, 329.63, 392.0, 329.63, 261.63],
    melody: [
      { note: 587.33, beat: 0.0, dur: 2.6, vel: 0.95 },
      { note: 523.25, beat: 2.5, dur: 2.2, vel: 0.85 },
    ],
  },
  {
    bass: 73.42, // D2
    pad: [146.83, 220.0, 261.63, 329.63],
    arp: [146.83, 220.0, 261.63, 329.63, 261.63, 220.0],
    melody: [
      { note: 440.0, beat: 0.0, dur: 2.2, vel: 0.95 },
      { note: 523.25, beat: 2.0, dur: 1.5, vel: 0.9 },
      { note: 587.33, beat: 3.0, dur: 2.0, vel: 0.98 },
    ],
  },
  {
    bass: 116.54, // Bb2
    pad: [174.61, 220.0, 233.08, 293.66],
    arp: [174.61, 233.08, 293.66, 349.23, 293.66, 233.08],
    melody: [
      { note: 523.25, beat: 0.0, dur: 2.8, vel: 0.92 },
      { note: 440.0, beat: 2.6, dur: 2.0, vel: 0.84 },
    ],
  },
  {
    bass: 98.0, // G2
    pad: [196.0, 233.08, 293.66, 349.23],
    arp: [196.0, 233.08, 293.66, 392.0, 349.23, 293.66],
    melody: [
      { note: 466.16, beat: 0.0, dur: 2.2, vel: 0.95 },
      { note: 523.25, beat: 2.0, dur: 1.4, vel: 0.92 },
      { note: 587.33, beat: 3.0, dur: 2.1, vel: 1.0 },
    ],
  },
  {
    bass: 110.0, // A2
    pad: [174.61, 220.0, 261.63, 349.23],
    arp: [174.61, 220.0, 261.63, 349.23, 261.63, 220.0],
    melody: [
      { note: 698.46, beat: 0.0, dur: 2.5, vel: 0.96 },
      { note: 659.25, beat: 2.2, dur: 1.3, vel: 0.9 },
      { note: 587.33, beat: 3.2, dur: 1.6, vel: 0.86 },
    ],
  },
  {
    bass: 116.54, // Bb2
    pad: [174.61, 220.0, 233.08, 293.66],
    arp: [174.61, 233.08, 293.66, 349.23, 440.0, 349.23],
    melody: [
      { note: 523.25, beat: 0.0, dur: 2.6, vel: 0.94 },
      { note: 587.33, beat: 2.4, dur: 2.2, vel: 0.9 },
    ],
  },
  {
    bass: 130.81, // C3
    pad: [196.0, 261.63, 329.63, 392.0],
    arp: [196.0, 261.63, 349.23, 329.63, 261.63, 196.0],
    melody: [
      { note: 523.25, beat: 0.0, dur: 1.8, vel: 0.9 },
      { note: 440.0, beat: 1.8, dur: 1.4, vel: 0.85 },
      { note: 392.0, beat: 3.0, dur: 2.4, vel: 0.82 },
    ],
  },
];

const BEAT_SEC = 0.9;

function createWarmReverbImpulse(ctx: AudioContext, duration = 2.6, decay = 2.5) {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const impulse = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last * env;
    }
  }
  return impulse;
}

const MusicPlayer = forwardRef<MusicPlayerHandle>(function MusicPlayer(_, ref) {
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const barRef = useRef(0);
  const playingRef = useRef(false);

  const hasCustomMp3 = Boolean(LETTER_CONFIG.musica.arquivo.trim());

  const playPianoVoice = (
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    isMelody = false
  ) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(isMelody ? 2600 : 1500, startTime);
    filter.frequency.exponentialRampToValueAtTime(
      isMelody ? 580 : 380,
      startTime + duration
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(volume, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(
      volume * 0.5,
      startTime + Math.min(0.45, duration * 0.35)
    );
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const oscA = ctx.createOscillator();
    oscA.type = "triangle";
    oscA.frequency.setValueAtTime(freq, startTime);

    const oscB = ctx.createOscillator();
    oscB.type = "sine";
    oscB.frequency.setValueAtTime(freq, startTime);
    oscB.detune.setValueAtTime(isMelody ? 3.2 : 2.0, startTime);

    const oscHarm = ctx.createOscillator();
    oscHarm.type = "sine";
    oscHarm.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(isMelody ? 0.18 : 0.1, startTime);

    oscA.connect(filter);
    oscB.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(dest);

    oscA.start(startTime);
    oscB.start(startTime);
    oscHarm.start(startTime);

    const stopAt = startTime + duration + 0.12;
    oscA.stop(stopAt);
    oscB.stop(stopAt);
    oscHarm.stop(stopAt);
  };

  const playStringPad = (
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    startTime: number,
    duration: number
  ) => {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(720, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.exponentialRampToValueAtTime(0.055, startTime + duration * 0.35);
    env.gain.exponentialRampToValueAtTime(0.042, startTime + duration * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.4);

    filter.connect(env);
    env.connect(dest);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, startTime);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -4 : 4, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.45);
    });
  };

  const ensureAudioContext = () => {
    if (ctxRef.current) return ctxRef.current;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(3.5, ctx.currentTime);

    const dry = ctx.createGain();
    dry.gain.setValueAtTime(0.82, ctx.currentTime);

    const convolver = ctx.createConvolver();
    convolver.buffer = createWarmReverbImpulse(ctx, 2.6, 2.5);

    const wet = ctx.createGain();
    wet.gain.setValueAtTime(0.45, ctx.currentTime);

    master.connect(dry);
    dry.connect(compressor);
    master.connect(convolver);
    convolver.connect(wet);
    wet.connect(compressor);
    compressor.connect(ctx.destination);

    ctxRef.current = ctx;
    masterGainRef.current = master;
    return ctx;
  };

  const startSynth = () => {
    // Criado e retomado sincronamente no tick do clique (obrigatório em Safari/iOS!)
    const ctx = ensureAudioContext();
    if (!ctx || !masterGainRef.current) return;

    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const master = masterGainRef.current;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.001), now);
    master.gain.exponentialRampToValueAtTime(0.85, now + 1.2);

    if (loopTimerRef.current) {
      clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }

    const scheduleBar = () => {
      if (!ctxRef.current || !masterGainRef.current) return;
      const c = ctxRef.current;
      const m = masterGainRef.current;
      const bar = BALLAD[barRef.current % BALLAD.length];
      const t0 = c.currentTime + 0.05;
      const barDur = BEAT_SEC * 4;

      playStringPad(c, m, bar.pad, t0, barDur);
      playPianoVoice(c, m, bar.bass, t0, barDur * 1.15, 0.22, false);

      bar.arp.forEach((freq, idx) => {
        const humanShift = idx % 2 === 0 ? 0.01 : -0.008;
        playPianoVoice(
          c,
          m,
          freq,
          t0 + idx * (barDur / bar.arp.length) + humanShift,
          BEAT_SEC * 2.5,
          0.12,
          false
        );
      });

      bar.melody.forEach((mNote) => {
        const v = mNote.vel ?? 0.9;
        playPianoVoice(
          c,
          m,
          mNote.note,
          t0 + mNote.beat * BEAT_SEC + 0.02,
          mNote.dur * BEAT_SEC,
          0.2 * v,
          true
        );
      });

      barRef.current = (barRef.current + 1) % BALLAD.length;
    };

    scheduleBar();
    loopTimerRef.current = setInterval(scheduleBar, BEAT_SEC * 4 * 1000);
    playingRef.current = true;
    setIsPlaying(true);
  };

  const stopSynth = () => {
    if (loopTimerRef.current) {
      clearInterval(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    if (ctxRef.current && masterGainRef.current) {
      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setValueAtTime(
        Math.max(masterGainRef.current.gain.value, 0.001),
        now
      );
      masterGainRef.current.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    }
    playingRef.current = false;
    setIsPlaying(false);
  };

  const startMusic = () => {
    if (playingRef.current) return;

    if (hasCustomMp3) {
      if (!audioRef.current) {
        const audio = new Audio(LETTER_CONFIG.musica.arquivo);
        audio.loop = true;
        audio.volume = 0.55;
        audioRef.current = audio;
      }
      audioRef.current
        .play()
        .then(() => {
          playingRef.current = true;
          setIsPlaying(true);
        })
        .catch(() => {
          startSynth();
        });
      return;
    }

    startSynth();
  };

  const toggleMusic = () => {
    if (playingRef.current) {
      if (hasCustomMp3 && audioRef.current) {
        audioRef.current.pause();
        playingRef.current = false;
        setIsPlaying(false);
      } else {
        stopSynth();
      }
    } else {
      startMusic();
    }
  };

  useImperativeHandle(ref, () => ({
    start: startMusic,
  }));

  useEffect(() => {
    return () => {
      if (loopTimerRef.current) clearInterval(loopTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (ctxRef.current) {
        void ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      className={`music-toggle${isPlaying ? " is-playing" : ""}`}
      onClick={toggleMusic}
      aria-label={isPlaying ? "Pausar música" : "Tocar música"}
      title={isPlaying ? "Pausar música" : "Tocar música"}
    >
      <span className="music-bars" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span className="music-label">
        {isPlaying ? LETTER_CONFIG.musica.titulo : "Ouvir música"}
      </span>
    </button>
  );
});

export default MusicPlayer;
