import {
  useEffect,
  useRef,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";

import { sanitizeHtml } from "@shared/lib";
import { splitDocLayout, type DocLayout } from "@entities/correspondence";

interface IParams {
  id?: string | number;
  /** Тема и тело, переданные через navigate state при переходе на страницу. */
  locationState: { subject?: string; body?: string } | null;
  subject: string;
  editorContent: string;
  editorRef: RefObject<HTMLDivElement | null>;
  applyDocLayout: (layout: DocLayout | null) => void;
  setSubject: Dispatch<SetStateAction<string>>;
  setEditorContent: Dispatch<SetStateAction<string>>;
}

/**
 * Префилл НОВОГО письма из navigate state. Открытый черновик наполняет ответ
 * бэкенда (см. useSavedDocumentPrefill), поэтому при наличии id ничего не
 * делаем; уже введённые тему и тело не перетираем.
 */
export const useLocationStatePrefill = ({
  id,
  locationState,
  subject,
  editorContent,
  editorRef,
  applyDocLayout,
  setSubject,
  setEditorContent,
}: IParams) => {
  const latestContentRef = useRef({ subject, editorContent });

  useEffect(() => {
    latestContentRef.current = { subject, editorContent };
  }, [subject, editorContent]);

  useEffect(() => {
    if (!id && locationState) {
      if (locationState.subject && !latestContentRef.current.subject) {
        setSubject(locationState.subject);
      }
      if (locationState.body && !latestContentRef.current.editorContent) {
        // Префилл может прийти из письма, сохранённого этим редактором, —
        // раскладку из него применяем, а маркер в редактор не пускаем.
        const { layout, body } = splitDocLayout(locationState.body);
        if (layout) applyDocLayout(layout);
        const safeBody = sanitizeHtml(body);
        setEditorContent(safeBody);
        if (editorRef.current) {
          editorRef.current.innerHTML = safeBody;
        }
      }
    }
  }, [
    id,
    locationState,
    editorRef,
    applyDocLayout,
    setSubject,
    setEditorContent,
  ]);
};
