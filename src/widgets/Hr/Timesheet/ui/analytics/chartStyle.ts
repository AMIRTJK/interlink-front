const VIZ = [
  "oklch(0.58 0.2 262)",
  "oklch(0.56 0.22 295)",
  "oklch(0.68 0.13 185)",
  "oklch(0.76 0.15 75)",
  "oklch(0.64 0.2 10)",
  "oklch(0.72 0.13 230)",
] as const;

export const getVizColor = (index: number) => VIZ[index % VIZ.length] ?? VIZ[0];

const MAX_NAME_LENGTH = 22;
export const shortenName = (value: string) =>
  value.length > MAX_NAME_LENGTH ? `${value.slice(0, MAX_NAME_LENGTH - 1)}…` : value;
