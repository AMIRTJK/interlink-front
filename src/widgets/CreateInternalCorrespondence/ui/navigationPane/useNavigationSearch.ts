import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { collectMatches } from "./collect";
import { HIGHLIGHT_ACTIVE, HIGHLIGHT_ALL, highlightApi } from "./highlight";
import { SNIPPET_PAD, type SearchHit } from "./model";

interface IProps {
  editorRef: RefObject<HTMLDivElement | null>;
  editorContent: string;
  pageCount: number;
  pageStride: number;
  scrollToViewportTop: (rectTop: number) => void;
}

export const useNavigationSearch = ({
  editorRef,
  editorContent,
  pageCount,
  pageStride,
  scrollToViewportTop,
}: IProps) => {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [activeHit, setActiveHit] = useState(0);

  // ===== Поиск =====
  const matchesRef = useRef<Range[]>([]);
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const ranges = collectMatches(editorRef.current, query);
      matchesRef.current = ranges;
      setActiveHit(0);
      if (!ranges.length) {
        setHits((prev) => (prev.length ? [] : prev));
        return;
      }
      setHits(
        ranges.map((range) => {
          const text = range.startContainer.textContent || "";
          const from = range.startOffset;
          const to = range.endOffset;
          return {
            before:
              (from > SNIPPET_PAD ? "…" : "") +
              text.slice(Math.max(0, from - SNIPPET_PAD), from),
            match: text.slice(from, to),
            after:
              text.slice(to, to + SNIPPET_PAD) +
              (text.length > to + SNIPPET_PAD ? "…" : ""),
            page: Math.max(
              0,
              Math.floor(
                (range.startContainer.parentElement?.offsetTop ?? 0) / pageStride,
              ),
            ),
          };
        }),
      );
    });
    return () => window.cancelAnimationFrame(raf);
  }, [query, editorContent, pageCount, pageStride, editorRef]);

  // Подсветка всех совпадений + отдельная подсветка текущего.
  useEffect(() => {
    const api = highlightApi();
    if (!api) return;
    const ranges = matchesRef.current;
    if (!ranges.length) {
      api.registry.delete(HIGHLIGHT_ALL);
      api.registry.delete(HIGHLIGHT_ACTIVE);
      return;
    }
    api.registry.set(HIGHLIGHT_ALL, api.create(ranges));
    const current = ranges[activeHit];
    if (current) api.registry.set(HIGHLIGHT_ACTIVE, api.create([current]));
    else api.registry.delete(HIGHLIGHT_ACTIVE);
  }, [hits, activeHit]);

  // Панель закрыли — снимаем подсветку, иначе она осталась бы в тексте.
  useEffect(() => {
    return () => {
      const api = highlightApi();
      if (!api) return;
      api.registry.delete(HIGHLIGHT_ALL);
      api.registry.delete(HIGHLIGHT_ACTIVE);
    };
  }, []);

  const goToHit = useCallback(
    (index: number) => {
      const ranges = collectMatches(editorRef.current, query);
      matchesRef.current = ranges;
      const range = ranges[index];
      if (!range) return;
      setActiveHit(index);
      scrollToViewportTop(range.getBoundingClientRect().top);
    },
    [editorRef, query, scrollToViewportTop],
  );

  const stepHit = useCallback(
    (delta: number) => {
      if (!hits.length) return;
      goToHit((activeHit + delta + hits.length) % hits.length);
    },
    [activeHit, hits.length, goToHit],
  );

  return { query, setQuery, hits, activeHit, goToHit, stepHit };
};
