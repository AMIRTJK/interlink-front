import { createClock } from "../clock";
import type { IImpact } from "../lib/impacts";
import { startAmbience } from "./ambience";
import { createKnocks } from "./knocks";
import { KNOCKS_FILE, LAYER_NAMES, LAYERS, MASTER_LEVEL, SOUND_BASE, type TLayer } from "./model";

const FADE_IN = 0.8;
const FADE_OUT = 0.25;
const UPDATE_MS = 100;

interface IOptions {
  video: HTMLVideoElement;
  /** Звук не загрузился: кнопка должна вернуться в положение «выключено». */
  onFail: () => void;
}

export interface ITrainSound {
  setEnabled: (isOn: boolean) => void;
  hit: (impact: IImpact) => void;
  dispose: () => void;
}

const load = async (context: AudioContext, file: string, signal: AbortSignal) => {
  const response = await fetch(SOUND_BASE + file, { signal });
  if (!response.ok) throw new Error(`Не загрузился звук сцены: ${file} (${response.status})`);
  return context.decodeAudioData(await response.arrayBuffer());
};

/** Звуковой движок: появляется при первом включении, до этого ни один звуковой файл не скачивается. */
const createEngine = (video: HTMLVideoElement, onFail: () => void) => {
  const context = new AudioContext(), master = context.createGain(), abort = new AbortController();
  const clock = createClock(video);
  let isOn = false, sleepTimer = 0, updateTimer = 0;
  let ambience: ReturnType<typeof startAmbience> | null = null, knock: ReturnType<typeof createKnocks> | null = null;
  master.gain.value = 0;
  master.connect(context.destination);

  const fade = (level: number, seconds: number) => {
    const { gain } = master, now = context.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(level, now + seconds);
  };
  const update = () => ambience?.update(clock.now());

  // Свёрнутая вкладка молчит: видео в ней тоже стоит.
  const apply = () => {
    const isAudible = isOn && !document.hidden;
    window.clearTimeout(sleepTimer);
    window.clearInterval(updateTimer);
    if (isAudible) {
      context.resume().catch(() => undefined);
      update();
      updateTimer = window.setInterval(update, UPDATE_MS);
      if (ambience) fade(MASTER_LEVEL, FADE_IN);
      return;
    }
    fade(0, FADE_OUT);
    sleepTimer = window.setTimeout(() => { context.suspend().catch(() => undefined); }, FADE_OUT * 1000 + 50);
  };
  document.addEventListener("visibilitychange", apply);

  const prepare = async () => {
    const [knocks, layers] = await Promise.all([
      load(context, KNOCKS_FILE, abort.signal),
      Promise.all(LAYER_NAMES.map(async (name) => [name, await load(context, LAYERS[name].file, abort.signal)] as const)),
    ]);
    if (abort.signal.aborted) return;
    const buffers = Object.fromEntries(layers) as Record<TLayer, AudioBuffer>;
    ambience = startAmbience(context, master, buffers);
    knock = createKnocks(context, master, knocks);
    apply();
  };
  prepare().catch((error: unknown) => {
    if (abort.signal.aborted) return;
    console.error("Не запустился звук сцены «Поезд»", error);
    onFail();
  });

  return {
    setOn: (value: boolean) => { isOn = value; apply(); },
    hit: (impact: IImpact) => { if (isOn && !document.hidden) knock?.(impact); },
    dispose: () => {
      isOn = false;
      abort.abort();
      document.removeEventListener("visibilitychange", apply);
      apply();
      window.clearTimeout(sleepTimer);
      clock.dispose();
      window.setTimeout(() => { context.close().catch(() => undefined); }, FADE_OUT * 1000 + 50);
    },
  };
};

/** Звук поездки: дорога за окном и стук предметов. Включает и выключает его только сам пользователь. */
export const createTrainSound = ({ video, onFail }: IOptions): ITrainSound => {
  let engine: ReturnType<typeof createEngine> | null = null;
  const drop = () => { engine?.dispose(); engine = null; };
  return {
    setEnabled: (isOn) => {
      if (!engine && !isOn) return;
      // После сбоя движок выбрасываем: следующее нажатие попробует загрузить звук заново.
      engine ??= createEngine(video, () => { drop(); onFail(); });
      engine.setOn(isOn);
    },
    hit: (impact) => engine?.hit(impact),
    dispose: drop,
  };
};
