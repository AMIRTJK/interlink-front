// ── CSS keyframes ─────────────────────────────────────────────────────────────
const STYLE_ID = "iam-keyframes";
export function ensureStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    @keyframes drawerSlideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes contentFadeOut { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-8px); } }
    @keyframes contentFadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes permRowIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes cardPulse { 0% { box-shadow: 0 0 0 0 rgb(var(--th-accent-rgb)/0.3); } 60% { box-shadow: 0 0 0 6px rgb(var(--th-accent-rgb)/0); } 100% { box-shadow: 0 4px 16px rgb(var(--th-accent-rgb)/0.12); } }
    @keyframes modalFadeIn { from { opacity: 0; transform: scale(0.96) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
    @keyframes toastSlideIn { from { opacity: 0; transform: translateY(-16px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes backdropIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes fieldsSlideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    .ant-select-selection-placeholder { color: var(--adm-text-faint) !important; }
    .admin__search-input::placeholder { color: var(--adm-text-faint) !important; opacity: 1 !important; }
    .admin__select {
      border: 1px solid var(--adm-border) !important;
      border-radius: 8px !important;
      padding: 0 12px !important;
      height: 36px !important;
      background-color: var(--adm-surface) !important;
      color: var(--adm-text) !important;
      font-size: 13px !important;
      font-family: 'Inter', sans-serif !important;
      outline: none !important;
      cursor: pointer !important;
      appearance: none !important;
      background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E") !important;
      background-repeat: no-repeat !important;
      background-position: right 8px center !important;
      background-size: 14px !important;
      padding-right: 28px !important;
      box-sizing: border-box !important;
      transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
    }
    .admin__select:hover {
      border-color: rgb(var(--th-accent-rgb)) !important;
    }
    .admin__select:focus {
      border-color: rgb(var(--th-accent-rgb)) !important;
      box-shadow: 0 0 0 2px rgb(var(--th-accent-rgb)/0.15) !important;
    }
    .admin__more-btn {
      background: none !important;
      border: none !important;
      cursor: pointer !important;
      color: var(--adm-text-muted) !important;
      padding: 6px !important;
      border-radius: 6px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      transition: background 0.15s, color 0.15s !important;
    }
    .admin__more-btn:hover {
      background: var(--adm-hover) !important;
      color: var(--adm-text) !important;
    }
    .admin__more-btn--active {
      background: var(--adm-hover) !important;
      color: var(--adm-text) !important;
    }
    /* Правый край последней колонки, поиска в шапке и пагинации — на одной вертикали */
    .admin__users-table .ant-table-thead > tr > th:last-child,
    .admin__users-table .ant-table-tbody > tr > td:last-child {
      padding-right: 20px !important;
    }
    .admin__users-table .ant-pagination {
      padding-right: 20px !important;
    }
    .admin__users-table .ant-pagination > *:last-child {
      margin-inline-end: 0 !important;
    }
  `;
  document.head.appendChild(style);
}
