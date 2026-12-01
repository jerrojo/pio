"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Copy } from "../lib/copy";
import type { Locale, Result } from "../lib/domain";
import { canon } from "../lib/words";
import { Icon } from "./Icons";
export function PhraseCard({
  result,
  locale,
  disabled,
  slow,
  onSlow,
  onPlay,
  current,
  meanings,
  playing,
  saying,
  pager,
  onTurn,
  enter,
  copy,
  language,
}: {
  result: Result;
  locale: Locale;
  disabled: boolean;
  slow: boolean;
  onSlow: (value: boolean) => void;
  onPlay: (word?: string) => void;
  // The word being practised on its own right now.
  current?: string;
  // What each word means in the learner's own language, in phrase order.
  meanings?: string[];
  // Pío's voice is saying the phrase right now.
  playing?: boolean;
  // Which word of the phrase the voice is on, to follow along.
  saying?: number | null;
  // The place of this phrase among the learner's phrases, when there are
  // others to go to; going there, by button or by swiping the card; and the
  // side this one came in from.
  pager?: { at: number; total: number } | null;
  onTurn?: (by: number) => void;
  enter?: string;
  // The words of the interface, and the name of the language of the phrase,
  // both in the learner's own language.
  copy: Copy;
  language: string;
}) {
  const accepted = result.outcome === "accepted";
  const weak = new Set(result.focus.map((word) => canon(word, locale)));
  const now = current ? canon(current, locale) : "";
  const missing = result.evidence?.words.some((w) => w.error === "Omission");
  // How clearly the whole phrase came through, from 0 to 10. Only for a
  // phrase said in full: one word practised alone gets no number.
  const graded =
    !current &&
    (accepted || result.outcome === "practice") &&
    result.evidence?.mode === "scripted" &&
    result.evidence.words.length > 1;
  const score = graded ? Math.round(result.evidence!.accuracy / 10) : null;
  // Swiping the card sideways leafs through the phrases. The card follows
  // the finger a little, so the gesture is felt before it is let go.
  const card = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number; side: boolean } | null>(null);
  const can = (by: number) =>
    !!pager && !disabled && pager.at + by >= 1 && pager.at + by <= pager.total;
  const settle = () => {
    touch.current = null;
    const el = card.current;
    if (!el) return;
    el.style.transition = "transform 0.2s, opacity 0.2s";
    el.style.transform = "";
    el.style.opacity = "";
  };
  return (
    <article
      ref={card}
      onTouchStart={(e) => {
        if (!pager || e.touches.length !== 1) return;
        touch.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          side: false,
        };
      }}
      onTouchMove={(e) => {
        const t = touch.current,
          el = card.current;
        if (!t || !el) return;
        const dx = e.touches[0].clientX - t.x,
          dy = e.touches[0].clientY - t.y;
        // Up and down belongs to reading a long phrase.
        if (!t.side && Math.abs(dy) > Math.abs(dx)) {
          touch.current = null;
          return;
        }
        if (Math.abs(dx) < 10) return;
        t.side = true;
        // Against the end of the deck the card barely gives.
        const give = can(dx < 0 ? 1 : -1) ? 0.6 : 0.15;
        el.style.transition = "none";
        el.style.transform = `translateX(${dx * give}px) rotate(${dx * give * 0.02}deg)`;
        el.style.opacity = String(1 - Math.min(0.4, Math.abs(dx) / 500));
      }}
      onTouchEnd={(e) => {
        const t = touch.current;
        if (!t) return;
        const dx = e.changedTouches[0].clientX - t.x;
        const by = dx < 0 ? 1 : -1;
        settle();
        if (t.side && Math.abs(dx) > 64 && can(by)) onTurn?.(by);
      }}
      onTouchCancel={settle}
      // "conversation" is also the name of the page section, whose spacing
      // must not reach this card.
      className={`phrase-card ${result.outcome === "conversation" ? "reply" : result.outcome} ${result.text.length > 60 ? "long" : ""} ${enter || ""}`}
      aria-label={copy.card.label}
    >
      <div className="phrase-top">
        {accepted && (
          <span className="phrase-badge">
            <Icon name="check" size={16} />
          </span>
        )}
        <span>
          {accepted
            ? copy.card.wellSaid
            : result.outcome === "conversation"
              ? "pío"
              : copy.card.yourPhrase(language)}
        </span>
        {score !== null && (
          <span
            className="score"
            role="img"
            aria-label={copy.card.score(score)}
          >
            <Count to={score} />
            <small>/10</small>
          </span>
        )}
        {pager && (
          <span className="pager">
            <button
              aria-label={copy.card.previous}
              disabled={!can(-1)}
              onClick={() => onTurn?.(-1)}
            >
              <Icon name="arrow" size={16} />
            </button>
            <span aria-hidden="true">
              {pager.at}/{pager.total}
            </span>
            <button
              aria-label={copy.card.next}
              disabled={!can(1)}
              onClick={() => onTurn?.(1)}
            >
              <Icon name="arrow" size={16} />
            </button>
          </span>
        )}
      </div>
      {/* A new phrase arrives word by word, the way it is about to be said. */}
      <p
        key={result.text}
        lang={locale}
        className={meanings ? "glossed" : undefined}
      >
        {/* The words to work on are marked inside the phrase itself, and the
            one being practised right now stands out. */}
        {result.text.split(/(\s+)/).map((part, index) => {
          const keys = part.split(/[-/]/).map((piece) => canon(piece, locale));
          const word =
            now && keys.includes(now) ? (
              <mark key={index} className="now">
                {part}
              </mark>
            ) : weak.size && keys.some((key) => weak.has(key)) ? (
              <mark key={index}>{part}</mark>
            ) : (
              part
            );
          // Words sit at the even places; under each goes what it means.
          // The room is kept from the start, before the meanings arrive.
          const place =
            saying == null || index % 2
              ? ""
              : index / 2 < saying
                ? "said"
                : index / 2 === saying
                  ? "saying"
                  : "unsaid";
          if (index % 2 || !part) return word;
          if (!meanings)
            return (
              <span key={index} className={`plain ${place}`}>
                {word}
              </span>
            );
          const meaning = meanings[index / 2];
          return (
            <span
              key={index}
              className={`word ${place}`}
              style={{ "--i": index / 2 } as CSSProperties}
            >
              {word}
              <small
                // Read aloud it would come out in the wrong voice, between
                // the words of the phrase.
                aria-hidden="true"
                key={meaning ? "meaning" : "waiting"}
                style={{ animationDelay: `${index * 25}ms` }}
              >
                {meaning || "\u00a0"}
              </small>
            </span>
          );
        })}
      </p>
      {result.gloss && <p className="gloss">{result.gloss}</p>}
      {result.focus.length > 0 && !current && (
        <div className="focus-words">
          <span>
            {missing
              ? copy.card.leftOut
              : result.evidence?.source === "azure-acoustic"
                ? copy.card.polish
                : result.focus.length === 1
                  ? copy.card.unclearOne
                  : copy.card.unclearMany}
          </span>
          {result.focus.map((word, index) => (
            <button
              key={`${word}-${index}`}
              disabled={disabled}
              onClick={() => onPlay(word)}
            >
              <Icon name="play" size={14} />
              <span className="sr-only">{copy.card.listen} </span>
              <span lang={locale}>{word}</span>
            </button>
          ))}
        </div>
      )}
      <div className="phrase-actions">
        <button className="listen" disabled={disabled} onClick={() => onPlay()}>
          <span className="listen-icon">
            {playing ? (
              <span className="bars">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <Icon name="play" size={16} />
            )}
          </span>
          {copy.card.listen}
        </button>
        <label className="switch-row">
          <input
            type="checkbox"
            role="switch"
            className="switch"
            checked={slow}
            onChange={(e) => onSlow(e.target.checked)}
          />
          {copy.card.slow}
        </label>
      </div>
    </article>
  );
}

// A number that climbs to its value, so the score is noticed as it lands.
function Count({ to }: { to: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setShown(to);
      return;
    }
    let step = 0;
    const steps = 10;
    const timer = setInterval(() => {
      step++;
      // Fast at first, slowing as it arrives.
      setShown(Math.round(to * (1 - Math.pow(1 - step / steps, 3))));
      if (step >= steps) clearInterval(timer);
    }, 50);
    return () => clearInterval(timer);
  }, [to]);
  return <>{shown}</>;
}
