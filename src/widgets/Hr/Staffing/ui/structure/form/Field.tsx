import { useEffect, useRef, type ReactNode } from "react";
import { FieldError } from "../../../../Form";
import type { IFieldError } from "./model";

interface IProps {
  label: string;
  hint?: string;
  error?: IFieldError | null;
  children: ReactNode;
}

export const Field = ({ label, hint, error, children }: IProps) => {
  const controlRef = useRef<HTMLDivElement>(null);

  // Форма бывает выше окна: без фокуса поле с ошибкой осталось бы за краем.
  useEffect(() => {
    if (error) controlRef.current?.querySelector("input")?.focus();
  }, [error]);

  return (
    <div>
      <p className="mb-2 text-sm font-medium leading-none text-zinc-800 dark:text-slate-100">
        {label}
      </p>
      <div ref={controlRef} className="relative">
        {children}
        {error && <FieldError message={error.message} />}
      </div>
      {hint && (
        <p className="mt-1.5 text-[11px] leading-4 text-zinc-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
};
