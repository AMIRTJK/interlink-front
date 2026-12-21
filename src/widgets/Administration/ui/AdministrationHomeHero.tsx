import { ShieldCheck } from "lucide-react";
import { T } from "../theme/tokens";
import { FEATURES, tint } from "./administrationHomeModel";

export function AdministrationHomeHero() {
  return (
    <div
      className="ui-glass ui-glass--forced"
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 16,
        padding: "32px 36px",
        color: T.textPrimary,
        boxShadow: T.shadow,
        marginBottom: 28,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: tint(T.accent, 14),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <ShieldCheck size={24} color={T.accent} />
        </div>
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "-0.02em",
            }}
          >
            Администрирование
          </h1>
          <p
            style={{
              margin: "2px 0 0",
              fontSize: 14,
              color: T.textSecondary,
            }}
          >
            Центр управления пользователями и доступами системы
          </p>
        </div>
      </div>
      <p
        style={{
          margin: "0 0 18px",
          fontSize: 14,
          lineHeight: 1.6,
          color: T.textSecondary,
          maxWidth: 720,
        }}
      >
        Раздел «Администрирование» объединяет управление учётными записями
        сотрудников и настройку ролей и прав доступа. Здесь вы можете
        добавлять пользователей, назначать им роли, контролировать статусы и
        гибко настраивать разрешения для модулей системы.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {FEATURES.map((f) => (
          <div
            key={f.label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "6px 12px",
              borderRadius: 20,
              background: T.hoverBg,
              border: `1px solid ${T.border}`,
              fontSize: 12,
              fontWeight: 500,
              color: T.textSecondary,
            }}
          >
            {f.icon}
            <span>{f.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
