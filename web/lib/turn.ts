import { canon, isFiller, keysOf, likeness, overlap } from "./words.ts";
import {
  judge,
  route,
  type Evidence,
  type Result,
  type Transcript,
  type Turn,
} from "./domain.ts";
export interface Services {
  // The turn tells the recognizer which two languages to expect.
  transcribe(
    audio: Buffer,
    signal: AbortSignal,
    turn?: Turn,
  ): Promise<Transcript>;
  assess(audio: Buffer, turn: Turn, signal: AbortSignal): Promise<Evidence>;
  generate(
    task: "translate" | "converse",
    text: string,
    turn: Turn,
    signal: AbortSignal,
  ): Promise<string>;
  // Optional second opinion on how one word sounded. Returns "" when it has
  // nothing useful to say.
  coach?(audio: Buffer, turn: Turn, signal: AbortSignal): Promise<string>;
}
// "Say it again" in the learner's own language: replay the phrase on screen
// instead of translating the request.
const again =
  /^(repitelo|repitela|repite|repitemelo|otravez|denuevo|unavezmas|again|repeat|repeatit|repeatthat|onemoretime|sayitagain|saythatagain|nochmal|nocheinmal|encore|repete|ancora|ripeti|denovo|outravez|repita)(porfavor|porfa|please|bitte|sivousplait|perfavore)?$/;
export async function runTurn(
  audio: Buffer,
  turn: Turn,
  services: Services,
  signal: AbortSignal,
): Promise<Result> {
  signal.throwIfAborted();
  // A word practised on its own also gets a listener's advice. In guided
  // practice it is asked for before anything else, so a missed word is not
  // kept waiting for it after the recognition and the grading.
  const listening = new AbortController();
  signal.addEventListener("abort", () => listening.abort(), { once: true });
  const hear = () =>
    services.coach!(audio, turn, listening.signal).catch(() => "");
  const single =
    !!turn.reference &&
    keysOf(turn.reference.text, turn.preferences.target).length === 1;
  let advice =
    single && services.coach && turn.intent === "target" ? hear() : null;
  try {
    return await decide();
  } finally {
    // Advice nobody is waiting for any more is not listened to the end.
    listening.abort();
  }
  async function decide(): Promise<Result> {
    const transcript = await services.transcribe(audio, signal, turn);
    if (transcript.text.length > 500) throw new Error("phrase-too-long");
    signal.throwIfAborted();
    const initial: Result = {
      id: turn.id,
      outcome: "no-speech",
      heard: transcript.text,
      text: "",
      reference: turn.reference,
      evidence: null,
      focus: [],
    };
    const said = route(transcript, turn.preferences, turn.intent);
    // A hum or a hesitation alone ("mmh", "eh") is nobody's sentence: Pío
    // neither answers it nor grades it, unless the phrase itself is one.
    const hum =
      keysOf(transcript.text).every(isFiller) &&
      !keysOf(turn.reference?.text ?? "").some(isFiller);
    if (said === "no-speech" || hum) return initial;
    const ref = turn.reference,
      target = turn.preferences.target;
    // With a phrase on screen, whatever the learner says is an attempt at it:
    // a beginner's accent makes the detector guess other languages and the
    // recognizer write other words, and that must lead to help with the phrase,
    // never to a reply in a language they do not speak yet. Only speech the
    // detector is sure is the learner's own language, and that does not match
    // the phrase, is a new thing to translate.
    let intent: "native" | "target" | "repeat" = said;
    if (ref && turn.intent === "auto") {
      const size = keysOf(ref.text, target).length,
        share = overlap(transcript.text, ref.text, target),
        sure = said === "native" && transcript.confidence >= 0.8;
      const bar = size < 3 ? 1 : transcript.confidence >= 0.9 ? 0.75 : 0.5;
      // Many more words than the phrase has is a new sentence, not an attempt.
      const long = keysOf(transcript.text, target).length > size * 1.5 + 2;
      // Written with other words but sounding like the phrase: still an attempt.
      const alike = likeness(transcript.text, ref.text, target) >= 0.55;
      if (turn.loose)
        // A phrase already done stays on offer. Speech in the learner's own
        // language is a new thing to translate; anything else is an attempt at
        // the phrase, however little of it came through.
        intent =
          share >= 0.5 || alike || said !== "native" ? "repeat" : "native";
      else
        intent = sure && !alike && (share < bar || long) ? "native" : "repeat";
    } else if (ref && said === "target") {
      intent = "repeat";
      // Practising one word, the learner can still say something new in their
      // own language: a whole sentence of it, with nothing of the word in it,
      // is translated instead of graded, so nobody is held in the practice.
      if (
        keysOf(ref.text, target).length === 1 &&
        keysOf(transcript.text, target).length >= 3 &&
        route(transcript, turn.preferences, "auto") === "native" &&
        overlap(transcript.text, ref.text, target) === 0 &&
        likeness(transcript.text, ref.text, target) < 0.55
      )
        intent = "native";
    }
    if (intent === "native" && ref && again.test(canon(transcript.text)))
      return { ...initial, outcome: "translation", text: ref.text };
    const translate = async (): Promise<Result> => {
      const text = (
        await services.generate("translate", transcript.text, turn, signal)
      ).trim();
      if (!text || text.length > 500) throw new Error("invalid-translation");
      signal.throwIfAborted();
      return {
        ...initial,
        outcome: "translation",
        text,
        reference: {
          id: crypto.randomUUID(),
          text,
          locale: turn.preferences.target,
        },
      };
    };
    if (intent === "native") return translate();
    if (intent === "target") {
      // Free speech in the language being learned: Pío simply answers. The
      // learner's own sentence never becomes a model phrase to repeat.
      const free = { ...turn, reference: null };
      const evidence = await services.assess(audio, free, signal);
      signal.throwIfAborted();
      if (judge(evidence, turn.id, target, null) === "unavailable")
        return { ...initial, outcome: "unavailable" };
      // First line: what Pío says. Second line, if any: what it means.
      const [text, gloss] = (
        await services.generate("converse", evidence.text, free, signal)
      ).split("\n");
      if (!text?.trim() || text.length > 500)
        throw new Error("invalid-translation");
      signal.throwIfAborted();
      return {
        ...initial,
        outcome: "conversation",
        heard: evidence.text,
        text,
        ...(gloss ? { gloss } : {}),
        evidence,
        // What Pío said can be practised too: repeating it gets graded instead
        // of answered with yet another sentence.
        reference: { id: crypto.randomUUID(), text, locale: target },
      };
    }
    // A one-word phrase gets the listener's advice too, asked for alongside
    // the grading so a correct word is never kept waiting for it.
    if (!advice && single && services.coach) advice = hear();
    const evidence = await services.assess(audio, turn, signal);
    signal.throwIfAborted();
    // Short sentences in the learner's own language leave the detector unsure
    // ("te amo" comes back as Italian at half confidence), so they reach this
    // point as an attempt. When not one word of the phrase was there, and what
    // was heard reads as the learner's language with nothing of the phrase in
    // it, it was a new sentence: translate it instead of holding the learner.
    if (
      ref &&
      turn.intent === "auto" &&
      evidence.words.length > 1 &&
      evidence.words.every((w) => w.error !== "None") &&
      keysOf(transcript.text, target).length > 1 &&
      route(transcript, turn.preferences, "auto") === "native" &&
      overlap(transcript.text, ref.text, target) === 0 &&
      // Well below what an accented attempt written in other words reaches,
      // however the recording was written down.
      Math.max(
        likeness(transcript.text, ref.text, target),
        likeness(transcript.other ?? "", ref.text, target),
      ) < 0.3
    ) {
      listening.abort();
      return translate();
    }
    const decision = judge(evidence, turn.id, target, ref);
    // Advice is only wanted for a word that was missed.
    if (decision !== "practice") listening.abort();
    if (decision === "unavailable" || !ref)
      return { ...initial, outcome: "unavailable" };
    if (decision === "accepted")
      return { ...initial, outcome: "accepted", text: ref.text, evidence };
    // What to work on: the words that were missing, replaced or not understood,
    // worst first. An attempt that resembles the phrase is never answered with
    // every word again: a learner's accent leaves most words a little unclear,
    // so only the worst third is practised and the phrase is tried again. Speech
    // that was nothing like the phrase goes through all of it, word by word.
    const lost = evidence.words.filter(
      (w) => w.error !== "None" || w.accuracy < 50,
    );
    const unlike =
      (evidence.completeness ?? 0) < 40 &&
      likeness(transcript.text, ref.text, target) < 0.55;
    // None failed outright: then the ones heard with some doubt.
    const pool = lost.length
      ? lost
      : evidence.words.filter((w) => w.accuracy < 70);
    const worst = [...pool]
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, Math.max(1, Math.ceil(evidence.words.length / 3)));
    const weak = unlike
      ? pool
      : evidence.words.filter((w) => worst.includes(w));
    const all = weak
      .map((w) => w.text)
      .filter((word, at, list) => list.indexOf(word) === at)
      .slice(0, 12);
    const focus = (
      weak.length
        ? weak
        : [...evidence.words]
            .sort((a, b) => a.accuracy - b.accuracy)
            .slice(0, 2)
    )
      .map((w) => w.text)
      .filter((word, at, all) => all.indexOf(word) === at)
      .slice(0, 3);
    return {
      ...initial,
      outcome: "practice",
      text: ref.text,
      evidence,
      focus,
      weak: all,
      ...(advice ? { tip: await advice } : {}),
    };
  }
}
