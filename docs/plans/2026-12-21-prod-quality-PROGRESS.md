# Продакшен-качество — трекер прогресса

Аудит и план: [docs/AUDIT-2026-12-18.md](../AUDIT-2026-12-18.md).
Ветка: `am` (долгоживущая). PR [AMIRTJK/interlink-front#546](https://github.com/AMIRTJK/interlink-front/pull/546) с аудитом уже смержен; этапы 1–4 и первая половина 6 закоммичены в 2f206fa9, завершение этапа 6 — отдельным коммитом и PR. Новый PR — только по просьбе пользователя.

## Как продолжить (для следующей сессии / другого аккаунта)

1. Прочитать `AGENTS.md`, аудит и этот файл целиком.
2. `git status` и `git log` — что уже закоммичено, что лежит в рабочем каталоге.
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
| 1 | Фронтовая безопасность | ✅ закоммичено (2f206fa9) |
| 2 | Удаление CKEditor | ✅ закоммичено (2f206fa9) |
| 3 | Зелёная сборка и CI | ✅ закоммичено (2f206fa9) |
| 4 | Обновления в рамках мажоров и чистка | ✅ закоммичено (2f206fa9) |
| 5 / 5б | Инструменты и строгость (TS 6, ESLint 10, boundaries) | не начат |
| 6 | Размер файлов (83 файла, §9.4 аудита) | ✅ сделано (вторая волна — 6 параллельных агентов, 21.12). Больше 250 строк остались только файлы-данные (`translations.ts`, `entities/hr/model.ts`, `api-routes.ts`, `CIC/lib/constants.ts`, `shared/config/theme.ts`, `app/styles/theme.css` — последние два читают тесты в `tests/`) и два файла на пороге: `Chat/lib/useChatData.ts` 258, `CIC/.../screen/ComposeDetailsForm.tsx` 251 |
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

## Проверки на 21.12.2026 (после второй волны этапа 6)

- `npm run typecheck` — 0 ошибок.
- `eslint src` — 762 ошибки (как после первой волны) / 76 предупреждений (было 55). Прирост — `react-hooks/exhaustive-deps`: сеттеры и ref'ы, переданные в вынесенные хуки параметрами, линтер не считает стабильными. Поведение не меняется.
- Проверка сохранности: скрипт сравнил строки 54 изменённых файлов из `HEAD` с изменёнными + 127 новыми файлами. 85 «пропавших» строк разобраны: добавленный `export` у вынесенного, переименования при выносе (`toggleUser`→`onToggle`, `handleDownload`→`downloadAttachment`, `data.x`→параметр), снятые IIFE, `useMemo`-обёртки над вынесенными чистыми функциями, 5 копий блокировки скролла в Hr-модалках сведены в 2 хука (побайтно одинаковые тела). `CreateInternalCorrespondence.tsx` (3289 → 61 строка + 37 хуков в `compose/` и 14 компонентов в `screen/`) собран скриптом из диапазонов строк HEAD: в теле компонента 0 расхождений.
- Найдено и исправлено после агентов: в `Chat/api/chatRealtimeEvents.ts` у `EVENTS` не было `export` (белый экран в dev).
- Визуально экраны не проверялись — проверка пользователем: создание/подписание письма, чат, просмотр входящего, Hr, реестры, календарь, профиль.

### Находки второй волны (не исправлены, §15)

- **Вероятные баги:** `CreateRoleModal` проверяет `createRoleM.isPending` (в Query v4 у мутации `isLoading`) — кнопка может не блокироваться при отправке; `EditOrgModal.onSave` не передаёт `curatorId`; в CIC тело запроса сохранения собирается дважды, во втором (`signaturesConfirm.onSuccess`) нет `folder_id`/`system_folder`; хардкод даты и серийного номера в предпросмотре ЭЦП (`03.02.2026`, `SN-2026-…`); `useStaffing` — `organization_id: 1`.
- **CIC:** `setEditorContent` получает неочищенный content в `compose/useCompareCanvasSync.ts` (2 места), `useVersionSwitching.ts`, `useVersionAutoload.ts`; `UserDropdown` создаётся в рендере (перемонтирование); мёртвое состояние (`showIncomingSearch`, `selectedAuthorId`, `filteredVersions`, `setFolder`…); нечестные deps автозагрузки версии; глубокий импорт из `InternalCorrespondenceIncomingView/lib`.
- **Производительность (этап 8):** `pdfjs-dist` и `mammoth` в BookModal подключены статически; `console.log` в рендере `MessageList`; N+1 запросов `GET_USERS` по ролям в `useRoleUserCounts` (прямой `_axios`).
- **§11:** нативный `title` (Chat, Avatar, AssignmentTextCard, PreviewPageSheet, EventParticipantsSelect, DocumentListItem, EmployeePicker); кнопки без `aria-label`; акцент `blue-*`/`indigo-*`/hex (AssignmentResolutionModal, AnalyticsCharts, OrgTree, tasksTable `#0037AF`, CreateRoleHeader); глобальные `.text-white`/`.header` в `base.css`.
- **Архитектура/дубли:** хардкод путей вместо `AppRoutes` (AppRouter, `useIncomingViewState`, `useDraftMutations`); `getInitials` ×3, `ATOMIC` ×2, `ME` ×2, события Reverb ×2; `useChatRealtime` и `useGlobalChatRealtime` подписываются на одни каналы; `features/Calendar` импортирует из `widgets`; `alert()` и `setTimeout(onRefresh)` в DrawerActionsModal; `key` по индексу.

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
