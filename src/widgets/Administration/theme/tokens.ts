// Дизайн-токены и стиль-константы, перенесённые из референса
// src/widgets/NewDesignAccess/src/components/generated/IAMDashboard.tsx
// Верстка/стили перенесены дословно; шрифт Inter самохостится (@fontsource/inter),
// поэтому CDN @import из ensureStyles убран — остались только keyframes.
import type * as React from "react";
import "./tokens.css";

// ── Design tokens ─────────────────────────────────────────────────────────────
// Нейтрали — CSS-переменные (tokens.css), чтобы модуль переключался с темой.
// accent/danger остаются hex: к ним в разметке приклеивают альфу (`rgb(var(--th-accent-rgb)/0.21)`).
export const T = {
  bg: "var(--adm-bg)",
  surface: "var(--adm-surface)",
  sidebar: "#0F172A",
  accent: "rgb(var(--th-accent-rgb))",
  accentHover: "var(--th-accent-700)",
  accentSoft: "var(--adm-accent-soft)",
  success: "#10B981",
  successSoft: "var(--adm-success-soft)",
  successBorder: "var(--adm-success-border)",
  successText: "var(--adm-success-text)",
  danger: "#EF4444",
  dangerSoft: "var(--adm-danger-soft)",
  dangerBorder: "var(--adm-danger-border)",
  dangerText: "var(--adm-danger-text)",
  warning: "#F59E0B",
  warningSoft: "var(--adm-warning-soft)",
  warningBorder: "var(--adm-warning-border)",
  warningText: "var(--adm-warning-text)",
  purpleSoft: "var(--adm-purple-soft)",
  purpleBorder: "var(--adm-purple-border)",
  textPrimary: "var(--adm-text)",
  textSecondary: "var(--adm-text-muted)",
  textFaint: "var(--adm-text-faint)",
  border: "var(--adm-border)",
  hoverBg: "var(--adm-hover)",
  shadow: "0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04)",
  shadowMd: "0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
  shadowXl: "0 20px 60px rgba(0,0,0,0.15)",
  font: "'Inter', sans-serif",
} as const;

export { ensureStyles } from "./ensureStyles";
export { getRoleColor, getRoleBorderColor } from "./roleColors";

// ── Status configs ────────────────────────────────────────────────────────────
const ACTIVE_STATUS_CFG = { dot: "#10B981", label: "Активен" };

const STATUS_CFG: Record<string, { dot: string }> = {
  "Активен": ACTIVE_STATUS_CFG,
  "Неактивен": { dot: "#94A3B8" },
  "Заблокирован": { dot: "#EF4444" },
  "В отпуске": { dot: "#F59E0B" },
  "В командировке": { dot: "#3B82F6" },
};

const EXT_STATUS_CFG: Record<string, { dot: string; label: string }> = {
  "Активен": ACTIVE_STATUS_CFG,
  "Неактивен": { dot: "#94A3B8", label: "Неактивен" },
  "Заблокирован": { dot: "#EF4444", label: "Заблокирован" },
  "В отпуске": { dot: "#F59E0B", label: "В отпуске" },
  "В командировке": { dot: "#3B82F6", label: "В командировке" },
};

/** Неизвестный статус показываем как «Активен». */
export const getStatusCfg = (status: string) => STATUS_CFG[status] ?? ACTIVE_STATUS_CFG;
export const getExtStatusCfg = (status: string) => EXT_STATUS_CFG[status] ?? ACTIVE_STATUS_CFG;

// ── Style constants (перенесены из IAMDashboard) ──────────────────────────────
export const thStyle: React.CSSProperties = {
  padding: "0 12px",
  height: 44,
  fontSize: 11,
  fontWeight: 600,
  color: T.textSecondary,
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  whiteSpace: "nowrap",
  textAlign: "center",
  background: T.bg,
};
export const tdStyle: React.CSSProperties = {
  padding: "0 12px",
  height: 56,
  verticalAlign: "middle",
  textAlign: "center",
};
export const paginBtnStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: 6,
  border: `1px solid ${T.border}`,
  background: "transparent",
  color: T.textSecondary,
  fontSize: 13,
  fontFamily: T.font,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
export const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: T.textPrimary,
  marginBottom: 5,
  fontFamily: T.font,
};
export const inputStyle: React.CSSProperties = {
  width: "100%",
  border: `1px solid ${T.border}`,
  borderRadius: 8,
  padding: "0 11px",
  height: 36,
  fontSize: 13,
  color: T.textPrimary,
  fontFamily: T.font,
  outline: "none",
  background: T.surface,
  boxSizing: "border-box",
  display: "block",
};
export const primaryBtnStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "0 20px",
  height: 36,
  borderRadius: 8,
  border: "none",
  background: T.accent,
  color: "#fff",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: T.font,
};
export const cancelBtnStyle: React.CSSProperties = {
  padding: "0 18px",
  height: 36,
  borderRadius: 8,
  border: `1px solid ${T.border}`,
  background: "transparent",
  color: T.textPrimary,
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
  fontFamily: T.font,
};
