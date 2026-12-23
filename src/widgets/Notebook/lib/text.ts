const CHECKED = "☑ ";
const UNCHECKED = "☐ ";
const BULLET = "• ";
const EMPTY_BLOCK = "<p><br></p>";

const TOKEN = /<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</gi;
const BLOCK_TAGS = new Set(["p", "h1", "h2", "h3", "li", "blockquote", "div"]);

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  nbsp: " ",
};

const decode = (value: string): string =>
  value
    .replace(/&(?:#(\d+)|([a-z]+));/gi, (match, code?: string, name?: string) => {
      if (code) return String.fromCodePoint(Number(code));
      return ENTITIES[(name ?? "").toLowerCase()] ?? match;
    })
    .replace(/\u00a0/g, " ");

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const getAttribute = (attributes: string, name: string): string => {
  const match = new RegExp(`(?:^|\\s)${name}="([^"]*)"`, "i").exec(attributes);
  return decode(match?.[1] ?? "");
};

interface IListContext {
  isOrdered: boolean;
  isChecklist: boolean;
  index: number;
}

interface ITextState {
  lines: string[];
  /** Текст открытого блока; `null` — блок не открыт. */
  line: string | null;
  lists: IListContext[];
  link: { url: string; start: number } | null;
  isInsideFile: boolean;
}

const append = (state: ITextState, value: string) => {
  state.line = (state.line ?? "") + value;
};

const endBlock = (state: ITextState) => {
  if (state.line === null) return;
  // Последний <br> блока — место для каретки, а не видимый перенос.
  state.lines.push(state.line.replace(/\n$/, ""));
  state.line = null;
};

const startBlock = (state: ITextState, tag: string, attributes: string) => {
  state.line = "";
  const list = state.lists.at(-1);
  if (tag !== "li" || !list) return;
  list.index += 1;
  if (list.isChecklist) {
    append(state, getAttribute(attributes, "data-checked") === "true" ? CHECKED : UNCHECKED);
  } else {
    append(state, list.isOrdered ? `${list.index}. ` : BULLET);
  }
};

const readLink = (state: ITextState, attributes: string, isClosing: boolean) => {
  const current = state.line ?? "";
  if (!isClosing) {
    const url = getAttribute(attributes, "href").replace(/^mailto:/i, "");
    state.link = { url, start: current.length };
    return;
  }
  if (!state.link) return;
  const label = current.slice(state.link.start).trim();
  if (state.link.url && label && label !== state.link.url) append(state, ` (${state.link.url})`);
  state.link = null;
};

const readTag = (state: ITextState, tag: string, attributes: string, isClosing: boolean) => {
  if (tag === "ul" || tag === "ol") {
    if (isClosing) state.lists.pop();
    else {
      const isChecklist = getAttribute(attributes, "data-checklist") === "true";
      state.lists.push({ isOrdered: tag === "ol", isChecklist, index: 0 });
    }
    return;
  }
  if (BLOCK_TAGS.has(tag)) {
    endBlock(state);
    if (!isClosing) startBlock(state, tag, attributes);
    return;
  }
  if (tag === "br") append(state, "\n");
  if (tag === "a") readLink(state, attributes, isClosing);
  if (isClosing || !getAttribute(attributes, "data-attachment-id")) return;
  const name = getAttribute(attributes, "data-name");
  if (tag === "img") append(state, `[Изображение: ${name}]`);
  if (tag === "span") {
    append(state, `[Файл: ${name}]`);
    state.isInsideFile = true;
  }
};

/**
 * Читаемый текст страницы для сервера: его показывают реестр и аналитика.
 * Разбирает только разметку, которую пишет сам редактор.
 */
export const htmlToText = (html: string): string => {
  const state: ITextState = {
    lines: [],
    line: null,
    lists: [],
    link: null,
    isInsideFile: false,
  };

  for (const [token, slash, tagName, attributes] of html.matchAll(TOKEN)) {
    const tag = tagName?.toLowerCase();
    if (state.isInsideFile) {
      if (tag === "span" && slash === "/") state.isInsideFile = false;
    } else if (tag) {
      readTag(state, tag, attributes ?? "", slash === "/");
    } else {
      append(state, decode(token));
    }
  }
  endBlock(state);

  return state.lines.join("\n").replace(/^\n+|\s+$/g, "");
};

const readListLine = (line: string) => {
  if (line.startsWith(CHECKED)) return { kind: "check", isChecked: true, text: line.slice(2) };
  if (line.startsWith(UNCHECKED)) return { kind: "check", isChecked: false, text: line.slice(2) };
  if (line.startsWith(BULLET)) return { kind: "bullet", isChecked: false, text: line.slice(2) };
  return null;
};

/**
 * Разметка по тексту с сервера. Строки вида «5. …» намеренно остаются абзацами:
 * список перенумеровал бы их с единицы, и текст пользователя изменился бы.
 */
export const textToHtml = (text: string): string => {
  let html = "";
  let openKind: string | null = null;

  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const item = readListLine(line);
    const kind = item?.kind ?? null;
    if (openKind !== kind) {
      if (openKind) html += "</ul>";
      if (kind) html += kind === "check" ? '<ul data-checklist="true">' : "<ul>";
      openKind = kind;
    }
    if (item) {
      const state = item.kind === "check" ? ` data-checked="${item.isChecked}"` : "";
      html += `<li${state}>${escapeHtml(item.text) || "<br>"}</li>`;
    } else {
      html += line ? `<p>${escapeHtml(line)}</p>` : EMPTY_BLOCK;
    }
  }
  return openKind ? `${html}</ul>` : html;
};

export const isBlankHtml = (html: string): boolean => htmlToText(html).trim() === "";

export const getAttachmentIds = (html: string): string[] =>
  [...html.matchAll(/data-attachment-id="([^"]+)"/g)].flatMap((match) => match[1] ?? []);
