// ── Role colors (генерик: имя роли — произвольная строка) ──────────────────────
// Базовая палитра из дизайна для канонических ролей СЭД + запасные цвета,
// назначаемые детерминированно по имени, чтобы новые роли тоже были окрашены.
const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  "Администратор системы": { bg: "#EFF6FF", text: "#3B82F6" },
  Делопроизводитель: { bg: "#ECFDF5", text: "#10B981" },
  Руководитель: { bg: "#FFF7ED", text: "#F59E0B" },
  Исполнитель: { bg: "#EFF6FF", text: "#3B82F6" },
  "Контролёр": { bg: "#F5F3FF", text: "#8B5CF6" },
  Наблюдатель: { bg: "#F1F5F9", text: "#64748B" },
};

const DEFAULT_ROLE_COLOR = { bg: "#F1F5F9", text: "#64748B" };

// Палитра для ролей вне канонического набора — стабильно по хэшу имени
const FALLBACK_ROLE_PALETTE: { bg: string; text: string }[] = [
  { bg: "#EFF6FF", text: "#3B82F6" },
  { bg: "#ECFDF5", text: "#10B981" },
  { bg: "#FFF7ED", text: "#F59E0B" },
  { bg: "#F5F3FF", text: "#8B5CF6" },
  { bg: "#FEF2F2", text: "#EF4444" },
  { bg: "#F0FDFA", text: "#14B8A6" },
  { bg: "#FDF2F8", text: "#EC4899" },
  { bg: "#F1F5F9", text: "#64748B" },
];

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

// Сопоставление по смыслу названия (рус/англ) — соответствует getRoleColorMeta
// из Hr/Access/lib.tsx, чтобы цвета совпадали с остальным приложением.
function semanticRoleColor(role: string): { bg: string; text: string } | null {
  const name = role.toLowerCase();
  if (name.includes("администратор") || name.includes("admin"))
    return { bg: "#EFF6FF", text: "#3B82F6" };
  if (name.includes("делопроизводитель") || name.includes("recipient"))
    return { bg: "#ECFDF5", text: "#10B981" };
  if (name.includes("руководитель") || name.includes("signer"))
    return { bg: "#FFF7ED", text: "#F59E0B" };
  if (name.includes("исполнитель") || name.includes("approval"))
    return { bg: "#EFF6FF", text: "#3B82F6" };
  if (name.includes("контрол") || name.includes("control"))
    return { bg: "#F5F3FF", text: "#8B5CF6" };
  if (name.includes("наблюдатель") || name.includes("observer"))
    return { bg: "#F1F5F9", text: "#64748B" };
  return null;
}

export function getRoleColor(role: string): { bg: string; text: string } {
  if (!role) return DEFAULT_ROLE_COLOR;
  const canonical = ROLE_COLORS[role];
  if (canonical) return canonical;
  const semantic = semanticRoleColor(role);
  if (semantic) return semantic;
  return FALLBACK_ROLE_PALETTE[hashString(role) % FALLBACK_ROLE_PALETTE.length] ?? DEFAULT_ROLE_COLOR;
}

export function getRoleBorderColor(role: string): string {
  return getRoleColor(role).text;
}
