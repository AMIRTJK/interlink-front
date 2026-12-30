import { cn } from "@shared/lib";

interface IProps {
  message: string;
  className?: string;
}

/** Ошибка поверх поля: высота формы не меняется. Обёртке поля нужен `relative`. */
export const FieldError = ({ message, className }: IProps) => (
  <span
    role="alert"
    className={cn(
      "pointer-events-none absolute right-9 top-0 z-1 flex h-9 items-center text-xs text-red-500",
      className,
    )}
  >
    {message}
  </span>
);
