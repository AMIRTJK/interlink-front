import { useEffect, useRef, useState } from "react";
import { useIsDarkMode } from "@shared/lib";
import type { WeatherType } from "../../model";
import skyCloudVideo from "../../assets/capsules/sky-cloud.webm";
import skyRainVideo from "../../assets/capsules/sky-rain.webm";
import skySnowVideo from "../../assets/capsules/sky-snow.webm";
import skySunCloudVideo from "../../assets/capsules/sky-sun-cloud.webm";
import skySunVideo from "../../assets/capsules/sky-sun.webm";
import skyUnknownVideo from "../../assets/capsules/sky-unknown.webm";
import skyCloudDarkVideo from "../../assets/capsules/sky-cloud-dark.webm";
import skyRainDarkVideo from "../../assets/capsules/sky-rain-dark.webm";
import skySnowDarkVideo from "../../assets/capsules/sky-snow-dark.webm";
import skySunCloudDarkVideo from "../../assets/capsules/sky-sun-cloud-dark.webm";
import skySunDarkVideo from "../../assets/capsules/sky-sun-dark.webm";
import skyUnknownDarkVideo from "../../assets/capsules/sky-unknown-dark.webm";

type TSkyKind = WeatherType | "none";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// Курсор, пролетающий над сеткой, не должен запускать загрузку ролика каждой капсулы.
const START_DELAY_MS = 120;

// Зацикленные ролики фонов капсул (первый кадр = последнему = статичной картинке из sky.css).
const SKY_VIDEOS: Record<TSkyKind, string> = {
  sun: skySunVideo,
  "sun-cloud": skySunCloudVideo,
  cloud: skyCloudVideo,
  rain: skyRainVideo,
  snow: skySnowVideo,
  none: skyUnknownVideo,
};

// Те же ролики для тёмной темы: сняты с ночных картинок из sky.css.
const SKY_VIDEOS_DARK: Record<TSkyKind, string> = {
  sun: skySunDarkVideo,
  "sun-cloud": skySunCloudDarkVideo,
  cloud: skyCloudDarkVideo,
  rain: skyRainDarkVideo,
  snow: skySnowDarkVideo,
  none: skyUnknownDarkVideo,
};

const usePrefersReducedMotion = () => {
  const [isReduced, setIsReduced] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION_QUERY);
    const handleChange = () => setIsReduced(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return isReduced;
};

interface IProps {
  kind: TSkyKind;
  isActive: boolean;
}

const SkyVideoPlayer = ({ src }: { src: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);

  // Без autoPlay: ролик грузится и декодируется, только пока капсулу действительно видно.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let isInView = false;

    const syncPlayback = () => {
      if (isInView && !document.hidden) video.play().catch(() => undefined);
      else video.pause();
    };
    const observer = new IntersectionObserver((entries) => {
      isInView = entries[entries.length - 1]?.isIntersecting ?? isInView;
      syncPlayback();
    });

    observer.observe(video);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      preload="none"
      muted
      loop
      playsInline
      aria-hidden
      onPlaying={() => setIsReady(true)}
      className={`sky-card__video ${isReady ? "sky-card__video--ready" : ""}`}
    />
  );
};

const ActiveSkyVideo = ({ kind }: Pick<IProps, "kind">) => {
  const [isSettled, setIsSettled] = useState(false);
  const isReducedMotion = usePrefersReducedMotion();
  const isDark = useIsDarkMode();
  const src = (isDark ? SKY_VIDEOS_DARK : SKY_VIDEOS)[kind];

  useEffect(() => {
    const timer = window.setTimeout(() => setIsSettled(true), START_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  if (!isSettled || !src || isReducedMotion) return null;

  // Пока ролик грузится, видна статичная картинка фона — проявляем видео только с первым кадром.
  return <SkyVideoPlayer key={src} src={src} />;
};

/** Живой фон капсулы: монтируется только у активной капсулы (сегодня или под курсором). */
export const SkyVideo = ({ kind, isActive }: IProps) => (isActive ? <ActiveSkyVideo kind={kind} /> : null);
