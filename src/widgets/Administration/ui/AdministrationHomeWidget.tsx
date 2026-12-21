import * as React from "react";
import { useNavigate } from "react-router-dom";
import { T, ensureStyles } from "../theme/tokens";
import { SUBMODULES } from "./administrationHomeModel";
import { AdministrationHomeHero } from "./AdministrationHomeHero";
import { AdministrationSubmoduleCard } from "./AdministrationSubmoduleCard";

export function AdministrationHomeWidget() {
  const navigate = useNavigate();

  React.useEffect(() => {
    ensureStyles();
  }, []);

  return (
    <div
      style={{
        fontFamily: T.font,
        flex: 1,
        width: "100%",
        minHeight: 0,
        padding: "8px 0 24px",
      }}
    >
      <div style={{ maxWidth: 1040, width: "100%", margin: "0 auto" }}>
        <AdministrationHomeHero />

        {/* Submodule cards */}
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: T.textSecondary,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 14,
            paddingLeft: 2,
          }}
        >
          Подмодули
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 16,
          }}
        >
          {SUBMODULES.map((m) => (
            <AdministrationSubmoduleCard key={m.key} m={m} onOpen={(route) => navigate(route)} />
          ))}
        </div>
      </div>
    </div>
  );
}
