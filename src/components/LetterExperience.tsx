"use client";

import { useEffect, useRef, useState } from "react";
import { LETTER_CONFIG } from "@/config/letter";
import { saveLetterImage } from "@/utils/saveLetterImage";
import SkyCanvas, { type SkyCanvasHandle } from "./SkyCanvas";
import MusicPlayer, { type MusicPlayerHandle } from "./MusicPlayer";

export default function LetterExperience() {
  const skyRef = useRef<SkyCanvasHandle | null>(null);
  const musicRef = useRef<MusicPlayerHandle | null>(null);
  const overlayRef = useRef<HTMLElement | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isOpening, setIsOpening] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [activeMilestone, setActiveMilestone] = useState<number | null>(null);
  const [toasted, setToasted] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");

  const salutation = LETTER_CONFIG.destinataria.trim()
    ? `Para ${LETTER_CONFIG.destinataria.trim()},`
    : "Para você,";

  useEffect(() => {
    document.body.classList.toggle("modal-open", isVisible);
    return () => {
      document.body.classList.remove("modal-open");
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleOverlayScroll = () => {
    const el = overlayRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(100);
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100));
    setReadProgress(pct);
  };

  const handleOpen = () => {
    if (isOpening || isVisible) return;
    setIsOpening(true);

    try {
      musicRef.current?.start();
    } catch {
      // Nunca bloqueia a abertura da carta
    }

    try {
      skyRef.current?.burst(window.innerWidth / 2, window.innerHeight / 2, 48);
    } catch {
      // Nunca bloqueia a abertura da carta
    }

    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      setIsVisible(true);
      if (overlayRef.current) {
        overlayRef.current.scrollTop = 0;
      }
      setReadProgress(0);
    }, 820);
  };

  const handleClose = () => {
    setIsVisible(false);
    setCelebrating(false);
    closeTimerRef.current = setTimeout(() => {
      setIsOpening(false);
    }, 380);
  };

  const handleToast = () => {
    setToasted(true);
    setCelebrating(true);
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const x = window.innerWidth * (0.15 + Math.random() * 0.7);
        const y = window.innerHeight * (0.12 + Math.random() * 0.42);
        skyRef.current?.burst(x, y, 54);
      }, i * 240);
    }
    setTimeout(() => {
      setCelebrating(false);
    }, 2400);
  };

  const handleSaveLetter = async () => {
    if (saveState === "saving") return;
    setSaveState("saving");
    try {
      await saveLetterImage();
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 4000);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 3500);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <>
      <SkyCanvas ref={skyRef} />
      <MusicPlayer ref={musicRef} />
      <div className="ambient-glow" aria-hidden="true" />
      <div className="horizon-glow" aria-hidden="true" />

      <main className={`stage${isVisible ? " is-hidden" : ""}`}>
        <div className="eyebrow">{LETTER_CONFIG.eyebrow}</div>

        <h1 className="hero-title">
          Antes do ano virar, <em>{LETTER_CONFIG.destinataria || "você"}</em>,
          tem uma carta que eu precisava te entregar.
        </h1>

        <p className="hero-lead">
          Posso não estar aí para te abraçar na meia-noite — mas deixei um
          pedaço do meu coração aqui dentro.
        </p>

        <div className={`envelope-scene${isOpening ? " is-opening" : ""}`}>
          <div
            className="envelope"
            role="button"
            tabIndex={0}
            aria-label="Abrir carta virtual"
            onClick={handleOpen}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpen();
              }
            }}
          >
            <div className="env-back" />

            <div className="letter-peek" aria-hidden="true">
              <div className="letter-peek-line">{salutation}</div>
              <div className="letter-peek-sub">
                {LETTER_CONFIG.heroSubtitulo}
              </div>
            </div>

            <div className="env-sides" />
            <div className="env-bottom" />
            <div className="env-trim" />
            <div className="env-flap" />

            <button
              className="wax-seal"
              type="button"
              aria-label="Quebrar o selo e abrir a carta"
              onClick={(e) => {
                e.stopPropagation();
                handleOpen();
              }}
            >
              <span>{LETTER_CONFIG.seloTexto}</span>
            </button>
          </div>
          <div className="envelope-shadow" />
        </div>

        <button type="button" className="hint-btn" onClick={handleOpen}>
          ✦ Toque no selo para abrir · aumente um pouquinho o som ✦
        </button>
      </main>

      {isVisible && (
        <div
          className="reading-progress"
          style={{ transform: `scaleX(${readProgress / 100})` }}
          aria-hidden="true"
        />
      )}

      <section
        ref={overlayRef}
        className={`letter-overlay${isVisible ? " is-visible" : ""}${
          celebrating ? " is-celebrating" : ""
        }`}
        aria-modal="true"
        role="dialog"
        aria-labelledby="letterTitle"
        onScroll={handleOverlayScroll}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <article className="paper-sheet">
          <button
            className="close-btn"
            type="button"
            aria-label="Fechar carta"
            onClick={handleClose}
          >
            &times;
          </button>

          <header className="letter-header">
            <div className="letter-date">{LETTER_CONFIG.dataCarta}</div>
            <h2 className="letter-salutation" id="letterTitle">
              {salutation}
            </h2>
            <p className="letter-subtitle">{LETTER_CONFIG.subtituloCarta}</p>
            <div className="ornament" aria-hidden="true">
              <span />
              <i>✦</i>
              <span />
            </div>
          </header>

          <div className="milestones-wrap">
            <div className="milestones" role="group" aria-label="Nossos marcos">
              {LETTER_CONFIG.marcos.map((marco, index) => (
                <button
                  key={marco.value}
                  type="button"
                  className={`milestone${
                    activeMilestone === index ? " is-active" : ""
                  }`}
                  onClick={() =>
                    setActiveMilestone(activeMilestone === index ? null : index)
                  }
                >
                  <div className="milestone-value">{marco.value}</div>
                  <div className="milestone-label">{marco.label}</div>
                </button>
              ))}
            </div>
            {activeMilestone === null ? (
              <p className="milestones-hint">
                Toque em um marco para abrir uma lembrança
              </p>
            ) : (
              <div
                key={activeMilestone}
                className="milestone-note"
                aria-live="polite"
              >
                {LETTER_CONFIG.marcos[activeMilestone].note}
              </div>
            )}
          </div>

          <div className="letter-body">
            <p className="drop-cap lead-paragraph">{LETTER_CONFIG.abertura}</p>

            {LETTER_CONFIG.secoes.map((secao) => (
              <section key={secao.numeral} className="letter-section">
                <h3 className="section-heading">
                  <span className="section-numeral">{secao.numeral}</span>
                  <span>{secao.title}</span>
                </h3>
                {secao.paragraphs.map((texto, i) => (
                  <p key={i}>{texto}</p>
                ))}
              </section>
            ))}

            <section className="letter-section">
              <h3 className="section-heading">
                <span className="section-numeral">
                  {LETTER_CONFIG.secaoFinal.numeral}
                </span>
                <span>{LETTER_CONFIG.secaoFinal.title}</span>
              </h3>
              {LETTER_CONFIG.secaoFinal.paragraphs.map((texto, i) => (
                <p key={i}>{texto}</p>
              ))}
            </section>

            <figure className="scripture-card">
              <div className="scripture-badge">
                {LETTER_CONFIG.passagemBiblica.referencia}
              </div>
              <blockquote className="scripture-text">
                {LETTER_CONFIG.passagemBiblica.texto}
              </blockquote>
            </figure>

            <blockquote className="highlight-quote">
              {LETTER_CONFIG.destaque}
            </blockquote>

            <p className="closing-paragraph">{LETTER_CONFIG.encerramento}</p>
          </div>

          <footer className="letter-sign">
            <span className="sign-lead">
              Com todo o meu carinho e admiração,
            </span>
            <span className="sign-name">{LETTER_CONFIG.assinatura}</span>
          </footer>

          <p className="sign-ps">{LETTER_CONFIG.ps}</p>

          <div className="letter-actions">
            <button className="toast-btn" type="button" onClick={handleToast}>
              {toasted
                ? "Um brinde a nós dois 🥂"
                : "Brindar a 2027 com você ✨"}
            </button>

            {toasted && (
              <div className="toast-message" aria-live="polite">
                🥂 {LETTER_CONFIG.mensagemBrinde}
              </div>
            )}

            <div className="keep-actions">
              <button
                className="save-btn"
                type="button"
                onClick={handleSaveLetter}
                disabled={saveState === "saving"}
              >
                {saveState === "saving"
                  ? "Preparando lembrança..."
                  : saveState === "saved"
                    ? "Carta pronta para guardar ♥"
                    : saveState === "error"
                      ? "Tentar salvar novamente"
                      : "Guardar carta na galeria"}
              </button>

              <button
                className="pdf-btn"
                type="button"
                onClick={handlePrintPdf}
              >
                Salvar em PDF
              </button>
            </div>

            <button
              className="refold-btn"
              type="button"
              onClick={handleClose}
            >
              Fechar e voltar ao envelope
            </button>
          </div>
        </article>
      </section>
    </>
  );
}
