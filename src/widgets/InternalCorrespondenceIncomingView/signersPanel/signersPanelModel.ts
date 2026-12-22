export interface DocSignerItem {
  id: string;
  name: string;
  position: string;
  role: "Подписывающий";
  initials: string;
  gradientFrom: string;
  gradientTo: string;
  signed: boolean;
  signedAt: string;
  signedAtRaw?: string | null;
  certSerial?: string | null;
  validUntil?: string | null;
}

export const GRADIENTS = [
  { from: "#f97316", to: "#ef4444" },
  { from: "#3b82f6", to: "#1d4ed8" },
  { from: "#10b981", to: "#059669" },
] as const;
