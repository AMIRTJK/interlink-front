/** `crypto.randomUUID` недоступен на портале, открытом по http. */
export const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
