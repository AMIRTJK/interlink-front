import type { IImpact } from "../lib/impacts";
import { CABIN } from "../model";
import { KINDS, SLOT, VARIANTS, VOICES, type TKind } from "./model";

const MAX_VOICES = 12;
/** Один и тот же материал не звучит чаще: иначе дрожащий предмет превращается в трещотку. */
const REPEAT_GAP = 0.045;
/** Удар с такой скоростью (м/с) звучит в полную силу. */
const FULL_SPEED = 1.6;

const random = (from: number, to: number) => from + Math.random() * (to - from);

export const createKnocks = (context: AudioContext, output: AudioNode, sprite: AudioBuffer) => {
  const lastPlayed = new Map<TKind, number>();
  let voices = 0;

  const play = (kind: TKind, level: number, cutoff: number, pitch: number, pan: number) => {
    const now = context.currentTime;
    if (level < 0.004 || voices >= MAX_VOICES || now - (lastPlayed.get(kind) ?? -1) < REPEAT_GAP) return;
    lastPlayed.set(kind, now);
    const source = context.createBufferSource(), filter = context.createBiquadFilter();
    const gain = context.createGain(), panner = context.createStereoPanner();
    source.buffer = sprite;
    source.playbackRate.value = pitch * random(0.95, 1.05);
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    gain.gain.value = level * random(0.85, 1);
    panner.pan.value = pan;
    source.connect(filter).connect(gain).connect(panner).connect(output);
    voices++;
    source.onended = () => { voices--; panner.disconnect(); };
    const slot = KINDS.indexOf(kind) * VARIANTS + Math.floor(Math.random() * VARIANTS);
    source.start(0, slot * SLOT, SLOT);
  };

  /** Сильный удар не только громче, но и звонче; обивка и подушка глушат предмет, столик отзывается сам. */
  return ({ body, other, surface, speed }: IImpact) => {
    const force = Math.min(speed / FULL_SPEED, 1), loud = force ** 0.8;
    const pan = Math.max(-0.7, Math.min(0.7, (body.p[0] / CABIN.halfW) * 0.8));
    const isSoft = surface === "cloth";
    const cutoff = isSoft ? 900 : 1200 + 15000 * force ** 0.6;
    for (const item of [body, other]) {
      const voice = item && VOICES[item.spec.name.replace(/\d+$/, "")];
      if (voice) play(voice.kind, voice.level * loud * (isSoft ? 0.3 : 1), cutoff, voice.pitch, pan);
    }
    const weight = Math.min(body.spec.mass, 1);
    if (surface === "wood") play("wood", 0.7 * loud * Math.sqrt(weight), cutoff, 1.3 - 0.35 * weight, pan);
    if (isSoft) play("cloth", 0.7 * loud * Math.sqrt(weight), cutoff, 1.15 - 0.2 * weight, pan);
  };
};
