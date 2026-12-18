"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  addMastery,
  addPending,
  addRecall,
  dueRecall,
  gradeRecall,
  localDay,
  readRecall,
  recallKey,
  recallVerdict,
  reviewedRecall,
  reviewRound,
  hintOf,
  type Recall,
  countMastery,
  hardToday,
  pendingFor,
  readReview,
  reviewKey,
  winPending,
  preferenceKey,
  progressKey,
  readMastery,
  readPreferences,
  streak,
  type Mastered,
  type Pending,
  type Preferences,
  type Reference,
  type Result,
  type Turn,
  type Locale,
} from "../lib/domain";
import { Recorder, releaseMic, warmMic } from "../lib/recorder";
import { Ear } from "../lib/ear";
import { anySignal } from "../lib/signal";
import { readTurn } from "../lib/turn-reply";
import { encodeWav } from "../lib/wav";
import { Icon, Mascot } from "./Icons";
import { LanguageForm } from "./LanguageForm";
import { flyStar, hop, ripple } from "../lib/effects";
import { cue, type Cue } from "../lib/sounds";
import {
  browserLocale,
  copyFor,
  languageIn,
  languageName,
  type Copy,
} from "../lib/copy";

import { PhraseCard } from "./PhraseCard";
import { lessons, lessonTitle } from "../lib/lessons";
import {
  connectionState,
  mascotMood,
  microphoneLabel,
  readStatus,
  sessionCopy,
  type Phase,
  type Status,
  toDrill,
  meaningOf,
} from "../lib/experience";
// Everything is said by Pío, in the first person, without jargon.
function message(error: unknown, copy: Copy) {
  if (error instanceof Error)
    return copy.errors[error.message] || copy.errors[error.name] || copy.failed;
  return copy.failed;
}
// Errors where sending the same recording again cannot help.
const speakAgain = [
  "phrase-too-long",
  "assessment-incomplete",
  "assessment-unavailable",
  "invalid-audio",
  "invalid-input",
];
// The iPhone app listens for messages from the page: it vibrates, and it
// can ask for a rating. On the web there is nobody listening.
function tellApp(message: unknown) {
  const app = (
    window as unknown as {
      webkit?: {
        messageHandlers?: { pio?: { postMessage(message: unknown): void } };
      };
    }
  ).webkit?.messageHandlers?.pio;
  app?.postMessage(message);
  return !!app;
}
// Second feedback channel for touch devices; silently absent elsewhere.
function buzz(pattern: number | number[]) {
  try {
    if (!tellApp({ haptic: pattern })) navigator.vibrate?.(pattern);
  } catch {}
}
async function checked(response: Response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    // The firewall's own "slow down" (a 429 or a plain refusal) carries no
    // code of ours.
    throw new Error(
      body.code ||
        ([403, 429].includes(response.status)
          ? "too-many-requests"
          : "service-unavailable"),
    );
  }
  return response;
}
// How long Pío listens to silence before it stops by itself.
const patience = 20;
const statusKey = "pio.status.v1";
const milestoneKey = "pio.milestone.v1";
type Lock = { release(): Promise<void> };

type Card = {
  text: string;
  proof: string;
  prompt: string;
  ask?: string;
  icon?: string;
};
const lessonsKey = "pio.lessons.v1";
export function Pio() {
  const [loaded, setLoaded] = useState(false),
    [preferences, setPreferences] = useState<Preferences | null>(null),
    [status, setStatus] = useState<Status | null>(null),
    [checkingStatus, setCheckingStatus] = useState(true),
    [statusFailed, setStatusFailed] = useState(false),
    // The phone itself says it has no network at all.
    [offline, setOffline] = useState(false);
  // The language everything is written in: the learner's own. While the
  // language form is open it follows the choice being made there, and before
  // any choice it follows the browser.
  const [draft, setDraft] = useState<Locale | "">("");
  const ui =
    draft ||
    preferences?.native ||
    (loaded
      ? browserLocale(navigator.languages || [navigator.language])
      : "") ||
    // A device in a language pío does not speak yet starts in English, the
    // one most people can read.
    "en-US";
  const t = copyFor(ui);
  const say = useRef(t);
  useEffect(() => {
    say.current = t;
    document.documentElement.lang = ui;
  }, [t, ui]);
  const [phase, setPhase] = useState<Phase>("idle"),
    [result, setResult] = useState<Result | null>(null),
    [issue, setIssue] = useState(""),
    [notice, setNotice] = useState(""),
    // The session stopped listening and waits for a tap.
    [paused, setPaused] = useState(false),
    [stopped, setStopped] = useState(false),
    // What each word of a phrase means, by phrase, as it arrives.
    [glosses, setGlosses] = useState<Record<string, string[]>>({}),
    // The last attempt was not heard; the phrase on screen is unchanged.
    [missed, setMissed] = useState(false),
    // Failed attempts in a row at the phrase on screen.
    [tries, setTries] = useState(0),
    // Guided practice: the word on turn, for the screen.
    [step, setStep] = useState<{
      word: string;
      at: number;
      total: number;
      again: boolean;
      hint?: string;
    } | null>(null),
    // The words were just practised one by one; next comes the whole phrase.
    [whole, setWhole] = useState(false),
    // The last attempt at the phrase was heard, but very quietly.
    [faint, setFaint] = useState(false),
    // A phrase of the review was just left for another day.
    [later, setLater] = useState(false);
  // Guided practice: the words of the phrase that did not come through, the
  // one being worked on, and how many times it has been missed.
  // Weakest sound of each word in the last attempts, when the assessor names it.
  const hints = useRef(new Map<string, string>());
  const noteSounds = (reply: Result) => {
    for (const w of reply.evidence?.words || []) {
      const worst = [...(w.parts || [])].sort(
        (a, b) => a.accuracy - b.accuracy,
      )[0];
      if (worst && worst.accuracy < 60)
        hints.current.set(w.text, `Cuida el sonido «${worst.text}».`);
      else hints.current.delete(w.text);
    }
  };
  const drill = useRef<{ words: string[]; at: number; tries: number } | null>(
    null,
  );
  const [entries, setEntries] = useState<Mastered[]>([]),
    [review, setReview] = useState<Pending[]>([]),
    // Phrases said well, each with the day it is next asked from memory.
    [recalls, setRecalls] = useState<Recall[]>([]),
    // The phrase being asked from memory: only its meaning is shown.
    [quiz, setQuiz] = useState<{
      prompt: string;
      at: number;
      total: number;
      // A phrase missed earlier in this review, on its second go.
      again: boolean;
      // Cards still to come after this one.
      left: number;
      // An older phrase mixed into the review.
      old: boolean;
    } | null>(null),
    // The hint asked for the phrase on turn.
    [hint, setHint] = useState(""),
    // The question of the review on turn, kept in sight while its phrase is
    // shown and practised.
    [round, setRound] = useState<{
      prompt: string;
      label: string;
    } | null>(null),
    // A review just finished: how many came back at the first go.
    [closed, setClosed] = useState<{
      won: number;
      total: number;
      lesson?: boolean;
    } | null>(null),
    // The phrase just said well came from memory.
    [remembered, setRemembered] = useState(false),
    // The word of the phrase Pío's voice is on right now, to follow along.
    [saying, setSaying] = useState<number | null>(null),
    [slow, setSlow] = useState(false),
    [settingsRevision, setSettingsRevision] = useState(0),
    [recovery, setRecovery] = useState<
      "record" | "submit" | "play" | "languages" | null
    >(null);
  const reference = useRef<Reference | null>(null),
    loose = useRef(false),
    history = useRef<Turn["history"]>([]),
    epoch = useRef(0),
    live = useRef<Phase>("idle"),
    recorder = useRef<Recorder | null>(null),
    controller = useRef<AbortController | null>(null),
    audio = useRef<HTMLAudioElement | null>(null),
    voice = useRef<HTMLAudioElement | null>(null),
    audioUrl = useRef<string | null>(null),
    retained = useRef<Blob | null>(null),
    settings = useRef<HTMLDialogElement>(null),
    recording = useRef(false),
    startRef = useRef<(auto?: boolean) => void>(() => {});
  // Review from memory: the phrases to ask, the one on turn, and the ones
  // already given a second go after a miss.
  const recall = useRef<{
    queue: Recall[];
    // The older phrase mixed in, when there is one.
    old?: string;
    at: number;
    again: Set<string>;
    // How many phrases the review set out with, and how many came back at
    // the first go: a miss never moves the finish line.
    total: number;
    won: number;
  } | null>(null);
  const quizzed = useRef<Recall | null>(null);
  const hinted = useRef(false);
  // A class in progress: its cards in order, the one on screen, and whether
  // its scene (the phrases asked from memory) has begun.
  const lesson = useRef<{
    id: string;
    title: string;
    items: Card[];
    at: number;
    asked: boolean;
  } | null>(null);
  const [course, setCourse] = useState<{
    at: number;
    total: number;
    prompt: string;
    icon?: string;
  } | null>(null);
  // The small picture that goes with each phrase of the class in progress.
  const icons = useRef(new Map<string, string>());
  const classes = useRef<HTMLDialogElement>(null);
  const [taken, setTaken] = useState<string[]>([]);
  // Phrases of this visit that are not yet among the ones kept for review:
  // together they are the deck the learner can leaf through.
  const extras = useRef<{ text: string; proof: string; prompt: string }[]>([]);
  // Which way the phrase on screen came in, for its entrance.
  const [slide, setSlide] = useState({ by: 0, n: 0 });
  const recallList = useRef<Recall[]>([]);
  // What each phrase of this visit means, in the learner's own words.
  const prompts = useRef(new Map<string, string>());
  // Phrases said well for the first time since the last review.
  const fresh = useRef(0);
  // The learner left a review or talked past it: Pío does not start another
  // by itself in this visit. The one offered on opening is still theirs.
  const resting = useRef(false);
  const captureContext = useRef<AudioContext | null>(null);
  const statusController = useRef<AbortController | null>(null);
  const lastPlayback = useRef<{ text: string; word?: string } | null>(null);
  // Microphone already granted: later turns skip the permission message.
  const granted = useRef(false);
  // Background noise level learned from earlier turns, for end-of-speech.
  const noiseFloor = useRef(0.004);
  // Consecutive turns where nothing usable was heard.
  const misses = useRef(0);
  // Live listening: what Pío is hearing right now, and the permit for the
  // next turn, asked for while Pío is still speaking.
  const [hearing, setHearing] = useState("");
  const ear = useRef<Ear | null>(null);
  const permit = useRef<Promise<string | null> | null>(null);
  function askPermit() {
    return fetch("/api/ear", {
      method: "POST",
      signal: anySignal(6000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => (typeof body?.token === "string" ? body.token : null))
      .catch(() => null);
  }
  // Attempts at the current phrase of which nothing was understood.
  const blank = useRef(0);
  // Words of the phrase on turn that already had their turn alone, whether
  // they came through or were left after three tries: a word is not practised
  // alone twice for the same phrase, so nobody goes round in circles on it.
  const known = useRef<{ text: string; words: Set<string> }>({
    text: "",
    words: new Set(),
  });
  // How the last recording began: how long the microphone took to open and
  // when the voice started. Numbers only, to find cut-off beginnings.
  const micStat = useRef("");
  // Seconds of waiting before the voice that the last recording leaves out.
  const lead = useRef(0);
  // The loudest moment of the last recording.
  const loudest = useRef(1);
  // Attempts at the phrase on turn in a review that did not come through.
  const stuck = useRef(0);
  // Turns Pío started by itself since the learner last touched the screen or
  // got a phrase right. A room with a TV on must not keep a session going.
  const unattended = useRef(0);
  // Voices already generated in this visit: replays are instant and free.
  const voices = useRef(new Map<string, Blob>());
  // Server signatures of the phrases it produced, needed to ask for a voice.
  const proofs = useRef(new Map<string, string>());
  const warmed = useRef(false);
  const slowNow = useRef(false);
  const watchdog = useRef<ReturnType<typeof setInterval> | null>(null);
  const celebration = useRef<ReturnType<typeof setTimeout> | null>(null);
  const awake = useRef<Lock | null>(null);
  const orb = useRef<HTMLDivElement>(null),
    mic = useRef<HTMLButtonElement>(null);
  const go = (next: Phase) => {
    live.current = next;
    setPhase(next);
  };
  // The voice level moves the orb and the button many times a second, so it
  // is written straight to the elements instead of re-rendering the screen.
  const showLevel = (value: number) => {
    for (const element of [orb.current, mic.current])
      element?.style.setProperty("--level", String(value));
  };
  async function refreshStatus(quiet = false) {
    statusController.current?.abort();
    const control = new AbortController();
    statusController.current = control;
    if (!quiet) {
      setCheckingStatus(true);
      setStatusFailed(false);
    }
    try {
      const response = await checked(
        await fetch("/api/status", {
          cache: "no-store",
          signal: anySignal(8000, control.signal),
        }),
      );
      const next = readStatus(await response.json());
      if (control.signal.aborted) return;
      setStatus(next);
      setStatusFailed(false);
      setOffline(false);
      try {
        localStorage.setItem(statusKey, JSON.stringify(next));
      } catch {}
    } catch {
      if (!control.signal.aborted && !quiet) setStatusFailed(true);
    } finally {
      if (!control.signal.aborted) setCheckingStatus(false);
    }
  }
  useEffect(() => {
    let known = false;
    try {
      setPreferences(readPreferences(localStorage.getItem(preferenceKey)));
      setEntries(readMastery(localStorage.getItem(progressKey)));
      setReview(readReview(localStorage.getItem(reviewKey)));
      recallList.current = readRecall(localStorage.getItem(recallKey));
      setRecalls(recallList.current);
      const marks: unknown = JSON.parse(
        localStorage.getItem(lessonsKey) || "[]",
      );
      if (Array.isArray(marks))
        setTaken(marks.filter((m) => typeof m === "string").slice(-200));
      // The last known status shows the microphone at once on a return visit;
      // the real one is confirmed in the background.
      const cached = readStatus(
        JSON.parse(localStorage.getItem(statusKey) || "null"),
      );
      if (cached.access) {
        setStatus(cached);
        setCheckingStatus(false);
        known = true;
      }
    } catch {}
    setLoaded(true);
    void refreshStatus(known);
    const online = () => {
      setOffline(false);
      void refreshStatus(true);
    };
    // Without a network nothing said would get anywhere: stop listening and
    // say so at once, instead of failing a turn later.
    const dropped = () => {
      setOffline(true);
      if (live.current !== "idle" && live.current !== "speaking")
        pauseRef.current();
    };
    if (navigator.onLine === false) setOffline(true);
    window.addEventListener("online", online);
    window.addEventListener("offline", dropped);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", dropped);
      epoch.current++;
      controller.current?.abort();
      statusController.current?.abort();
      recorder.current?.cancel();
      releaseMic();
      audio.current?.pause();
      if (watchdog.current) clearInterval(watchdog.current);
      if (celebration.current) clearTimeout(celebration.current);
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      void captureContext.current?.close();
    };
  }, []);
  function cancel() {
    epoch.current++;
    recording.current = false;
    if (watchdog.current) clearInterval(watchdog.current);
    if (celebration.current) clearTimeout(celebration.current);
    watchdog.current = celebration.current = null;
    controller.current?.abort();
    ear.current?.close();
    ear.current = null;
    recorder.current?.cancel();
    recorder.current = null;
    audio.current?.pause();
    audio.current = null;
    if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
    audioUrl.current = null;
    go("idle");
    showLevel(0);
  }
  // Stop everything and say so: Pío never looks like it is listening when the
  // microphone is off.
  function pause(byLearner = false) {
    cancel();
    releaseMic();
    setPaused(true);
    setStopped(byLearner);
  }
  // The microphone gave nothing usable. The next tap opens it again from
  // nothing, with a new audio clock, instead of trusting one that may have
  // been left dead by a call, another app or the phone going to sleep.
  function freshAudio() {
    releaseMic();
    void captureContext.current?.close().catch(() => {});
    captureContext.current = null;
  }
  const pauseRef = useRef(pause);
  pauseRef.current = pause;
  useEffect(() => {
    const changed = () => {
      // A reply already on its way is kept and shown on return; the
      // microphone and the voice stop as soon as the page is hidden.
      if (document.hidden && live.current !== "thinking") {
        if (live.current !== "idle") pauseRef.current();
      } else if (!document.hidden && live.current !== "idle") void stayAwake();
    };
    document.addEventListener("visibilitychange", changed);
    return () => document.removeEventListener("visibilitychange", changed);
  }, []);
  // Nobody touches the screen in a hands-free session, so keep it on.
  async function stayAwake() {
    if (awake.current) return;
    try {
      const lock = await (
        navigator as Navigator & {
          wakeLock?: { request(type: "screen"): Promise<Lock> };
        }
      ).wakeLock?.request("screen");
      if (lock) awake.current = lock;
    } catch {}
  }
  useEffect(() => {
    if (phase !== "idle") void stayAwake();
    else {
      void awake.current?.release().catch(() => {});
      awake.current = null;
    }
  }, [phase]);
  useEffect(() => {
    const changed = (event: StorageEvent) => {
      if (event.key === preferenceKey) {
        reset();
        setPreferences(readPreferences(event.newValue));
      }
      if (event.key === progressKey) setEntries(readMastery(event.newValue));
      if (event.key === reviewKey) setReview(readReview(event.newValue));
      if (event.key === recallKey) {
        recallList.current = readRecall(event.newValue);
        setRecalls(recallList.current);
      }
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);
  function reset() {
    cancel();
    reference.current = null;
    loose.current = false;
    history.current = [];
    retained.current = null;
    drill.current = null;
    recall.current = quizzed.current = null;
    lesson.current = null;
    setCourse(null);
    setQuiz(null);
    setRound(null);
    setClosed(null);
    setRemembered(false);
    hints.current.clear();
    setStep(null);
    setWhole(false);
    voices.current.clear();
    proofs.current.clear();
    lastPlayback.current = null;
    misses.current = stuck.current = 0;
    setFaint(false);
    setLater(false);
    setRecovery(null);
    setResult(null);
    setIssue("");
    setPaused(false);
    setMissed(false);
    setTries(0);
  }
  // Three phrases said well: celebrated once, and the moment the iPhone app
  // asks for a rating.
  const [milestone, setMilestone] = useState(false);
  const reached = useRef(false);
  // Set when new languages are saved: listen as soon as Pío is ready for them.
  const wake = useRef(false);
  function save(p: Preferences) {
    settings.current?.close();
    setDraft("");
    if (p.native === preferences?.native && p.target === preferences?.target)
      return;
    reset();
    extras.current = [];
    setPreferences(p);
    // With the languages chosen there is nothing left to set up: Pío starts
    // listening by itself. Sound and the audio clock must be unlocked inside
    // this tap, or a phone would refuse them a moment later.
    unlockVoice();
    try {
      if (!captureContext.current || captureContext.current.state === "closed")
        captureContext.current = new AudioContext();
      void captureContext.current.resume();
    } catch {}
    wake.current = true;
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(p));
    } catch {
      setNotice(say.current.saveFailed);
    }
  }
  function openSettings() {
    if (live.current !== "idle") pause();
    setSettingsRevision((v) => v + 1);
    settings.current?.showModal();
  }
  function done(token: number, resume = true) {
    if (token !== epoch.current) return;
    // The session is continuous: after each turn Pío listens again by itself.
    if (resume && !document.hidden) startRef.current(true);
    else pause();
  }
  // Says a phrase the server produced, or one word of it.
  async function play(
    text: string,
    token = epoch.current,
    resume = false,
    ready?: Blob | null,
    word?: string,
  ) {
    if (!preferences) return;
    lastPlayback.current = { text, word };
    if (resume && !permit.current) permit.current = askPermit();
    setRecovery(null);
    setIssue("");
    setPaused(false);
    // Back from another app: show the reply, but do not talk to an empty room.
    if (document.hidden) {
      pause();
      return;
    }
    go("preparing-voice");
    controller.current?.abort();
    const control = new AbortController();
    controller.current = control;
    audio.current?.pause();
    audio.current = null;
    try {
      const key = word || text;
      let blob = ready || voices.current.get(key);
      if (!blob) {
        const response = await checked(
          await fetch("/api/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text,
              word,
              locale: preferences.target,
              proof: proofs.current.get(text) || "",
            }),
            signal: anySignal(25000, control.signal),
          }),
        );
        blob = await response.blob();
      }
      if (!voices.current.has(key) && voices.current.size >= 40)
        voices.current.delete(voices.current.keys().next().value as string);
      voices.current.set(key, blob);
      if (token !== epoch.current || control.signal.aborted) return;
      if (audioUrl.current) URL.revokeObjectURL(audioUrl.current);
      audioUrl.current = URL.createObjectURL(blob);
      // Reuse the element unlocked by the user's tap so phones allow playback
      // that starts after a network round trip.
      const player = voice.current || new Audio();
      voice.current = player;
      player.onended =
        player.onerror =
        player.onpause =
        player.onplaying =
        player.ontimeupdate =
          null;
      player.src = audioUrl.current;
      audio.current = player;
      const pace = () => {
        // A word Pío repeats after a miss is said more slowly, and a long
        // one missed twice more slowly still, so each syllable can be heard.
        const d = drill.current;
        player.defaultPlaybackRate = player.playbackRate =
          d && d.tries > 1 && d.words[d.at].length >= 8
            ? 0.65
            : slowNow.current || (d?.tries ?? 0) > 0
              ? 0.8
              : 1;
      };
      pace();
      player.preservesPitch = true;
      // Some browsers reset the speed when a new clip loads.
      player.onplaying = pace;
      const mine = () => token === epoch.current && audio.current === player;
      player.onended = () => {
        if (!mine()) return;
        audio.current = null;
        done(token, resume);
      };
      // Headphones pulled out, a call, the lock screen: the voice was stopped
      // from outside, so wait for the learner instead of hanging in "speaking".
      // Near the end of the phrase the microphone starts opening, so it is
      // already listening when the learner answers and no first word is lost.
      let warmed = false;
      const left = () =>
        Number.isFinite(player.duration)
          ? (player.duration - player.currentTime) / (player.playbackRate || 1)
          : Infinity;
      player.ontimeupdate = () => {
        if (warmed || !resume || !granted.current || !mine()) return;
        if (left() > 0.8) return;
        warmed = true;
        warmMic();
      };
      player.onpause = () => {
        if (!mine() || player.ended) return;
        // A phone may stop the last instant of the voice as the microphone
        // opens: that is the phrase ending, not an interruption.
        if (warmed && left() < 1.2) {
          audio.current = null;
          done(token, resume);
        } else pause();
      };
      player.onerror = () => {
        if (!mine()) return;
        voices.current.delete(key);
        pause();
        setIssue(say.current.voiceFailed);
        setRecovery("play");
      };
      go("speaking");
      // The phrase lights up word by word as it is said. The voice gives no
      // timings, so each word gets a share of the clip by its length: close
      // enough to follow with the eyes.
      if (!word) {
        const lengths = text
          .trim()
          .split(/\s+/)
          .map((w) => w.length + 1);
        const whole = lengths.reduce((a, b) => a + b, 0);
        const follow = () => {
          if (!mine() || player.ended) {
            setSaying(null);
            return;
          }
          const length = player.duration;
          if (Number.isFinite(length) && length > 0) {
            // The clip ends with a moment of silence.
            let left =
              Math.min(1, player.currentTime / (length * 0.94)) * whole;
            let at = 0;
            while (at < lengths.length - 1 && left > lengths[at])
              left -= lengths[at++];
            setSaying(at);
          }
          requestAnimationFrame(follow);
        };
        requestAnimationFrame(follow);
      }
      try {
        await player.play();
      } catch {
        if (mine()) {
          pause();
          setIssue(say.current.soundBlocked);
          setRecovery("play");
        }
      }
    } catch (error) {
      if (token === epoch.current && !control.signal.aborted) {
        pause();
        setIssue(message(error, say.current));
        setRecovery("play");
      }
    }
  }
  // Asks once per phrase what each of its words means. It never holds the
  // turn up, and without an answer the phrase simply shows as before.
  const asked = useRef(new Set<string>());
  function explain(text: string) {
    const proof = proofs.current.get(text);
    if (!preferences || !text || !proof || asked.current.has(text)) return;
    asked.current.add(text);
    // An empty list holds the room under each word while the answer is on
    // its way, so the card does not grow under the learner's eyes.
    setGlosses((all) => ({ ...all, [text]: [] }));
    const failed = () => {
      asked.current.delete(text);
      setGlosses((all) => {
        const rest = { ...all };
        delete rest[text];
        return rest;
      });
    };
    void fetch("/api/gloss", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        locale: preferences.target,
        native: preferences.native,
        proof,
      }),
      signal: anySignal(15000),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { words?: unknown } | null) => {
        const words = data?.words;
        if (
          Array.isArray(words) &&
          words.length === text.trim().split(/\s+/).length &&
          words.every((w) => typeof w === "string")
        )
          setGlosses((all) => ({ ...all, [text]: words as string[] }));
        else failed();
      })
      .catch(failed);
  }
  // Everything the session must remember about a reply is stored the moment
  // it arrives, so nothing is lost if the learner interrupts its voice.
  function saveRecall(next: Recall[]) {
    recallList.current = next;
    setRecalls(next);
    try {
      localStorage.setItem(recallKey, JSON.stringify(next));
    } catch {}
  }
  // A phrase asked from memory came out or did not. One that did not gets a
  // second go at the end of the same review.
  function settle(item: Recall, right: boolean | "hint") {
    if (!preferences) return;
    const graded = gradeRecall(
      recallList.current,
      item.text,
      preferences,
      right,
    );
    // The scene of a class is part of learning it: its phrases can still be
    // practised today.
    saveRecall(
      lesson.current ? graded : reviewedRecall(graded, item.text, preferences),
    );
    const r = recall.current;
    if (right && r && !r.again.has(item.text)) r.won++;
    if (!right && r && !r.again.has(item.text)) {
      r.again.add(item.text);
      r.queue.push(item);
    }
  }
  // Puts the phrase on turn to the learner: its meaning, and nothing else.
  function ask() {
    const r = recall.current,
      item = r?.queue[r.at];
    if (!r || !item || !preferences) return false;
    cancel();
    drill.current = null;
    setStep(null);
    setWhole(false);
    setResult(null);
    setMissed(false);
    setTries(0);
    setFaint(false);
    stuck.current = 0;
    setRemembered(false);
    setPaused(false);
    reference.current = {
      id: crypto.randomUUID(),
      text: item.text,
      locale: preferences.target,
    };
    loose.current = false;
    proofs.current.set(item.text, item.proof);
    quizzed.current = item;
    hinted.current = false;
    setHint("");
    const again = r.at >= r.total,
      at = Math.min(r.at + 1, r.total),
      old = !again && item.text === r.old;
    setQuiz({
      prompt: item.prompt,
      at,
      total: r.total,
      again,
      left: r.queue.length - r.at - 1,
      old,
    });
    setRound({
      prompt: item.prompt,
      label: again
        ? say.current.recall.again
        : say.current.recall.label(at, r.total) +
          (old ? ` · ${say.current.recall.old}` : ""),
    });
    setClosed(null);
    return true;
  }
  // A few at a time: a review is a pause between phrases, not a lesson. The
  // latest five, in the order they were learned.
  function beginReview(due: Recall[]) {
    fresh.current = 0;
    const { queue, old } = reviewRound(due);
    recall.current = {
      old,
      queue,
      at: 0,
      again: new Set(),
      total: queue.length,
      won: 0,
    };
    return ask();
  }
  // After a phrase said well: the next one to ask, when a review is going on
  // or three new phrases have gone by since the last one.
  function advance() {
    const r = recall.current;
    if (r) {
      r.at++;
      if (ask()) return true;
      // The review is over: say so, with what came back. A class ends
      // with its scene, and is remembered as taken.
      const L = lesson.current;
      if (L && preferences) {
        const mark = `${preferences.native}:${preferences.target}:${L.id}`;
        const next = [...taken.filter((m) => m !== mark), mark].slice(-200);
        setTaken(next);
        try {
          localStorage.setItem(lessonsKey, JSON.stringify(next));
        } catch {}
        // Its words were just said and used in its phrases: like those, they
        // come back tomorrow, not in a review a minute from now.
        let list = recallList.current;
        for (const item of L.items)
          if (!item.ask)
            list = list.map((e) =>
              e.text === item.text && e.step === 0
                ? gradeRecall([e], e.text, preferences, true)[0]
                : e,
            );
        saveRecall(list);
        lesson.current = null;
        setCourse(null);
      }
      setClosed({ won: r.won, total: r.total, lesson: !!L });
      setRound(null);
      recall.current = null;
      return false;
    }
    if (fresh.current < 3 || resting.current || !preferences) return false;
    const due = dueRecall(recallList.current, preferences);
    return due.length > 0 && beginReview(due);
  }
  // "No me acuerdo": Pío shows the phrase and says it, and it is practised
  // like any other.
  function reveal() {
    const item = quizzed.current;
    if (!item || !preferences) return;
    unlockVoice();
    cancel();
    quizzed.current = null;
    settle(item, false);
    keep({
      id: crypto.randomUUID(),
      outcome: "translation",
      heard: "",
      text: item.text,
      reference: reference.current,
      evidence: null,
      focus: [],
      voice: item.proof,
    });
    void play(item.text, epoch.current, true);
  }
  function keep(reply: Result) {
    if (!preferences) return;
    // What the learner wanted to say, in their own words (or what Pío's own
    // answer means): what is shown when the phrase is asked from memory.
    const meaning =
      reply.outcome === "translation"
        ? reply.heard
        : reply.outcome === "conversation"
          ? reply.gloss
          : "";
    if (
      meaning &&
      reply.reference &&
      reply.reference.id !== reference.current?.id
    ) {
      if (prompts.current.size >= 60)
        prompts.current.delete(prompts.current.keys().next().value as string);
      prompts.current.set(reply.text, meaning);
    }
    // Anything that is not one of its phrases means the learner has moved
    // on: the class steps aside.
    const L = lesson.current,
      about = reply.reference?.text;
    if (L && !L.items.some((i) => i.text === about)) {
      lesson.current = null;
      setCourse(null);
    }
    const item = quizzed.current;
    quizzed.current = null;
    setQuiz(null);
    setLater(false);
    setRemembered(!!item && reply.outcome === "accepted");
    const verdict = item ? recallVerdict(item.text, reply) : null;
    if (item && verdict === "aside") {
      // Something new was said instead of the phrase asked: that is what the
      // learner wants now. The review ends unmarked and waits for another day.
      recall.current = null;
      resting.current = true;
      setRound(null);
    } else if (item && verdict)
      settle(item, verdict === "right" && (hinted.current ? "hint" : true));
    else if (reply.outcome === "accepted" && reply.reference) {
      const text = reply.reference.text;
      const next = addRecall(
        recallList.current,
        reply,
        prompts.current.get(text),
        proofs.current.get(text),
        preferences,
      );
      if (next !== recallList.current) {
        if (!recall.current) fresh.current++;
        saveRecall(next);
      }
    }
    setResult(reply);
    setMissed(false);
    if (reply.voice) proofs.current.set(reply.text, reply.voice);
    const proof = reply.voice || proofs.current.get(reply.text);
    if (
      proof &&
      reply.reference &&
      reply.outcome !== "conversation" &&
      !extras.current.some((e) => e.text === reply.text)
    )
      extras.current = [
        ...extras.current,
        {
          text: reply.text,
          proof,
          prompt: prompts.current.get(reply.text) || meaning || "",
        },
      ].slice(-40);
    explain(reply.text);
    // The phrase stays after it is said well, and Pío's own answers become
    // phrases too, so saying either again is graded, never answered.
    reference.current = reply.reference;
    loose.current = ["accepted", "conversation"].includes(reply.outcome);
    setTries((n) => (reply.outcome === "practice" ? n + 1 : 0));
    if (reply.outcome === "accepted") {
      unattended.current = 0;
      let current = entries;
      try {
        current = readMastery(localStorage.getItem(progressKey));
      } catch {}
      const updated = addMastery(current, reply, preferences);
      setEntries(updated);
      // The third phrase ever said well is a moment of its own, once.
      const said = (list: Mastered[]) =>
        new Set(list.map((e) => `${e.pair} ${e.phrase}`)).size;
      try {
        if (
          said(updated) === 3 &&
          said(current) === 2 &&
          !localStorage.getItem(milestoneKey)
        ) {
          localStorage.setItem(milestoneKey, "1");
          reached.current = true;
          setMilestone(true);
        }
      } catch {}
      try {
        localStorage.setItem(progressKey, JSON.stringify(updated));
      } catch {}
    }
    // A phrase that needed help is remembered until it is said well.
    if (reply.outcome === "practice" || reply.outcome === "accepted") {
      let list = review;
      try {
        list = readReview(localStorage.getItem(reviewKey));
      } catch {}
      const next =
        reply.outcome === "practice"
          ? addPending(
              list,
              reply,
              reply.reference
                ? proofs.current.get(reply.reference.text)
                : undefined,
              preferences,
            )
          : winPending(list, reply, preferences);
      setReview(next);
      try {
        localStorage.setItem(reviewKey, JSON.stringify(next));
      } catch {}
    }
    if (reply.outcome === "conversation")
      history.current = [
        ...history.current,
        { role: "user" as const, text: reply.heard.slice(0, 400) },
        { role: "assistant" as const, text: reply.text.slice(0, 400) },
      ].slice(-8);
  }
  // Guided practice. Pío says the word on turn and listens for it.
  function sayWord(token: number) {
    const d = drill.current,
      phrase = reference.current;
    if (!d || !phrase) return Promise.resolve();
    setStep({
      word: d.words[d.at],
      at: d.at + 1,
      total: d.words.length,
      again: d.tries > 0,
      hint: hints.current.get(d.words[d.at]),
    });
    return play(phrase.text, token, true, null, d.words[d.at]);
  }
  // After an attempt at a word: on to the next one when it came through (or
  // after three misses, so nobody gets stuck), otherwise the same word again.
  // When every word is done, back to the whole phrase.
  function nextWord(token: number, passed: boolean) {
    const d = drill.current,
      phrase = reference.current;
    if (!d || !phrase) return Promise.resolve();
    if (passed) {
      buzz(12);
      sound("word");
    }
    if (!passed) sound("miss");
    if (passed || d.tries >= 2) {
      if (known.current.text !== phrase.text)
        known.current = { text: phrase.text, words: new Set() };
      known.current.words.add(d.words[d.at]);
      d.at++;
      d.tries = 0;
    } else d.tries++;
    if (d.at < d.words.length) return sayWord(token);
    drill.current = null;
    setStep(null);
    setWhole(true);
    return play(phrase.text, token, true);
  }
  async function submit(blob: Blob, token: number) {
    if (!preferences || token !== epoch.current) return;
    retained.current = blob;
    setRecovery(null);
    go("thinking");
    setIssue("");
    controller.current?.abort();
    const control = new AbortController();
    controller.current = control;
    const id = crypto.randomUUID();
    // In guided practice the attempt is graded against the word on turn.
    const word = drill.current ? drill.current.words[drill.current.at] : null;
    const form = new FormData();
    form.set("audio", blob, "turn.wav");
    form.set("voice", "1");
    form.set(
      "turn",
      JSON.stringify({
        id,
        preferences,
        reference: word
          ? { id: crypto.randomUUID(), text: word, locale: preferences.target }
          : reference.current,
        // A phrase asked from memory is heard like any phrase on screen: a
        // new sentence in the learner's own language is still translated.
        intent: word ? "target" : "auto",
        loose: !word && loose.current,
        history: history.current,
      }),
    );
    const spoken = (r: Result) =>
      ["translation", "practice", "conversation"].includes(r.outcome);
    try {
      const response = await checked(
        await fetch("/api/turn", {
          method: "POST",
          body: form,
          headers: micStat.current ? { "x-pio-mic": micStat.current } : {},
          signal: anySignal(40000, control.signal),
        }),
      );
      const got: { result: Result | null } = { result: null };
      let ready: Blob | null = null;
      try {
        ready = await readTurn(response, (reply) => {
          if (token !== epoch.current || reply.id !== id) return;
          got.result = reply;
          // A word being practised keeps its phrase on screen, unless the
          // learner said something new instead.
          if (!reply.text || (word && reply.outcome !== "translation")) return;
          if (word) {
            drill.current = null;
            setStep(null);
          }
          // Show the phrase the moment it arrives, while its voice downloads.
          keep(reply);
          if (reply.outcome !== "practice" && spoken(reply)) sound("reply");
          if (spoken(reply)) go("preparing-voice");
        });
      } catch (error) {
        // The connection dropped after the reply arrived: keep the reply and
        // ask for its voice separately instead of losing the turn.
        if (!got.result) throw error;
      }
      const next = got.result;
      if (!next || token !== epoch.current) return;
      let again: string[] = [];
      retained.current = null;
      noteSounds(next);
      // Not yet, said gently, for a whole phrase that did not come through.
      if (!word && next.outcome === "practice") sound("miss");
      if (!word && next.outcome !== "practice") blank.current = 0;
      // Heard very quietly, an attempt says little about the sounds: the
      // advice then is to speak up, for a word and for a whole phrase alike.
      const soft = next.outcome === "practice" && loudest.current < 0.05;
      if (!word) setFaint(soft);
      if (word && soft) hints.current.set(word, say.current.session.louder);
      // A listener's advice about the word just missed wins over a bare score.
      else if (word && next.tip) hints.current.set(word, next.tip);
      else if (word && hints.current.get(word) === say.current.session.louder)
        hints.current.delete(word);
      if (
        word &&
        (next.outcome === "accepted" || next.outcome === "practice")
      ) {
        misses.current = 0;
        setMissed(false);
        await nextWord(token, next.outcome === "accepted");
      } else if (
        next.outcome === "practice" &&
        recall.current &&
        ++stuck.current >= 3
      ) {
        // A review is a pause between phrases, not a lesson: a phrase that
        // has not come through after three goes is left for tomorrow (it is
        // already marked as missed) and the review moves on.
        const r = recall.current,
          left = r.queue[r.at]?.text;
        r.queue = r.queue.filter((q, at) => at <= r.at || q.text !== left);
        misses.current = 0;
        if (!advance()) {
          reference.current = null;
          loose.current = false;
          drill.current = null;
          setStep(null);
          setWhole(false);
          setTries(0);
          setFaint(false);
          setResult(null);
        }
        setLater(true);
        // Asking the next one starts a new turn of its own.
        if (document.hidden) pause();
        else startRef.current(true);
      } else if (
        next.outcome === "practice" &&
        (again = toDrill(
          next.weak ?? [],
          next.text,
          known.current.text === next.text ? known.current.words : null,
          // Most of the phrase did not come through: that can be a cut-off
          // start or a noise, so the first time Pío just says it again.
          () => blank.current++ === 0,
        )).length
      ) {
        // The phrase did not come through: work on exactly the words that
        // failed, one at a time, before trying the whole phrase again.
        misses.current = 0;
        drill.current = { words: again, at: 0, tries: 0 };
        setWhole(false);
        await sayWord(token);
      } else if (spoken(next)) {
        misses.current = 0;
        setWhole(false);
        await play(next.text, token, true, ready);
      } else if (next.outcome === "accepted") {
        // Celebrate, then return to the clean starting state and listen again.
        misses.current = 0;
        buzz([12, 60, 18]);
        sound("win");
        flyStar(orb.current, document.querySelector(".chip.progress"));
        go("idle");
        if (reached.current) {
          // The milestone stays on screen until the learner goes on: nothing
          // listens while they enjoy it or answer the rating question.
          reached.current = false;
          releaseMic();
          celebration.current = setTimeout(() => {
            if (token !== epoch.current) return;
            sound("win");
            try {
              tellApp({ review: true });
            } catch {}
          }, 1500);
        } else
          celebration.current = setTimeout(() => {
            if (token !== epoch.current) return;
            if (teach()) return;
            if (advance()) {
              if (document.hidden) pause();
              else startRef.current(true);
              return;
            }
            setResult(null);
            done(token);
          }, 2600);
      } else {
        // Nothing usable was heard. Whatever is on screen stays; Pío listens
        // once more by itself and then waits.
        setMissed(true);
        if (++misses.current < 2) done(token);
        else {
          misses.current = 0;
          pause();
          freshAudio();
        }
      }
    } catch (error) {
      if (token !== epoch.current || control.signal.aborted) return;
      const code = error instanceof Error ? error.message : "";
      pause();
      setIssue(message(error, say.current));
      if (code === "access-required") void refreshStatus(true);
      setRecovery(
        // Trying again cannot help these: waiting, a code, or another
        // language can.
        ["too-many-requests", "access-required", "provider-quota"].includes(
          code,
        )
          ? null
          : code === "not-configured"
            ? "languages"
            : speakAgain.includes(code)
              ? "record"
              : "submit",
      );
    }
  }
  async function finish(token: number, heardSpeech: boolean) {
    if (!recording.current || token !== epoch.current) return;
    recording.current = false;
    if (watchdog.current) clearInterval(watchdog.current);
    watchdog.current = null;
    const capture = recorder.current;
    // Tapped before the microphone opened, or nothing was said: just wait.
    if (!capture?.started || !heardSpeech) {
      pause();
      return;
    }
    go("thinking");
    showLevel(0);
    try {
      const blob = await capture.finish(lead.current);
      if (token !== epoch.current) return;
      if (blob.size < 6444) {
        pause();
        return;
      }
      // Somebody is clearly there: only turns nobody answers count towards
      // pausing by itself.
      unattended.current = 0;
      await submit(blob, token);
    } catch (error) {
      if (token === epoch.current) {
        pause();
        setIssue(message(error, say.current));
        setRecovery("record");
      }
    }
  }
  const manualStop = useRef<() => void>(() => {});
  // Pío's sounds play on the audio clock the first tap already started;
  // where that is not running they are silently skipped.
  const sound = (name: Cue) => cue(captureContext.current, name);
  // What just happened can be heard too, for a learner who is not looking:
  // the microphone opening, Pío taking the turn, and a stumble.
  const before = useRef<Phase>("idle");
  useEffect(() => {
    if (phase === "listening") sound("listen");
    else if (phase === "thinking" && before.current === "listening")
      sound("heard");
    before.current = phase;
  }, [phase]);
  useEffect(() => {
    if (issue) sound("oops");
  }, [issue]);
  // Tapping Pío makes it chirp and jump. Not while the microphone is open or
  // its voice is playing: the chirp would land on top of them.
  function poke() {
    if (live.current !== "idle" && live.current !== "thinking") return;
    buzz(8);
    hop(orb.current);
    try {
      if (!captureContext.current || captureContext.current.state === "closed")
        captureContext.current = new AudioContext();
      void captureContext.current.resume().then(() => sound("chirp"));
    } catch {}
  }
  // Phones only allow audio that starts inside a tap. Playing a short silent
  // clip on the first tap unlocks the shared element for every later reply.
  function unlockVoice() {
    if (voice.current) return;
    try {
      const silence = URL.createObjectURL(
        new Blob([encodeWav([new Float32Array(1600)], 16000)], {
          type: "audio/wav",
        }),
      );
      const element = new Audio(silence);
      voice.current = element;
      void element.play().catch(() => {});
    } catch {}
  }
  async function start(auto = false) {
    if (
      !preferences ||
      !status?.access ||
      !status.ready.includes(preferences.target)
    )
      return;
    cancel();
    if (!auto) unattended.current = misses.current = 0;
    else if (++unattended.current > 12) {
      unattended.current = 0;
      pause();
      return;
    }
    const token = epoch.current;
    setIssue("");
    setRecovery(null);
    setPaused(false);
    setMilestone(false);
    // A celebrated phrase leaves the screen when the next turn begins.
    setResult((shown) => (shown?.outcome === "accepted" ? null : shown));
    go(granted.current ? "waking" : "permission");
    // Wake the turn endpoint while the user is still speaking the first phrase.
    if (!warmed.current) {
      warmed.current = true;
      void fetch("/api/turn", { method: "HEAD" }).catch(() => {});
    }
    const fail = (error: unknown) => {
      if (token !== epoch.current) return;
      if (
        error instanceof Error &&
        ["NotAllowedError", "NotFoundError"].includes(error.name)
      )
        granted.current = false;
      pause();
      setIssue(message(error, say.current));
      setRecovery("record");
    };
    try {
      if (!window.AudioContext) throw new Error("unsupported-microphone");
      if (!captureContext.current || captureContext.current.state === "closed")
        captureContext.current = new AudioContext();
    } catch {
      fail(new Error("unsupported-microphone"));
      return;
    }
    const capture = new Recorder(captureContext.current);
    recorder.current = capture;
    setHearing("");
    // What the live recognizer makes of the turn: nothing yet, a sentence
    // still going, or a finished one.
    let sentence: "none" | "open" | "over" = "none";
    const listener = new Ear((text, over) => {
      if (token !== epoch.current) return;
      sentence = over ? "over" : "open";
      setHearing(text.slice(0, 200));
    });
    ear.current = listener;
    // A word or a phrase being practised is in the language being learned;
    // anything else may be either language.
    void listener.open(
      permit.current || askPermit(),
      reference.current && !loose.current
        ? preferences.target.split("-")[0]
        : undefined,
    );
    permit.current = null;
    capture.onSamples = (samples, rate) => listener.send(samples, rate);
    const waited = granted.current;
    let heard = false,
      // Something brief and clear was said, too short to count as speech by
      // its length: a "sí", a "ja". It is sent all the same.
      blip = false,
      lastVoice = 0,
      stopping = false,
      smooth = 0,
      run = 0,
      previous = 0,
      floor = noiseFloor.current,
      lastChunk = performance.now(),
      chunks = 0,
      onset = -1,
      peak = 0,
      // Where the stretch of sound now being heard began, and where the
      // learner's voice did.
      runStart = 0,
      spoke = -1;
    const asked = performance.now();
    micStat.current = "";
    manualStop.current = () => {
      if (!stopping) {
        stopping = true;
        loudest.current = peak;
        // A second of room is kept before the voice.
        lead.current = Math.max(0, spoke - 1);
        if (lead.current) micStat.current += `;cut=${lead.current.toFixed(1)}`;
        // The loudest moment, to tell a dead microphone from a quiet room.
        micStat.current += `;peak=${peak.toFixed(3)}`;
        void finish(token, heard || blip);
      }
    };
    capture.onLost = () => manualStop.current();
    recording.current = true;
    // Every limit below is measured on incoming audio. If audio stops coming
    // (a call, Siri, the system taking the microphone), this clock ends the
    // turn instead of leaving "Te escucho" on screen forever.
    watchdog.current = setInterval(() => {
      if (token !== epoch.current || stopping) return;
      const silent = performance.now() - lastChunk;
      if (chunks ? silent > 2500 : waited && silent > 7000) {
        if (!chunks) {
          manualStop.current();
          return;
        }
        // Audio was arriving and stopped: the microphone was cut off. What
        // there is of the turn is not sent as if it were whole.
        stopping = true;
        pause();
        freshAudio();
        setIssue(message(new Error("capture-failed"), say.current));
        setRecovery("record");
      }
    }, 500);
    try {
      await capture.start((rms, time) => {
        if (token !== epoch.current || stopping) return;
        lastChunk = performance.now();
        if (!chunks) micStat.current = `open=${Math.round(lastChunk - asked)}`;
        chunks++;
        if (time > 0.25 && rms > peak) peak = rms;
        if (onset < 0 && rms > Math.max(0.01, floor * 3)) {
          onset = time;
          micStat.current += `;onset=${time.toFixed(2)}`;
        }
        granted.current = true;
        // Only now is Pío really listening.
        if (live.current !== "listening") go("listening");
        showLevel(Math.min(1, rms * 12));
        // Speech is whatever rises clearly above the room's own noise, so a
        // fan or street noise cannot hold the microphone open.
        const step = time - previous;
        previous = time;
        smooth = smooth ? smooth * 0.6 + rms * 0.4 : rms;
        floor = Math.min(
          0.02,
          Math.max(0.002, Math.min(smooth, floor * 1.015)),
        );
        noiseFloor.current = floor;
        // The first instant is skipped: opening the microphone can pop.
        // Sound arrives in pieces of about a tenth of a second, so a very
        // short word fills one piece and part of the next. One piece that is
        // clearly louder than the room is enough to know something was said.
        const loud = rms > Math.max(0.02, floor * 5);
        if (time > 0.25 && (smooth > Math.max(0.01, floor * 3) || loud)) {
          if (!run) runStart = time - step;
          run += step;
          lastVoice = time;
          if (loud) {
            if (!blip && !heard) spoke = runStart;
            blip = true;
          }
          // A click or a cough is not speech: it must last.
          if (run >= 0.15 && !heard) {
            heard = true;
            spoke = runStart;
          }
        } else if (time - lastVoice > 0.35) run = 0;
        const quiet = time - lastVoice;
        // A learner repeating a new phrase hesitates more than someone
        // speaking their own language, so they get a longer pause.
        // Someone thinking about what to say, or reading the phrase first,
        // takes a while to start: Pío waits a good twenty seconds before it
        // stops listening by itself. The length limit counts from the voice.
        if (
          time - Math.max(0, spoke - 1) >= 24.5 ||
          (!heard && time >= patience && quiet > 0.6) ||
          // One short word and then silence: that was the whole turn.
          (!heard && blip && quiet > 1.3) ||
          // The live recognizer follows the sentence: once it takes it as
          // finished there is no need to wait out the whole pause, and while
          // it takes it as unfinished a hesitation gets more time.
          (heard &&
            quiet >
              (sentence === "over"
                ? 0.45
                : sentence === "open" && listener.alive
                  ? drill.current
                    ? 1.2
                    : 2.2
                  : // One word on its own is over quickly.
                    drill.current
                    ? 0.9
                    : reference.current
                      ? 1.4
                      : 1.1))
        )
          manualStop.current();
      });
      if (token !== epoch.current) capture.cancel();
    } catch (error) {
      recording.current = false;
      fail(error);
    }
  }
  startRef.current = (auto) => {
    void start(auto);
  };
  // "Escuchar", a marked word or the slow switch: always available, even while
  // Pío is listening, and the session carries on afterwards.
  function listen(word?: string) {
    if (!result?.text) return;
    unlockVoice();
    cancel();
    unattended.current = 0;
    void play(
      result.text,
      epoch.current,
      result.outcome !== "accepted",
      null,
      word,
    );
  }
  // The learner's phrases in this pair of languages, oldest first: the ones
  // kept for review and then this visit's new ones.
  function deck(): Card[] {
    if (!preferences) return [];
    // In a class the cards are the class's own, in its order.
    if (lesson.current && !lesson.current.asked) return lesson.current.items;
    const pair = `${preferences.native}:${preferences.target}`;
    const kept = recallList.current
      .filter((r) => r.pair === pair)
      .map((r) => ({ text: r.text, proof: r.proof, prompt: r.prompt || "" }));
    return [
      ...kept,
      ...extras.current.filter((e) => !kept.some((k) => k.text === e.text)),
    ];
  }
  // To the phrase before or after the one on screen: Pío says it and
  // listens, as if it had just been translated.
  function turn(by: number) {
    const list = deck(),
      at = list.findIndex((c) => c.text === result?.text),
      item = list[at + by];
    if (at < 0 || !item || !preferences || live.current === "thinking") return;
    unlockVoice();
    buzz(8);
    const L = lesson.current;
    reset();
    if (L && !L.asked) {
      lesson.current = L;
      L.at = at + by;
    }
    setSlide((s) => ({ by, n: s.n + 1 }));
    show(item);
  }
  // Puts a phrase on screen as if it had just been translated: Pío says it
  // and listens.
  function show(item: Card) {
    if (!preferences) return;
    const L = lesson.current;
    if (L && !L.asked)
      setCourse({
        at: L.at + 1,
        total: L.items.length,
        prompt: item.prompt,
        icon: item.icon,
      });
    keep({
      id: crypto.randomUUID(),
      outcome: "translation",
      heard: item.prompt,
      text: item.text,
      reference: {
        id: crypto.randomUUID(),
        text: item.text,
        locale: preferences.target,
      },
      evidence: null,
      focus: [],
      voice: item.proof,
    });
    void play(item.text, epoch.current, true);
  }
  // A class: its words and phrases one by one, each said by Pío and repeated
  // by the learner, and then its scene from memory.
  async function beginLesson(id: string) {
    if (!preferences) return;
    unlockVoice();
    classes.current?.close();
    reset();
    const token = epoch.current;
    go("preparing-voice");
    try {
      const response = await checked(
        await fetch("/api/lesson", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id,
            native: preferences.native,
            target: preferences.target,
          }),
          signal: anySignal(15000),
        }),
      );
      const found = (await response.json()) as { title: string; items: Card[] };
      if (token !== epoch.current) return;
      lesson.current = { id, ...found, at: 0, asked: false };
      icons.current = new Map(
        found.items.flatMap((i) =>
          i.icon ? [[i.text, i.icon] as [string, string]] : [],
        ),
      );
      show(found.items[0]);
    } catch (error) {
      if (token !== epoch.current) return;
      pause();
      setIssue(message(error, say.current));
    }
  }
  // After a card of the class is said well: the next card, or, once all are
  // said, the scene. False when no class is going on.
  function teach() {
    const L = lesson.current;
    if (!L || L.asked || recall.current || !preferences) return false;
    if (L.at + 1 < L.items.length) {
      L.at++;
      setSlide((s) => ({ by: 1, n: s.n + 1 }));
      show(L.items[L.at]);
      return true;
    }
    L.asked = true;
    setCourse(null);
    const pair = `${preferences.native}:${preferences.target}`;
    const queue = L.items
      .filter((i) => i.ask)
      .map((i) => ({
        pair,
        text: i.text,
        proof: i.proof,
        prompt: i.ask as string,
        step: 0,
        due: localDay(),
      }));
    fresh.current = 0;
    recall.current = {
      queue,
      at: 0,
      again: new Set(),
      total: queue.length,
      won: 0,
    };
    if (!ask()) return false;
    if (document.hidden) pause();
    else startRef.current(true);
    return true;
  }
  // Back to a phrase left pending: Pío says it and listens, as if it had
  // just been translated.
  function revisit(item: Pending) {
    if (!preferences) return;
    unlockVoice();
    reset();
    keep({
      id: crypto.randomUUID(),
      outcome: "translation",
      heard: "",
      text: item.text,
      reference: {
        id: crypto.randomUUID(),
        text: item.text,
        locale: preferences.target,
      },
      evidence: null,
      focus: [],
      voice: item.proof,
    });
    void play(item.text, epoch.current, true);
  }
  const connection = preferences
    ? connectionState(
        status,
        preferences.target,
        checkingStatus && !offline,
        statusFailed || offline,
      )
    : "checking";
  const ready = !!preferences && connection === "ready";
  const active = phase !== "idle";
  const today = preferences ? countMastery(entries, preferences) : 0;
  const days = preferences ? streak(entries, preferences) : 0;
  const hard = preferences ? hardToday(review, preferences) : [];
  const due = preferences ? dueRecall(recalls, preferences) : [];
  const asking = !!quiz && !result;
  // Classes already taken in this pair of languages, and the first one that
  // is not (the first of all, once every one is).
  const took = (id: string) =>
    !!preferences &&
    taken.includes(`${preferences.native}:${preferences.target}:${id}`);
  const upNext = Math.max(
    0,
    lessons.findIndex((l) => !took(l.id)),
  );
  // Where the phrase on screen sits among the learner's phrases. Not during
  // a review, which has its own order.
  const cards = result?.text && !round && recalls ? deck() : [];
  const where = cards.findIndex((c) => c.text === result?.text);
  // The review is offered on a clear screen, never under a phrase.
  const offer = due.length > 0 && !result;
  const next = preferences
    ? pendingFor(review, preferences).find(
        (e) => e.text !== result?.reference?.text,
      )
    : undefined;
  // The last turn or voice did not get through the network.
  const lost =
    !!issue && [t.errors.TypeError, t.errors.TimeoutError].includes(issue);
  const mood = mascotMood(
    phase,
    connection,
    result?.outcome,
    paused && !issue,
    lost,
  );
  const { title, description } =
    connection !== "ready" && !active
      ? t.connection[connection]
      : issue && !active
        ? { title: lost ? t.dropped : t.stumble, description: issue }
        : milestone && result?.outcome === "accepted" && !active && !paused
          ? t.milestone
          : sessionCopy(
              {
                phase,
                outcome: result?.outcome,
                paused,
                stopped,
                missed,
                target: preferences
                  ? languageIn(preferences.target, ui)
                  : undefined,
                focus: result?.focus.length,
                missing: result?.evidence?.words.some(
                  (w) => w.error === "Omission",
                ),
                tries,
                streak: days,
                drill: step && {
                  ...step,
                  means: meaningOf(
                    result?.text,
                    result ? glosses[result.text] : undefined,
                    step.word,
                  ),
                },
                whole,
                recall: asking,
                remembered,
                faint,
                later,
              },
              t,
            );
  // Short spoken updates for screen readers, only when something changed for
  // the learner. The visible instructions are not read over the microphone.
  const announce = issue
    ? issue
    : phase === "permission"
      ? t.announce.permission
      : asking && phase !== "thinking"
        ? `${t.recall.title} ${quiz.prompt}`
        : result?.outcome === "accepted"
          ? t.announce.accepted(today)
          : result?.outcome === "practice" && phase !== "listening"
            ? `${t.announce.almost} ${result.focus.length ? t.announce.practise(result.focus.join(", ")) : ""}`
            : closed && !result
              ? `${t.recall.closed.title} ${t.recall.closed.summary(closed.won, closed.total)}`
              : paused
                ? t.announce.paused
                : "";
  function retry() {
    unlockVoice();
    if (recovery === "submit" && retained.current) {
      setPaused(false);
      void submit(retained.current, epoch.current);
    } else if (recovery === "play" && lastPlayback.current)
      void play(
        lastPlayback.current.text,
        epoch.current,
        true,
        null,
        lastPlayback.current.word,
      );
    else void start();
  }
  useEffect(() => {
    if (!wake.current || !preferences || connection === "checking") return;
    wake.current = false;
    if (connection === "ready" && live.current === "idle" && !document.hidden)
      startRef.current(false);
  }, [preferences, connection]);
  if (!loaded)
    return (
      <main className="loading">
        <div className="pio-orb thinking">
          <div className="pio-nest">
            <Mascot mood="thinking" />
          </div>
        </div>
        <p>{t.loading}</p>
      </main>
    );
  return (
    <div className="app-shell framed">
      <header className="topbar">
        <p className="brand">
          <span className="brand-mark">
            <Mascot mood="still" />
          </span>
          pío
        </p>
        {preferences && (
          <div className="topbar-tools">
            <span
              key={today}
              role="img"
              className={`chip progress ${today > 0 ? "earned" : ""}`}
              title={
                days > 1
                  ? `${t.stars.title}. ${t.stars.streak(days)}`
                  : t.stars.title
              }
              aria-label={`${today} ${t.stars.done(today)} ${t.stars.today}${days > 1 ? `, ${t.stars.days(days)}` : ""}`}
            >
              <Icon name="star" size={16} />
              {today}
            </span>
            <button
              className="language-pill"
              onClick={openSettings}
              aria-label={t.changeLanguages(
                languageName(preferences.native, ui, true),
                languageName(preferences.target, ui, true),
              )}
            >
              <span>{languageName(preferences.native, ui)}</span>
              <Icon name="arrow" size={15} />
              <strong>{languageName(preferences.target, ui)}</strong>
            </button>
          </div>
        )}
      </header>
      <main>
        {!preferences ? (
          <section className="welcome">
            <div className="pio-orb idle" aria-hidden="true">
              <span className="pio-halo" />
              <div className="pio-nest">
                <Mascot mood="idle" />
              </div>
            </div>
            <h1>
              {t.welcome.hello} <em>pío</em>
            </h1>
            <p className="intro">{t.welcome.intro}</p>
            <ol className="steps">
              {t.welcome.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="setup-card">
              <h2>{t.welcome.choose}</h2>
              <LanguageForm
                saved={null}
                onSave={save}
                ui={ui}
                onNative={setDraft}
              />
            </div>
          </section>
        ) : (
          <section
            className={`conversation ${result?.text ? "has-phrase" : ""} ${issue && !active && !lost && connection === "ready" ? "has-issue" : ""}`}
            aria-labelledby="session-title"
          >
            {/* Pío and what it says: stacked while waiting, side by side
                once a phrase needs the room. */}
            <div className="lead">
              <div
                ref={orb}
                className={`pio-orb ${mood}`}
                aria-hidden="true"
                onClick={poke}
              >
                <span className="pio-halo" />
                <div className="pio-nest">
                  <Mascot mood={mood} />
                </div>
              </div>
              <div className="session-copy">
                {/* Keyed so each new line arrives with its own soft entrance. */}
                <h1
                  id="session-title"
                  key={title}
                  // A word being practised is read in its own language.
                  lang={
                    step && title === t.quote(step.word)
                      ? preferences.target
                      : undefined
                  }
                >
                  {title}
                </h1>
                <p key={description}>{description}</p>
                {phase === "listening" && hearing && (
                  <p className="hearing" aria-hidden="true">
                    {hearing}
                  </p>
                )}
              </div>
            </div>
            <p className="sr-only" role="status">
              {announce}
            </p>
            {result?.outcome === "accepted" && !active && !paused && (
              <div
                key={result.id}
                className={`celebrate ${milestone || remembered ? "big" : ""}`}
                aria-hidden="true"
              >
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            )}
            {/* An idea for a first phrase, unless there is a review waiting:
                one invitation at a time. */}
            {ready &&
              !active &&
              !result &&
              !issue &&
              !paused &&
              !quiz &&
              !offer && (
                <p className="example">
                  {t.tryWith} <q>{t.examples[new Date().getDay()]}</q>
                </p>
              )}
            {closed && !result && closed.won === closed.total && (
              <div className="celebrate big" aria-hidden="true">
                {Array.from({ length: 14 }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
            )}
            {result?.heard && !round && !course && (
              <div className="bubble mine">
                <span className="bubble-label">{t.youSaid}</span>
                <p
                  lang={
                    result.outcome === "translation"
                      ? preferences.native
                      : preferences.target
                  }
                >
                  {result.heard}
                </p>
              </div>
            )}
            {asking && (
              <div
                key={`${quiz.at}${quiz.again}`}
                className={`quiz ${lesson.current ? "scene" : ""}`}
                data-left={quiz.left}
              >
                {quiz.total > 1 && (
                  <span className="quiz-dots" aria-hidden="true">
                    {Array.from({ length: quiz.total }, (_, i) => (
                      <i
                        key={i}
                        className={
                          quiz.again || i + 1 < quiz.at
                            ? "done"
                            : i + 1 === quiz.at
                              ? "now"
                              : ""
                        }
                      />
                    ))}
                  </span>
                )}
                <span className="bubble-label">
                  {lesson.current &&
                    icons.current.get(reference.current?.text || "") && (
                      <i className="picture" aria-hidden="true">
                        {icons.current.get(reference.current?.text || "")}{" "}
                      </i>
                    )}
                  {quiz.again
                    ? t.recall.again
                    : t.recall.label(quiz.at, quiz.total) +
                      (quiz.old ? ` · ${t.recall.old}` : "")}
                </span>
                <p lang={preferences.native}>{quiz.prompt}</p>
                {hint && (
                  <p className="hint" lang={preferences.target}>
                    {hint}
                  </p>
                )}
                {/* The way out sits with the question, where the eye is: not
                    knowing it is part of a review, never a dead end. */}
                {phase !== "thinking" &&
                  phase !== "permission" &&
                  (hint ? (
                    <button className="secondary full" onClick={reveal}>
                      <Icon name="play" size={18} />
                      {t.recall.forgot}
                    </button>
                  ) : (
                    <button
                      className="secondary full"
                      onClick={() => {
                        // Nothing to hint with is no reason to be stuck:
                        // the phrase is shown instead.
                        const next = hintOf(
                          reference.current?.text || "",
                        ).trim();
                        if (!next) return reveal();
                        hinted.current = true;
                        setHint(next);
                      }}
                    >
                      {t.recall.hint}
                    </button>
                  ))}
              </div>
            )}
            {round && result?.text && (
              <p className="quiz-strip">
                <span>{round.label}</span>
                <q lang={preferences.native}>{round.prompt}</q>
              </p>
            )}
            {course && !round && result?.text && (
              <p className="quiz-strip pictured">
                {course.icon && (
                  <i className="picture" aria-hidden="true">
                    {course.icon}
                  </i>
                )}
                <span>{t.lessons.label(course.at, course.total)}</span>
                <q lang={preferences.native}>{course.prompt}</q>
              </p>
            )}
            {closed && !result && !asking && !paused && !issue && (
              <div className="recap closed">
                <span className="quiz-dots" aria-hidden="true">
                  {Array.from({ length: closed.total }, (_, i) => (
                    <i key={i} className={i < closed.won ? "done" : ""} />
                  ))}
                </span>
                <h2>
                  {closed.lesson ? t.lessons.done : t.recall.closed.title}
                </h2>
                <p>
                  {t.recall.closed.summary(closed.won, closed.total)}
                  {closed.lesson ? ` ${t.lessons.tomorrow}` : ""}
                </p>
              </div>
            )}
            {result?.text && (
              <PhraseCard
                result={result}
                locale={preferences.target}
                disabled={!ready || phase === "thinking"}
                slow={slow}
                onSlow={(value) => {
                  setSlow(value);
                  slowNow.current = value;
                  // Felt at once: on the voice in the air, or by saying the
                  // phrase again slowly.
                  if (audio.current)
                    audio.current.playbackRate = value ? 0.8 : 1;
                  else if (value && phase !== "thinking") listen();
                }}
                onPlay={listen}
                current={step?.word}
                playing={phase === "speaking"}
                saying={phase === "speaking" && !step ? saying : null}
                pager={
                  where >= 0 && cards.length > 1
                    ? { at: where + 1, total: cards.length }
                    : null
                }
                onTurn={turn}
                enter={
                  slide.by
                    ? `from-${slide.by > 0 ? "right" : "left"}-${slide.n % 2}`
                    : ""
                }
                meanings={glosses[result.text]}
                copy={t}
                language={languageIn(preferences.target, ui)}
              />
            )}
            {ready &&
              paused &&
              !active &&
              !issue &&
              !asking &&
              // A review waiting takes its place: one thing at a time. So
              // does a phrase on screen, which needs the room.
              !offer &&
              !result?.text &&
              (today > 0 || hard.length > 0) && (
                <div className="recap">
                  <h2>{t.recap.title}</h2>
                  {today > 0 && (
                    <p>
                      <strong>{today}</strong> {t.stars.done(today)}
                      {days > 1 && <> · {t.stars.days(days)}</>}
                    </p>
                  )}
                  {hard.length > 0 && (
                    <p lang={preferences.target}>
                      <span lang={ui}>
                        {hard.length === 1 ? t.recap.hardOne : t.recap.hardMany}
                      </span>
                      {hard.slice(0, 6).join(", ")}
                    </p>
                  )}
                </div>
              )}
            {/* One thing to come back to at a time: what is due from memory
                first, then a phrase left pending. */}
            {ready &&
              !active &&
              !issue &&
              !asking &&
              !result?.text &&
              (offer && !closed?.lesson ? (
                <div className="revisit due">
                  <p>{t.recall.due(Math.min(due.length, 5))}</p>
                  <button
                    className="secondary"
                    onClick={() => {
                      unlockVoice();
                      resting.current = false;
                      if (beginReview(due)) void start();
                    }}
                  >
                    <Icon name="refresh" size={18} />
                    {t.recall.start}
                  </button>
                </div>
              ) : !next || closed?.lesson ? (
                <div className="revisit lesson">
                  <button
                    className="all-classes"
                    aria-label={`${t.lessons.all}. ${t.lessons.offer(upNext + 1)} ${lessonTitle(lessons[upNext].id, ui)}`}
                    onClick={() => classes.current?.showModal()}
                  >
                    <i aria-hidden="true">{lessons[upNext].icon}</i>
                    <span>
                      <small>{t.lessons.number(upNext + 1)}</small>
                      {lessonTitle(lessons[upNext].id, ui)}
                    </span>
                    <Icon name="arrow" size={16} />
                  </button>
                  <button
                    className="secondary"
                    onClick={() => void beginLesson(lessons[upNext].id)}
                  >
                    <Icon name="play" size={18} />
                    {took(lessons[upNext].id)
                      ? t.lessons.again
                      : t.lessons.start}
                  </button>
                </div>
              ) : next ? (
                <div className="revisit">
                  <p>
                    {t.pending} <q lang={preferences.target}>{next.text}</q>
                  </p>
                  <button className="secondary" onClick={() => revisit(next)}>
                    <Icon name="refresh" size={18} />
                    {t.review}
                  </button>
                </div>
              ) : null)}
            {/* Only when it does something the microphone does not: saying it
                again is the microphone's own job. */}
            {issue && recovery && recovery !== "record" && ready && !active && (
              <div className="connection-action">
                {recovery === "languages" ? (
                  <button className="secondary" onClick={openSettings}>
                    {t.changeLanguage}
                  </button>
                ) : (
                  <button className="secondary" onClick={retry}>
                    <Icon name="refresh" size={18} />
                    {recovery === "play" ? t.listenAgain : t.retry}
                  </button>
                )}
              </div>
            )}
            {connection !== "ready" &&
              (connection === "access" ? (
                <div className="connection-action">
                  <AccessForm onSuccess={refreshStatus} copy={t} />
                </div>
              ) : connection === "unconfigured" ? (
                <div className="connection-action">
                  <button className="secondary" onClick={openSettings}>
                    {t.changeLanguage}
                  </button>
                </div>
              ) : (
                <div className="connection-action">
                  <button
                    className="secondary"
                    aria-disabled={checkingStatus}
                    aria-busy={checkingStatus}
                    onClick={() => {
                      if (!checkingStatus) void refreshStatus();
                    }}
                  >
                    <Icon name="refresh" size={18} />
                    {checkingStatus ? t.checking : t.retry}
                  </button>
                </div>
              ))}
            {(ready || active) && (
              <div className="dock">
                <button
                  ref={mic}
                  className={`mic-button ${phase}`}
                  aria-label={microphoneLabel(phase, t)}
                  onClick={() => {
                    buzz(10);
                    ripple(mic.current);
                    unlockVoice();
                    if (phase === "listening") manualStop.current();
                    else if (phase === "permission") return;
                    else if (phase === "thinking" || phase === "waking")
                      pause(true);
                    // Idle starts a session; while Pío talks, one tap
                    // interrupts and listens straight away.
                    else void start();
                  }}
                >
                  <span className="mic-ring" />
                  <Icon
                    key={phase === "thinking" ? "close" : "mic"}
                    name={phase === "thinking" ? "close" : "mic"}
                    size={34}
                  />
                </button>
                <p className="dock-label" aria-hidden="true">
                  {microphoneLabel(phase, t)}
                </p>
                {!result && !active && !paused && !quiz && !offer && (
                  <p className="dock-hint">{t.hint}</p>
                )}
                <div className="dock-actions">
                  {active && phase !== "permission" && (
                    <button
                      className="text-button before"
                      onClick={() => pause(true)}
                    >
                      <Icon name="pause" size={18} />
                      {t.pause}
                    </button>
                  )}
                  {asking && !active && (
                    <button
                      className="text-button before"
                      onClick={() => {
                        resting.current = true;
                        reset();
                      }}
                    >
                      <Icon name="close" size={18} />
                      {t.recall.leave}
                    </button>
                  )}
                  {result && phase !== "thinking" && (
                    <button
                      className="text-button after"
                      onClick={() => {
                        unlockVoice();
                        reset();
                        void start();
                      }}
                    >
                      <Icon name="refresh" size={18} />
                      {result.outcome === "conversation"
                        ? t.restart
                        : t.another}
                    </button>
                  )}
                </div>
              </div>
            )}
            <details className="help-details">
              <summary>{t.help.summary}</summary>
              <ol>
                {t.help.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p>{t.help.microphone}</p>
              <p>{t.help.privacy}</p>
              <p>
                <a href="/privacidad">{t.help.policy}</a>
              </p>
            </details>
          </section>
        )}
        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}
      </main>
      <dialog
        ref={settings}
        className="settings-dialog"
        aria-labelledby="settings-title"
        onClose={() => setDraft("")}
      >
        <div className="dialog-heading">
          <h2 id="settings-title">{t.settings.title}</h2>
          <button
            aria-label={t.settings.close}
            onClick={() => settings.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        {preferences && (
          <LanguageForm
            key={`${preferences.native}:${preferences.target}:${settingsRevision}`}
            saved={preferences}
            onSave={save}
            ui={ui}
            onNative={setDraft}
          />
        )}
      </dialog>
      <dialog
        ref={classes}
        className="settings-dialog classes-dialog"
        aria-labelledby="classes-title"
      >
        <div className="dialog-heading">
          <h2 id="classes-title">{t.lessons.title}</h2>
          <button
            aria-label={t.lessons.close}
            onClick={() => classes.current?.close()}
          >
            <Icon name="close" />
          </button>
        </div>
        <ol className="classes">
          {lessons.map((l, at) => (
            <li key={l.id}>
              <button
                className={took(l.id) ? "taken" : at === upNext ? "next" : ""}
                disabled={!ready}
                onClick={() => void beginLesson(l.id)}
              >
                <i aria-hidden="true">{l.icon}</i>
                <span>
                  <small>{t.lessons.number(at + 1)}</small>
                  {lessonTitle(l.id, ui)}
                </span>
                {took(l.id) && <em>{t.lessons.taken}</em>}
              </button>
            </li>
          ))}
        </ol>
      </dialog>
    </div>
  );
}
function AccessForm({
  onSuccess,
  copy,
}: {
  onSuccess: () => Promise<void>;
  copy: Copy;
}) {
  const [issue, setIssue] = useState(""),
    [busy, setBusy] = useState(false);
  const errorId = useId();
  return (
    <form
      className="access-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        const form = e.currentTarget;
        const code = new FormData(form).get("code");
        try {
          const response = await fetch("/api/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code }),
            signal: anySignal(10000),
          });
          if (!response.ok) throw new Error();
          form.reset();
          setIssue("");
          await onSuccess();
        } catch {
          setIssue(copy.access.failed);
        } finally {
          setBusy(false);
        }
      }}
    >
      <label>
        {copy.access.label}
        <input
          type="password"
          name="code"
          autoComplete="current-password"
          aria-invalid={!!issue || undefined}
          aria-describedby={issue ? errorId : undefined}
          maxLength={200}
          required
        />
      </label>
      <button className="secondary" aria-disabled={busy} aria-busy={busy}>
        {busy ? copy.access.entering : copy.access.enter}
      </button>
      {issue && (
        <p id={errorId} role="alert">
          {issue}
        </p>
      )}
    </form>
  );
}
