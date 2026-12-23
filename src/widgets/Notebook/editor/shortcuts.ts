interface IKeyPress {
  key: string;
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

/**
 * Латинская буква сочетания независимо от раскладки: на русской `key` равен «и»,
 * а Ctrl+B должен работать так же.
 */
export const getShortcutLetter = ({ key, code, ctrlKey, metaKey, altKey }: IKeyPress): string => {
  if (!(ctrlKey || metaKey) || altKey) return "";
  if (/^[a-z]$/i.test(key)) return key.toLowerCase();
  return code.startsWith("Key") ? code.slice(3).toLowerCase() : "";
};
