# interlink-front

Фронтенд внутреннего корпоративного портала: переписка, задачи, кадры, администрирование, профиль и чат. Бэкенд — Laravel, в отдельном репозитории.

React 19, TypeScript, Vite 8, TanStack Query 4, Ant Design 6, Tailwind CSS 4. Архитектура — Feature-Sliced Design.

## Запуск

Нужен Node 26 (`.nvmrc`).

```bash
npm ci
cp .env.example .env   # заполнить переменные, пояснения — в самом файле
npm run dev            # http://localhost:5173
```

## Команды

| Команда | Что делает |
|---|---|
| `npm run build` | проверка типов и прод-сборка в `dist/` |
| `npm run preview` | просмотр прод-сборки |
| `npm run typecheck` | проверка типов |
| `npm run lint` | ESLint, включая границы слоёв |
| `npm run test` | тесты на встроенном раннере Node |

## Документация

- [AGENTS.md](AGENTS.md) — правила разработки, читать до первой правки
- [docs/PERFORMANCE.md](docs/PERFORMANCE.md) — производительность
- [docs/plans/](docs/plans/) — проектные документы и трекеры
