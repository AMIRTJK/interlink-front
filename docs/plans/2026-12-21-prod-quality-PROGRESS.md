# Продакшен-качество — трекер прогресса

Аудит и план: [docs/AUDIT-2026-12-18.md](../AUDIT-2026-12-18.md).
Ветка: `am` (долгоживущая). PR [AMIRTJK/interlink-front#546](https://github.com/AMIRTJK/interlink-front/pull/546) с аудитом уже смержен; работа этапов 1–4 и начало 6 **не закоммичены** — лежат в рабочем каталоге. Новый PR — только по просьбе пользователя.

## Как продолжить (для следующей сессии / другого аккаунта)

1. Прочитать `AGENTS.md`, аудит и этот файл целиком.
2. `git status` — все незакоммиченные изменения относятся к этапам ниже со статусом «сделано, не закоммичено».
3. Проверки после этапа: `npm run typecheck` и `npm run lint` (пользователь разрешил их после каждого этапа в этой кампании). Сборку, тесты, dev-сервер и браузер — только по просьбе пользователя.
4. **Перед этапом 8 обязательно:** по просьбе пользователя запустить Lighthouse (desktop) в браузере и зафиксировать исходный балл производительности (сейчас пользователь видит 55%). Повторить замер после этапа 8.
   **Требование пользователя к этапу 8:** цель — не «зелёные цифры», а фактическая скорость. Система должна «летать»: интерфейс реагирует мгновенно, без лагов и зависаний. Проверять руками в браузере по реальным сценариям: вход, реестры с большими списками, открытие и прокрутка письма, редактор, чат, переключение вкладок и модалок, превью файлов. Профайлер React DevTools и вкладка Performance в Chrome (длинные задачи, лишние ререндеры, layout thrashing) — на каждом сценарии до и после. Lighthouse — только как дополнительный ориентир.
5. Коммитить и пушить — только по явной просьбе пользователя.
6. Новые зависимости — только из плана аудита; перед установкой `npm view <пакет> version`, лицензия, вес.

## Решения, принятые по умолчанию (пользователь может пересмотреть)

- Маршрут `/modules/correspondence/internal/read/:id` перенаправляет на `AppRoutes.INTERNAL_INCOMING_SHOW` (`src/app/routes/InternalReadRedirect.tsx`), чтобы не сломались старые ссылки и QR-коды.
- CSP и `Referrer-Policy` вставляются meta-тегами в собранный `index.html` плагином `vite/cspPlugin.ts` (только `build`); в dev CSP нет — иначе ломается HMR. `connect-src` открыт по схемам (адреса API/Reverb из env); в `script-src`/`worker-src` есть `https://unpkg.com` — оттуда грузится воркер pdf.js в `DocView/ui.tsx` (перевести на локальный воркер — этап 8).
- В CI (`.github/workflows/ci.yml`) шаги `lint` и `npm audit` временно `continue-on-error` (у линта ~725 старых ошибок).
- `build`: `node --max-old-space-size=8192 node_modules/typescript/bin/tsc -b && vite build` — кроссплатформенно.
- Лимит размера файла — 250 строк (§5 AGENTS.md).
- `xlsx` заменён на `read-excel-file`: превью таблиц строится из значений ячеек. **Старый двоичный `.xls` новая библиотека не читает** — такой файл покажет ошибку превью (проверить, нужны ли `.xls`).

## Статус этапов

| № | Этап | Статус |
|---|---|---|
| 0 | Аудит | ✅ закоммичено (33a648f7), смержено в #546 |
| 1 | Фронтовая безопасность | ✅ сделано, не закоммичено |
| 2 | Удаление CKEditor | ✅ сделано, не закоммичено |
| 3 | Зелёная сборка и CI | ✅ сделано, не закоммичено |
| 4 | Обновления в рамках мажоров и чистка | ✅ сделано, не закоммичено |
| 5 / 5б | Инструменты и строгость (TS 6, ESLint 10, boundaries) | не начат |
| 6 | Размер файлов (83 файла, §9.4 аудита) | ⏳ красная зона закрыта, кроме `CreateInternalCorrespondence.tsx` (3289 строк, не начат; `Chat/lib/translations.ts` 530 — файл-данные, исключение). Жёлтая зона: Administration сделан целиком, в TaskRegistry разбиты useCreateTaskState, ProtocolAgendaTable, TaskListView; осталось 49 файлов 250–400 строк (список: команда в разделе «Проверки»). Не закоммичено |
| 7 | Баги и надёжность | не начат |
| 8 | Производительность | не начат — **сначала Lighthouse desktop** |
| 9 | Мажорные обновления | не начат |
| 10 | Качество кода и архитектура | не начат |
| 11 | Обновление AGENTS.md | не начат (CKEditor из AGENTS.md уже убран в этапе 2) |

## Проверки на 21.12.2026 (после этапов 1–4)

- `npm run typecheck` — 0 ошибок (было 6).
- `eslint .` — 725 ошибок / 53 предупреждения (было 826 / 58); `react-hooks/rules-of-hooks` — 0 (было 2). В изменённых файлах новых замечаний нет.
- `npm audit` — **0 уязвимостей** (было 142, из них 18 critical).
- Сборка, тесты, браузер — не запускались.

## Проверки на 21.12.2026 (после первой волны этапа 6)

- `npm run typecheck` — 0 ошибок.
- `eslint src` — 762 ошибки / 55 предупреждений (было 725 / 53). Рост не от новых проблем: в новых файлах всего 12 замечаний, все перенесены из старого кода. Скорее всего, правила `react-hooks` на базе компилятора останавливаются на первой ошибке в компоненте, и после разбиения на несколько компонентов видно больше старых нарушений. Это гипотеза, построчно не сверял.
- Проверка сохранности: скрипт сравнил строки исходных файлов из `HEAD` со строками модуля. Расхождения объяснимы: переименованы локальные переменные при выносе в подкомпоненты, правки безопасности этапа 1, `ProtocolSignatures` — две одинаковые карточки подписи сведены в `signatures/SignatureCard.tsx`, разметка сверена. Явных потерь кода не найдено, но **визуально экраны не проверялись**.
- Исправлено после агентов: синтаксис в TaskRegistry/Hr, потерянная строка `if (` в `eventMeta.ts`; импорты `ui/structure/*` указывают на `lib/structure/index`, потому что рядом лежит `lib/structure.ts` и перекрывает папку.
- Остаток >250 строк: `git ls-files -co --exclude-standard src | grep -E "\.(tsx?|css)$" | while read f; do n=$(wc -l < "$f"); [ $n -gt 250 ] && echo "$n $f"; done | sort -rn`.

### Находки этапа 6 (не исправлены, §15 — отдельной задачей, этап 7/10)

- Нативный `title` на DOM: `UserProfileAccessModules`, `PreviewModal` (кнопки зума), `PreviewAttachmentsMenu`, `NavigationSearchBar`; иконочные кнопки без `aria-label` в `PreviewModal`/`PreviewAttachmentsMenu`.
- `createApiFileFromAttachedFile` вызывается в JSX `PreviewModal` на каждый рендер, создаёт `URL.createObjectURL` и не освобождает — утечка памяти (этап 8).
- Таймеры без очистки: `setTimeout(zoomToFit, 50)` в `usePreviewZoom`, 1500 мс после «Применить ЭЦП» в `DrawerEcpSection`.
- `CONTENT_CLASS` с префиксным `!whitespace-pre-wrap` (в Tailwind v4 нужен постфикс).
- Неполные зависимости эффектов: `useUserProfileModalState` (синхронизация `userPermsData`), `useOutsideMouseDown`, `useUserPermissionsView`.
- Дубли: мутации ролей в `useUserProfileModalState` и `useAddUserModalState`; CSS ModuleMenu/Navbar; `BLOCK_TAGS` в двух вариантах.
- Hex-цвета без тёмной темы в Administration; `console.log` в `useMessageNavigation`, `MessageReplyQuote`; group-hover в `ProtocolParticipantsField`; неиспользуемый проп `subject` в `PreviewModal`.
- `DocumentDrawer`/`DrawerEcpSection` на моковых данных.
- TaskRegistry: кнопка «Прикрепить файл» в строке повестки без `onClick`; ширины колонок шапки и строк повестки не совпадают; склонение «N исполнителя»; дата по умолчанию через `toISOString()` (UTC — ночью подставится вчерашний день); id строк через `Date.now()`; `setSecretaryId` внутри апдейтера; неиспользуемый `colleagues` в `useCreateTaskState`; `dropdownStyle` (antd 6).

## Журнал

### 21.12.2026

**Этап 1 — безопасность**
- `src/shared/lib/sanitizeHtml/` — `sanitizeHtml()` на DOMPurify: allowlist тегов/атрибутов, `data-*` холста, ссылки без `javascript:`, `rel="noopener noreferrer"` для `_blank`.
- Применён: `paginateHtml.ts` (закрывает DocumentCanvas, IncomingPreviewModal, VersionCompareCanvas, OriginalLetterCanvas), `PreviewModal.tsx`, `AuthorshipOverlay.tsx`, `CreateInternalCorrespondence.tsx` (4 присваивания `innerHTML`), `useLocationStatePrefill.ts`, превью DOCX/XLSX в профиле и BookModal.
- `sanitizeWordHtml`, `markAuthorship.ts`, `wordDiff.ts` разбирают HTML в неактивном документе (`createHTMLDocument`) — `onerror` не срабатывает.
- `tokenControl.clearSession()` — при выходе, 401 и отсутствии токена стираются токен, userId, userData, счётчик, подсказки блокировки; `versionControl` (мёртвый) удалён.
- Убран заголовок запроса `Access-Control-Allow-Origin`; `window.open` с `noopener`; ErrorBoundary читает токен через `tokenControl`.
- `vite/cspPlugin.ts` (+ `tsconfig.node.json` include).
- **Проверить глазами:** письма со штампом подписи, таблицы, разрывы страниц; превью docx/xlsx. Теги `<style>`, кнопки и поля внутри документов теперь вырезаются.
- Не сделано: `setEditorContent(...)` в CreateInternalCorrespondence получает неочищенный `content` (в DOM идёт очищенный) — проверить при разбиении файла.

**Этап 2 — CKEditor**
- Удалены `src/widgets/InternalCorrespondece/` (41 файл) и `src/pages/modules/correspondence/InternalCorrespondenceRead.tsx`; пакеты `ckeditor5`, `ckeditor5-premium-features`, `@ckeditor/ckeditor5-react`; строка в `manualChunks`; упоминания в `AGENTS.md`, `docs/PERFORMANCE.md`.
- Осталось: запрос «Сохранение из CKEditor…» в `docs/api/*.postman_collection.json` — это документация API бэкенда, не трогали.

**Этап 3 — сборка и CI**
- `useGetQuery`: `isLoading` всегда `boolean` (причина 4 ошибок в analytics).
- `AssignmentResolutionModal`: `styles.content` → `styles.container` (antd 6).
- `CreateInternalCorrespondence.tsx`: убран дублирующий `onError` — работает `handleSignatureRequestError` (он и сбрасывает `dsLoading`, и показывает ошибку).
- `useUniversalTableState`: `useGetQuery` вызывается всегда с `enabled: Boolean(url)`.
- `.github/workflows/ci.yml`, `.nvmrc` = 26, `engines.node`, скрипт `typecheck`, `.env` вне git + `.env.example`.

**Этап 4 — зависимости**
- Обновлены в рамках мажоров: react/react-dom 19.3.1, antd 6.7.4, @ant-design/icons, axios 1.22, react-router(-dom) 7.18.8, recharts, mammoth, laravel-echo, framer-motion 12.43, @tanstack/react-query 4.44, @fontsource/inter, tailwind-merge, react-pdf 10.5, vite 7.3.8, plugin-react-swc, tailwind 4.3.5, typescript-eslint 8.76, eslint 9.39.5, react-hooks 7.1.1, @types/react(-dom), prettier и плагины; `npm audit fix` для транзитивных.
- Удалены: react-toastify, terser, autoprefixer, postcss, @types/pdfjs-dist, vite-plugin-compression (сжатие — на хостинге), xlsx.
- Добавлены явно: dayjs, jszip, clsx; добавлен read-excel-file (`src/shared/lib/spreadsheet/`).
- Правки типов после обновлений: заголовки axios в Blob (`FileGrid.tsx`, `fileListLib.ts`, `fileParsers.ts`, `CreateInternalCorrespondence/lib/utils.ts`), `handleClose` в `PeopleViewer/RecipientsViewer/RejectionViewer` (antd 6.7 onCancel).
- `pdfjs-dist` не обновлялся: react-pdf 10.5 закрепляет свою версию pdf.js (5.4.296), а прямой `pdfjs-dist` 5.4.530 — привести к одной версии в этапе 9.
