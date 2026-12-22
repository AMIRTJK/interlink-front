import { levelAt } from "./mix";
import { LAYER_NAMES, LAYERS, LOOP_EDGE, type TLayer } from "./model";

/** Сглаживание громкости между обновлениями, секунды. */
const GLIDE = 0.08;

/** Все слои дороги играют постоянно и по кругу, а слышно те, что подходят к месту за окном. */
export const startAmbience = (context: AudioContext, output: AudioNode, buffers: Record<TLayer, AudioBuffer>) => {
  const gains = LAYER_NAMES.map((name) => {
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[name];
    source.loop = true;
    source.loopStart = LOOP_EDGE;
    source.loopEnd = LOOP_EDGE + LAYERS[name].length;
    gain.gain.value = 0;
    source.connect(gain).connect(output);
    source.start(0, LOOP_EDGE);
    return { path: LAYERS[name].path, gain: gain.gain };
  });
  return {
    update: (time: number) => {
      for (const { path, gain } of gains) gain.setTargetAtTime(levelAt(path, time), context.currentTime, GLIDE);
    },
  };
};
