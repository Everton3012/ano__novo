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

const TARGET_VOLUME = 0.65;

const MusicPlayer = forwardRef<MusicPlayerHandle>(function MusicPlayer(_, ref) {
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const audioSrc = LETTER_CONFIG.musica.arquivo.trim();

  const clearFade = () => {
    if (fadeTimerRef.current) {
      clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const fadeInAudio = (audio: HTMLAudioElement) => {
    clearFade();
    try {
      audio.volume = 0.08;
    } catch {
      // No iOS Safari, volume é controlado fisicamente pelo aparelho
      return;
    }

    fadeTimerRef.current = setInterval(() => {
      try {
        if (audio.paused) {
          clearFade();
          return;
        }
        const next = Math.min(TARGET_VOLUME, audio.volume + 0.04);
        audio.volume = next;
        if (next >= TARGET_VOLUME) {
          clearFade();
        }
      } catch {
        clearFade();
      }
    }, 90);
  };

  const startMusic = () => {
    const audio = audioRef.current;
    if (!audio || !audioSrc) return;
    if (!audio.paused) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          setIsPlaying(true);
          fadeInAudio(audio);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    } else {
      setIsPlaying(true);
      fadeInAudio(audio);
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio || !audioSrc) return;

    if (!audio.paused) {
      clearFade();
      audio.pause();
      setIsPlaying(false);
    } else {
      startMusic();
    }
  };

  useImperativeHandle(ref, () => ({
    start: startMusic,
  }));

  useEffect(() => {
    return () => {
      clearFade();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  if (!audioSrc) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="auto"
        loop
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <button
        type="button"
        className={`music-toggle${isPlaying ? " is-playing" : ""}`}
        onClick={toggleMusic}
        aria-label={
          isPlaying
            ? `Pausar ${LETTER_CONFIG.musica.titulo}`
            : `Tocar ${LETTER_CONFIG.musica.titulo}`
        }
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
    </>
  );
});

export default MusicPlayer;
