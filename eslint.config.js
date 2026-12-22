import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

const FSD_LAYERS = ["app", "pages", "widgets", "features", "entities", "shared"];

// Импорт разрешён только вниз по слоям FSD (§3 AGENTS.md); внутри слоя — только
// в пределах своего модуля (shared и app — общий слой без деления на модули).
const fsdPolicies = FSD_LAYERS.map((layer, index) => ({
  from: { element: { type: layer } },
  allow: {
    to: {
      element: {
        types: FSD_LAYERS.slice(index + 1),
      },
    },
  },
}));

export default defineConfig([
  globalIgnores([
    "dist",
    "src/widgets/NewProfileDesign",
    "src/widgets/DesignTaskCode",
    "src/widgets/NewDesignAccess",
    "src/widgets/NewChatDesign",
    "src/widgets/hrkm",
  ]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],

    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": {
        [decodeURIComponent(new URL("./eslint/aliasResolver.cjs", import.meta.url).pathname).replace(/^\/(\w:)/, "$1")]: {},
      },
      "boundaries/elements": [
        { type: "app", pattern: "src/app" },
        { type: "pages", pattern: "src/pages/*", capture: ["module"] },
        { type: "widgets", pattern: "src/widgets/*", capture: ["module"] },
        { type: "features", pattern: "src/features/*", capture: ["module"] },
        { type: "entities", pattern: "src/entities/*", capture: ["module"] },
        { type: "shared", pattern: "src/shared" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            ...fsdPolicies,
            { from: { element: { type: "app" } }, allow: { to: { element: { type: "app" } } } },
            { from: { element: { type: "shared" } }, allow: { to: { element: { type: "shared" } } } },
          ],
        },
      ],
    },
  },
]);
