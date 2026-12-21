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
| 5 / 5б | Инструменты и строгость (TS 6, ESLint 10, boundaries) | ✅ 5 сделан (см. журнал 21.12, этап 5); prettier/stylelint — ждёт решения пользователя; 5б не начат |
| 6 | Размер файлов (83 файла, §9.4 аудита) | ✅ смержено (PR #548) (вторая волна — 6 параллельных агентов, 21.12). Больше 250 строк остались только файлы-данные (`translations.ts`, `entities/hr/model.ts`, `api-routes.ts`, `CIC/lib/constants.ts`, `shared/config/theme.ts`, `app/styles/theme.css` — последние два читают тесты в `tests/`) и 4 файла на пороге 255–259 строк (`useChatData.ts`, `useRolesViewState.ts`, `ModernTopBar.tsx`, `ConversationMediaTab.tsx`) |
| 7 | Баги и надёжность | 🟡 основная часть выполнена (В-6, В-8, С-2, С-3 база + зона 3, С-6, С-8, С-13, баги из находок этапа 6/второй волны; `react-hooks/refs` 88→10, `immutability`/`use-memo` → 0). Остаток: С-1 (`zod` — ждёт решения), логирование ошибок (Sentry?), доподключение `validateFile` в Зонах 1–2, остаточные `set-state-in-effect` (53) и `refs` (10) |
| 8 | Производительность | не начат — **сначала Lighthouse desktop** |
| 9 | Мажорные обновления | не начат |
| 10 | Качество кода и архитектура | 🟡 частично выполнен вместе с этапом 7: нативные `title` → `<Tooltip>`, `aria-label`, `AppRoutes`/`ApiRoutes`, тёмные токены Administration/OrgTree/tasksTable/AssignmentResolutionModal, `console.log` → 0, `boundaries/dependencies` 65→40. Бэклог: оставшиеся 40 нарушений FSD, `getInitials` в `shared/lib`, `cn()` (Н-5), `base.css`/дубли CSS `ModuleMenu`/`Navbar`, мёртвые моки `DocumentDrawer` |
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

**Этапы 5 + 7 + часть 10 — ревью, доделка и финальная сверка (21.12)**
- Все 3 зоны проверены и доделаны тремя параллельными субагентами поверх незакоммиченных правок прерванной сессии.
- **Проверки после завершения:**
  - `npm run typecheck` — **0 ошибок** (TS 6.0.3, оба `tsconfig`).
  - `npx eslint src` — **651 ошибка / 30 предупреждений** (было 832 / 76 после этапа 5 и 804 / 73 на старте продолжения; **−181 ошибка, −46 предупреждений**):
    - `boundaries/dependencies`: 40 (было 65);
    - `react-hooks/refs`: 10 (было 88); `react-hooks/exhaustive-deps`: 30 (было 73); `react-hooks/set-state-in-effect`: 53 (было 69);
    - `@typescript-eslint/no-unused-vars`: 71 (было 91); `@typescript-eslint/no-explicit-any`: 462 (было 468);
    - Сведены до **0**: `no-empty`, `no-useless-assignment`, `prefer-const`, `react-hooks/immutability`, `react-hooks/use-memo`, `no-case-declarations`.
  - Статическая проверка диффа: 0 новых `console.log`, 0 `debugger`, 0 запрещённых тёмных поверхностей `dark:bg/border-(zinc|slate|gray|neutral)-*`.
  - Сборка, тесты и браузер **не запускались** (ручная проверка пользователем).
- **Зона 1 (`CreateInternalCorrespondence`, `InternalCorrespondenceIncomingView`, `AssignmentResolutionModal`):**
  - Закрыто: санитизация `setEditorContent` во всех 5 местах (включая `useLocationStatePrefill`); `UserDropdown` вынесен из рендера; единый `buildDraftPayload` с `folder_id`/`system_folder`; динамические хелперы дат/серийников ЭЦП и чтение `signed_at`/`decided_at`/`cert_serial`/`valid_until` вместо хардкода `03.02.2026`/`SN-2026-...`; утечка `URL.createObjectURL` закрыта во всех 4 местах превью через `useAttachmentPreviewFile` на `useSyncExternalStore`; очистка таймеров/слушателей (`usePreviewZoom`, `DrawerEcpSection`, `useBlurCloseTimer`, `useStampDrag`, `EditorRuler`); Tailwind v4 постфикс `!important` в `CONTENT_CLASS` и `editorSurfaceStyle.ts`; дубль `BLOCK_TAGS`/`ATOMIC`; мёртвое состояние и неиспользуемый `subject`; deps в `useVersionAutoload`; хардкод путей/API → `AppRoutes`/`ApiRoutes`; нативные `title` → `<Tooltip>` и `aria-label`; акценты `AssignmentResolutionModal`/`UserBlock` → `th-accent-*`; `react-hooks/refs` 74→0, `key` по стабильным id; глубокие импорты `IncomingView → CIC` переведены на публичный API.
  - Осталось: 24 `boundaries/dependencies` (вынос общих модулей переписки в `entities/correspondence`), `alert()` в `useWordImport.ts`, мёртвые моки `DocumentDrawer`/`DrawerEcpSection`/`OrgStructureModal` (оставлены экспорты до решения об удалении), 2 `set-state-in-effect` (`usePreviewPagination`, `useActiveVersion`).
- **Зона 2 (`Chat`, `Hr`, `features/Hr`, `Administration`, `TaskRegistry`):**
  - Закрыто: моки В-8 в Administration (`lib/mock.ts` удалён, `EmptyState` / «—» в `UserProfileModal` и `userAdapters`); адаптивные тёмные токены `--adm-*` в `Administration/theme/tokens.css` (21 файл, включая `CreateRoleHeader`) и токены `th-*` в `OrgTree*`; дубль `SET_USER_ROLES` вынесен в `useSetUserRolesMutation`; `useVoicePlayer` переведён на `AbortController`, добавлена очистка таймеров в `useMessageNavigation`, `useRolesViewState`, `useOrderForm`, `PositionRow`, `useEmployeeFormModalState`; дубль подписок `useChatRealtime`/`useGlobalChatRealtime` закрыт через `chatScreenRealtime` (включая `handleTopicEvent`); удалены `console.log`, внешние ссылки Unsplash/pravatar (С-8), дубль `ME`; `useStaffing` использует `structure?.organization_id`, `EditOrgModal.onSave` передаёт `curatorId`, `HrHeader` переведён на `AppRoutes`; в `TaskRegistry` выровнены колонки повестки, удалена мёртвая кнопка прикрепления без `onClick`, локальная дата (`toLocalDateInput`), склонение (`formatAssigneesCount`), монотонный id вместо `Date.now()`, `setSecretaryId` вынесен из апдейтера, убран `colleagues`, `dropdownStyle` → `styles.popup.root` (antd 6), починен `group-hover` в `ProtocolParticipantsField`; нативные `title` → `<Tooltip>` и `aria-label` по всей зоне (включая `features/Hr`).
  - Уточнение: `createRoleM.isPending` в `@tanstack/react-query@4.44.0` уже поддерживается в рантайме и типах (синоним `isLoading`, который помечен `@deprecated`), поэтому `isPending` оставлен.
  - Осталось: N+1 в `useRoleUserCounts` (этап 8 / нужен бэк), заглушки `onSave={() => {}}` в `StaffingModals.tsx` для `EditOrgModal`/`AddDeptModal`/`EditDeptModal` (нет мутаций обновления в `useStaffing`), дубль `getInitials` ×3 (вынос в `shared/lib`), остаточные `set-state-in-effect` (27) и `refs` (8).
- **Зона 3 (`app`, `pages`, `shared`, `entities`, `features`, остальные `widgets`):**
  - Закрыто: **В-6** `ErrorBoundary` (токен через `tokenControl`, `resetKey`, `BlockErrorFallback`, `RouteOutlet`) на всех раскладках (`MainLayout`, `ProfileLayout`, `CorrespondencePage`) и тяжёлых блоках (`ChatModulePage`, `CreateCorrespondencePage`, `ShowCorrespondencePage`, `Analytics`, `AnalyticsTab`, `FilesAnalytics`, `FilePreviewModal`, `SearchPreviewPanel`, `DocView`, `BookModal`); **С-2** `httpErrorMessage.ts` с картой HTTP-статусов, исправлен приоритет `messages.error` и `suppressErrorToast` в `useMutationQuery`/`http.ts`, безопасный ретрай GET и `refetchOnReconnect` в `queryClient.ts`, `OfflineBanner` на `onlineManager` в `App.tsx`; **С-3** создан единый `validateFile` в `@shared/lib` и подключён в `useProfileAvatarUpload`, `useFileUpload`, `useResolutionAttachments`; **С-6** очистка таймеров в `useResolutionAttachments`, `RegistryLayout`, `PersonalTasksRegistry` и замена `alert()`/`setTimeout(onRefresh)` в `DrawerActionsModal`; разрыв `shared → widgets` в `SmartSearchModal` через ленивый `<PdfPreview>` в `@shared/ui` (плюс убран статический `pdfjs` из `DocView/ui.tsx`); перенос `useDesignSettings` (`widgets/layout` → `shared/lib/hooks`), `useAnalytics` (`shared` → `features/Analytics/model`), `useCalendarEvents`/`useCalendarView` (`shared` → `widgets/Calendar/lib`), `entities/correspondence/letterType`; `PasswordField` (`autoComplete="current-password"`), нативные `title` → `<Tooltip>` и `aria-label`, `AvatarPreviewControls` переиспользован в `UserAvatar`; хардкод путей → `AppRoutes` (добавлен `AppRoutes.PROFILE_FILES`); акценты `tasksTable`/`AnalyticsCharts`/`FilesVolumeChart`/`HeaderExecutionModal`/`ResolutionFileList`; удалены `console.log` и заглушка `formatDatesInObject`; индексные `key` → стабильные.
  - Осталось: подключить `validateFile` в 11 точках загрузки Зон 1–2 (`AttachmentsField`/`useLetterDraftState`, `ToolbarPageGroup`, `PhotoUploadField`, `PassportSide`, `OrderExecutorCard`, `StaffingHeaderCard`, `CreateGroupModal`, `MessageComposer`, `ModernComposer`, `ReliefComposer`, `TaskAttachmentsDropzone`); 15 `boundaries/dependencies` в Зоне 3; `cn()` (Н-5), `.text-white`/`.header` в `base.css`, дубли CSS `ModuleMenu`/`Navbar` (требуют визуальной проверки); мёртвая папка `src/shared/lib/utils/`; остаточные 23 `set-state-in-effect` и 2 `refs` (`WatchHands.tsx`).
- **Что дальше:**
  1. Закоммитить, запушить в `am` и создать PR (по запросу пользователя).
  2. Этап 10 (остаток): 40 `boundaries/dependencies` (вынос общих модулей в `entities/correspondence` и `shared`), подключение `validateFile` в Зонах 1–2, `getInitials` в `shared/lib`, остаток `react-hooks`.
  3. Этап 8 (производительность) — **только после замера Lighthouse desktop** по просьбе пользователя.
  4. Этап 9 (мажоры), этап 11 (`AGENTS.md`).
  5. Открытые решения пользователя: prettier/stylelint (подключить или удалить), `zod` 4.6.7 для С-1, сервис логирования ошибок (Sentry?), фоновое видео входа, нужны ли `.xls`.

**Состояние на момент остановки (21.12, лимит 97% — продолжить на другом аккаунте)**
- Все 3 агента этапов 7/10 **остановлены вручную посреди работы, итоговых отчётов нет**. Их правки лежат в рабочем каталоге вместе с этапом 5: `git status` — 193 файла (CIC 43, Chat 28, TaskRegistry 14, IncomingView 14, Hr 14, Administration 13, layout 10, NewRegistry 10, shared/ui 10, Profile 9, прочие по 1–3; плюс package.json, package-lock.json, tsconfig.json, eslint.config.js, eslint/aliasResolver.cjs).
- `npm run typecheck` после остановки — **0 ошибок**. Lint после остановки не запускался.
- Последние действия агентов: зона 1 — расставляла `aria-label` на кнопках; зона 2 — проверяла MultiRolePicker, RoleDrawerMembers, ThreadPanel, MessageMeta, ReliefCounters, UserProfileAccessModules; зона 3 — переходила к AnalyticsCharts. Пример завершённой правки зоны 2: `Chat/api/chatRealtimeEvents.ts` — счётчик `chatScreenRealtime`, чтобы глобальный слушатель не дублировал инвалидации, пока открыт экран чата.
- **Что сделать следующей сессии:**
  1. Прочитать `git diff` по зонам (список задач каждой зоны — выше, «Этапы 7 + 10 — запущены 3 агента», и брифы: пункты находок этапа 6 и второй волны). Сверить, что из списка находок уже исправлено, отметить в трекере.
  2. Проверить незавершённые правки на половинчатость (например, `aria-label` поставлен не везде, хук подключён не во всех местах), `npm run typecheck`, `npx eslint src` (было 832/76).
  3. Доделать оставшиеся пункты зон, затем этап 10 (65 нарушений FSD), этап 9, этап 11; этап 8 — только после Lighthouse по просьбе пользователя.
  4. Коммит/PR — только по просьбе пользователя. Ветка `am` (PR #548 уже смержен в `main`, `am` = `main` + незакоммиченное).
- Открытые решения пользователя: prettier/stylelint (подключить или удалить), zod 4.6.7 для С-1 (установка), сервис логирования ошибок (Sentry?), фоновое видео входа, нужны ли `.xls`.

**Этап 5 — инструменты (21.12, не закоммичено)**
- Установлены (devDependencies): typescript 6.0.3, eslint 10.17.0, @eslint/js 10.0.1, globals 17.15.0, eslint-plugin-react-refresh 0.5.8, eslint-plugin-boundaries 7.4.5 (MIT). Проверены `npm view`; typescript-eslint 8.76 требует TS <6.1 — поэтому не 7.x.
- `tsconfig.json`: `moduleResolution: bundler`, `paths` от `./src/...` без `baseUrl` (устарел в TS 6), `types: ["vite/client"]`.
- `eslint.config.js`: правило `boundaries/dependencies` — импорт только вниз по слоям FSD, между модулями одного слоя запрещён; алиасы резолвит свой `eslint/aliasResolver.cjs` (без пакета eslint-import-resolver-typescript). Из линта исключены дизайн-песочницы §18.5.
- Проверки: `npm run typecheck` — 0 ошибок (TS 6.0.3). `eslint src` — 832 ошибки / 76 предупреждений: +65 `boundaries/dependencies` (старые нарушения FSD, теперь видны — бэклог этапа 10; список: `npx eslint src --rule ...` или фильтр по правилу) и +7 `no-useless-assignment` (новое правило ESLint 10). Остальные правила без изменений.
- Главные узлы нарушений FSD: взаимные импорты `CreateInternalCorrespondence` ↔ `InternalCorrespondenceIncomingView` (~30), `features/Profile` → `widgets/layout`, `shared/lib/hooks` → `features`/`widgets` (useAnalytics, useCalendarEvents, useCalendarView), `NewRegistry` ↔ `RegistryTable`/`CreateInternalCorrespondence`. Лечится выносом общего в `entities`/`shared` — отдельная задача.
- Не сделано: prettier и stylelint (установлены, не подключены) — ждёт решения пользователя.

**Этапы 7 + 10 — запущены 3 агента (Opus 5.5, medium) по непересекающимся зонам**
- Зона 1: CreateInternalCorrespondence, InternalCorrespondenceIncomingView, shared/ui/AssignmentResolutionModal.
- Зона 2: Chat, Hr, features/Hr, Administration (моки В-8 → «Нет данных»), TaskRegistry.
- Зона 3: app, pages, shared, entities, остальные features/widgets: ErrorBoundary по маршрутам (В-6), утечки (С-6), `validateFile` (С-3), хардкод путей, Avatar, DrawerActionsModal, tasksTable CSS.
- Если сессия прервалась до их отчётов: `git status` покажет правки; проверить `npm run typecheck`, `npx eslint src`, просмотреть дифф по зонам. Результаты агентов дописываются ниже.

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
