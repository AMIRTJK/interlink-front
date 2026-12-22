import { Login } from "@features/Login";
import { If, Logo } from "@shared/ui";
import type { TWarmupImport } from "@widgets/AuthWelcome";
import { warmupProfile } from "./lib/profileWarmup";
import { useBackgroundVideo } from "./lib/useBackgroundVideo";

// Постер — первый кадр ролика. Размытие в 2px уже вшито в оба файла:
// backdrop-blur пересчитывал бы его на весь экран в каждом кадре видео.
const POSTER_SRC = "/videos/bg-auth-poster.webp";
const VIDEO_SRC = "/videos/bg-auth-720p.mp4";
const MEDIA_CLASS =
  "absolute top-1/2 left-1/2 w-full h-full -translate-x-1/2 -translate-y-1/2 pointer-events-none object-cover";

interface IProps {
  warmupImports: TWarmupImport[];
}

export const Auth = ({ warmupImports }: IProps) => {
  const isVideoAllowed = useBackgroundVideo();

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#020617] font-sans selection:bg-blue-500/30">
      {/* Background Section */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 w-full h-full">
          <img
            className={MEDIA_CLASS}
            src={POSTER_SRC}
            alt=""
            width={1280}
            height={720}
            fetchPriority="high"
          />
          <If is={isVideoAllowed}>
            <video
              className={MEDIA_CLASS}
              src={VIDEO_SRC}
              aria-hidden="true"
              autoPlay
              muted
              loop
              playsInline
            />
          </If>
        </div>
        <div className="absolute inset-0 bg-[#020617]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-[#020617]/50 to-[#020617]" />

        {/* Animated Glow Effects */}
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px]" />
      </div>

      {/* Content Section */}
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <h1 className="text-center">
            <Logo className="text-[32px] text-white" />
          </h1>
        </div>

        {/* Form Feature */}
        <div
          className="backdrop-blur-sm bg-th-base/15 border border-white/20 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
          onSubmit={() => warmupProfile(warmupImports)}
        >
          <Login />
        </div>
      </div>
    </div>
  );
};
