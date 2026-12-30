const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Дата или пропуск на её месте. Год ограничен: сразу за датой может идти цифра из следующего абзаца. */
const DATE_PATTERN = "((?:\\d{1,2}|_+)\\.(?:\\d{1,2}|_+)\\.(?:\\d{4}|_+))";

const withoutSign = (number: string) => number.replace(/^\s*№\s*/, "").trim();

const getTextNodes = (root: Node) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  return nodes;
};

/** Меняет отрезок текста, даже если он разбит оформлением на несколько узлов. */
const replaceRange = (root: Node, start: number, end: number, text: string) => {
  let offset = 0;
  let isInserted = false;
  for (const node of getTextNodes(root)) {
    const value = node.data;
    const from = Math.max(start - offset, 0);
    const to = Math.min(end - offset, value.length);
    if (from < to) {
      node.data = value.slice(0, from) + (isInserted ? "" : text) + value.slice(to);
      isInserted = true;
    }
    offset += value.length;
  }
};

interface IHeading {
  number: string;
  /** ДД.ММ.ГГГГ */
  date: string;
}

/**
 * Ставит новые номер и дату в строку «№ … от …» шапки. Узнаём её по прежнему номеру
 * вместе с датой: другие номера и даты текста не трогаем. `null` — такой строки нет.
 */
export const replaceHeading = (html: string, oldNumber: string, next: IHeading): string | null => {
  const number = withoutSign(oldNumber);
  if (!number) return null;
  const { body } = new DOMParser().parseFromString(`<body>${html}`, "text/html");
  const text = getTextNodes(body)
    .map(({ data }) => data)
    .join("");
  const pattern = new RegExp(
    `(№\\s*)(${escapeRegExp(number).replace(/\s+/g, "\\s+")})(\\s*от\\s*)${DATE_PATTERN}`,
  );
  const match = pattern.exec(text);
  if (!match) return null;

  const [, sign = "", foundNumber = "", middle = "", foundDate = ""] = match;
  const numberStart = match.index + sign.length;
  const numberEnd = numberStart + foundNumber.length;
  const dateStart = numberEnd + middle.length;
  // С конца: замена даты не сдвигает место номера.
  replaceRange(body, dateStart, dateStart + foundDate.length, next.date);
  replaceRange(body, numberStart, numberEnd, withoutSign(next.number));
  return body.innerHTML;
};
