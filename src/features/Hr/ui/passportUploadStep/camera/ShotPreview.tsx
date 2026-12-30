import { useEffect, useRef } from "react";

/** Снимок до подтверждения; временный адрес живёт ровно столько, сколько превью. */
export const ShotPreview = ({ file }: { file: File }) => {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (imgRef.current) imgRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="aspect-[4/3] max-h-[60dvh] w-full overflow-hidden rounded-xl bg-th-deep">
      <img ref={imgRef} alt="Сделанный снимок" className="h-full w-full object-contain" />
    </div>
  );
};
