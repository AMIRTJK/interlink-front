import { toast } from "@shared/lib/toast";

/** Копирование через выделение: единственный способ на странице, открытой по http. */
const copyBySelection = (text: string): boolean => {
  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.readOnly = true;
  textarea.tabIndex = -1;
  textarea.setAttribute("aria-hidden", "true");
  textarea.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
  document.body.appendChild(textarea);
  textarea.focus({ preventScroll: true });
  textarea.select();

  let isCopied = false;
  try {
    isCopied = document.execCommand("copy");
  } catch (error) {
    console.error("Не удалось скопировать текст", error);
  }

  textarea.remove();
  if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  return isCopied;
};

const writeText = async (text: string): Promise<boolean> => {
  // По http браузер не создаёт navigator.clipboard, хотя тип обещает его всегда.
  const clipboard = navigator.clipboard as Clipboard | undefined;
  if (!clipboard) return copyBySelection(text);
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return copyBySelection(text);
  }
};

export const copyText = async (text: string, successText = "Скопировано") => {
  if (await writeText(text)) toast.success(successText);
  else toast.error("Не удалось скопировать");
};
