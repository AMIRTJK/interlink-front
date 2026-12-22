import { SCENE_BASE } from "../model";

interface IVideoOption {
  file: string;
  type: string;
  width: number;
  height: number;
  bitrate: number;
}

const FPS = 60;
const FULL_HD_WIDTH = 1920;

/** Самый совместимый файл: H.264 играет на любом компьютере. */
const FALLBACK: IVideoOption = {
  file: "journey-1080-h264.mp4", type: 'video/mp4; codecs="avc1.64002A"', width: 1920, height: 1080, bitrate: 4_000_000,
};

/** От лучшего к самому совместимому. */
const OPTIONS: IVideoOption[] = [
  { file: "journey-1440.mp4", type: 'video/mp4; codecs="av01.0.12M.10"', width: 2560, height: 1440, bitrate: 4_000_000 },
  { file: "journey-1080.mp4", type: 'video/mp4; codecs="av01.0.09M.10"', width: 1920, height: 1080, bitrate: 2_000_000 },
  FALLBACK,
];

const isHardwareDecoded = async (option: IVideoOption) => {
  const { type, width, height, bitrate } = option;
  const info = await navigator.mediaCapabilities.decodingInfo({
    type: "file",
    video: { contentType: type, width, height, bitrate, framerate: FPS },
  });
  return info.supported && info.smooth && info.powerEfficient;
};

/**
 * Файл под экран и под декодер видеокарты. AV1 без аппаратной поддержки браузер тоже проиграет,
 * но процессором: фон не должен стоить дороже работы, поэтому такому компьютеру достаётся H.264.
 */
export const pickVideoSource = async (): Promise<string> => {
  const needed = window.innerWidth * (window.devicePixelRatio || 1);
  if (!("mediaCapabilities" in navigator)) return SCENE_BASE + FALLBACK.file;
  for (const option of OPTIONS) {
    if (option.width > FULL_HD_WIDTH && needed <= FULL_HD_WIDTH) continue;
    if (await isHardwareDecoded(option)) return SCENE_BASE + option.file;
  }
  return SCENE_BASE + FALLBACK.file;
};
