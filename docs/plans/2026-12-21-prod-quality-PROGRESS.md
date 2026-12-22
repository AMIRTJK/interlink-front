# Продакшен-качество — трекер прогресса

Аудит и план: [docs/AUDIT-2026-12-18.md](../AUDIT-2026-12-18.md).
Ветка: `am` (долгоживущая). Смержены в `main`: #546 (аудит), #547 (этапы 1–4 + первая волна 6), #548 (завершение этапа 6), #549 (этап 5 + первая часть этапов 7 и 10). Новый PR — только по просьбе пользователя.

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
- CSP и `Referrer-Policy` вставляются meta-тегами в собранный `index.html` плагином `vite/cspPlugin.ts` (только `build`); в dev CSP нет — иначе ломается HMR. `connect-src` открыт по схемам (адреса API/Reverb из env); внешних хостов для скриптов, стилей и шрифтов нет, воркер pdf.js локальный.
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
| 5 / 5б | Инструменты и строгость (TS 6, ESLint 10, boundaries) | ✅ 5 смержен в #549 (`b5e83225`); prettier/stylelint удалены. 5б ✅: `any` 434 → 7 (публичные дефолты `useGetQuery`/`useMutationQuery`), `4d16b6e8`; `noUncheckedIndexedAccess` включён |
| 6 | Размер файлов (83 файла, §9.4 аудита) | ✅ смержено (PR #548). Больше 250 строк остались файлы-данные (`translations.ts`, `entities/hr/model.ts`, `api-routes.ts`, `CIC/lib/constants.ts`, `shared/config/theme.ts`, `app/styles/theme.css`) и файлы на пороге 251–259 строк (`useChatData.ts`, `useRolesViewState.ts`, `ModernTopBar.tsx`, `ConversationMediaTab.tsx`, `CreateGroupModal.tsx`, `RegistryLayout.tsx`) |
| 7 | Баги и надёжность | ✅ завершён (PR #549 + завершающий PR этапа 7): В-6, В-8, С-1 (нормализатор `unwrapApiEnvelope` + `parseCurrentUser` без `zod`), С-2, С-3 (`validateFile` во всех точках загрузки), С-5 (**`react-hooks/*` = 0 ошибок / 0 предупреждений**, React Compiler разблокирован), С-6, С-8, С-13. Ждут решения пользователя: установка `zod` 4.6.7 и внешний сервис логирования (Sentry?) |
| 8 | Производительность | ✅ закоммичено (2f702d63), замеры и остаток — в журнале |
| 9 | Мажорные обновления | ⏸ отложен решением пользователя 23.12.2026: после тестировщика, аудита прав и установки у клиентов. Порядок: `lucide-react` → `pdfjs-dist` 6 → React Router 8 → TanStack Query 5 (отдельным коммитом) → `motion` по желанию; после каждого — типы, тесты, сборка, сравнение экранов |
| 10 | Качество кода и архитектура | ✅ выполнен 23.12.2026 вместе с хвостами (`4d16b6e8`) |
| 11 | Обновление AGENTS.md | ✅ выполнен 23.12.2026 (`4d16b6e8`); §18 не менялся. После этапа 9 обновить версии |
| — | Права доступа (отдельная задача) | ⏸ сначала аудит, код не трогать: `docs/plans/2026-12-23-permissions-audit.md` |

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

### 23.12.2026

**Этап 10 — выполнен, `4d16b6e8` (3 параллельных агента + проверка главным)**
- `eslint src`: `boundaries/dependencies` 40 → 0, `no-unused-vars` 63 → 0, `only-export-components` 15 → 0; остались только 434 `no-explicit-any` (этап 5б). `npm run typecheck` — 0 ошибок, `vite build` проходит, стартовый JS+CSS 340 КБ gzip (не изменился). Тесты не запускались, экраны глазами не проверялись.
- Резолвер в `eslint.config.js` декодирует путь: на пути с кириллицей больше нет ложных ошибок.
- Общий код переписки — в `entities/correspondence` (`pagination`, `attachments`, `signatures`, `documentVersions`, `dsStamp`, `relatedDocs`); тип события календаря — `entities/task`; `BookModal` и `MoveToFolderModal` — в `features`; `Navbar` — внутри `layout`; чат подключается к `layout` через `app/providers/ChatConnector`; календарь и заметки в профиль передаёт страница (`profileSlots.ts`).
- Общий `getInitials` в `@shared/lib`. Удалены `DocView`, `tasksTable`, `Tasks`, `ActivityChart`, `CreatePermissionAndRole`, корневые barrel'ы `widgets`/`features`, `shared/lib/utils/`, мёртвые файлы `Login`, неиспользуемые классы `base.css`, скрытая (закомментированная) кнопка отложенной отправки в чате.
- Остаток этапа закрыт в тот же день, см. «Хвосты этапа 10» ниже.
- **Найдено:** из чата нельзя начать звонок — кнопка не вызывала обработчик и до этапа; `ProtectedRoute` не подключён ни к одному маршруту. `tests/base-font-size.test.mjs` читал один файл вместо разнесённого экрана — тест исправлен.

**Хвосты этапа 10, этапы 5б и 11 — выполнено, `4d16b6e8` (7 агентов + проверка главным)**
- Удалено 260 недостижимых файлов (код, стили, картинки): `Hr/Access` (неиспользуемая часть), `ResolutionOfLetter`, `DrawerActionsModal`, `DocumentDrawer` с окнами, `ResolutionCard`, `CreateVisa`, `SelectExecutors`, `FilterRegistry`, `CreateApproval`, `SmartSearchModal` и др. Намеренно оставлены `ProtectedRoute.tsx` и `CreateTaskToggle.tsx`. Удалён пакет `react-pdf`; `npm audit fix` для `es-toolkit` — 0 уязвимостей.
- `cn()` — один, на `clsx` + `tailwind-merge`; внеслойное `.text-white` удалено; общие стили меню — в `layout/ui/menuStyles`; словарь `COMMON_TEXTS` в `@shared/config`.
- **Исправлены баги:** снятие одного сотрудника с должности снимало всех (`useStaffing`, контракт `user_ids` = полный список выведен из кода, на бэкенде не подтверждён); `RecipientSelectModal` терял отмеченных до нового поиска.
- **Проверка:** старая и новая сборки сравнивались в браузере на одинаковых тестовых данных: скриншоты в светлой и тёмной теме, сценарии редактора, письма и чата, состав запросов, нажатия кнопок. Реальный сервер не проверялся. Тесты 79 из 82, три падения — только из-за песочниц из `.gitignore`.

**Исправление найденных ошибок, фильтры в адресе, хвост 5б — выполнено 23.12.2026**
- **Приказы:** вложения отправляются, даты уходят как `ГГГГ-ММ-ДД`, обязательные поля проверяются. «Редактировать» отключено: ручки изменения нет, правка порождала дубль.
- **Письма:** экран не падает без пользователя у подписи и с пустым ФИО; версии сравниваются по частям номера (1.9 раньше 1.10); переход к версии из реестра работает.
- **Мои файлы, виза, реестр, задачи:** верные сообщения массовых действий; виза закрывается только после успешной отправки и уходит на адрес письма; колонки и фильтр дат исходящих; рамка ошибки; размер инициалов.
- **Штатное расписание:** отделы создаются, меняются и удаляются; правка и удаление организаций и должностей отключены до появления ручек.
- **Фильтры в адресе страницы:** файлы, заметки, сотрудники, приказы, штат, доступы, задачи, администрирование, календарь, внешние реестры. «Назад» снова уводит с внешнего реестра.
- **5б:** `noUncheckedIndexedAccess` включён, 0 ошибок. `prettier` и `stylelint` удалены. `zod` и просмотр `.xls` решено не добавлять.
- **Проверка:** типы, сборка, тесты 90 из 93 (три падения — песочницы из `.gitignore`), сравнение экранов и ссылки с фильтрами на тестовых данных. На настоящем сервере не проверялось.
- **Нужно от бэкенда:** изменение приказа; подтвердить поле `attachments[]` при создании приказа; `PUT`/`DELETE` для подорганизаций и должностей штата; `parent_id`, `curator_user_id`, `sub_organization_id` у отделов; вид визы в поручении; подтвердить, что `user_ids` — полный список.
- **Найдено, не исправлено:** внутренние «Архив», «Закреплённые» и «Корзина» запрашиваются со `status=draft`; папка внешней почты вне «Входящих» и «Исходящих» теряет `folder_id` при редиректе; в исходящих внутренних фильтр статуса и вкладка делят один параметр; «Вх. номер» и «Исх. номер» внешних исходящих показывают одно значение.

**Lighthouse Best Practices (desktop, локальный мок)**
- Прямое подключение по `http`: профиль 74, реестр и чат 81, вход 100. Причина — аудит «Uses HTTPS»: запросы на `http://`-адрес API.
- **Решено пользователем 23.12.2026:** прокси не нужен, HTTPS подключат при развёртывании. Пробный замер через прокси дал 100 на 8 экранах из 8. После перехода на HTTPS адрес API, фото и Reverb тоже должны быть `https`/`wss`.

### 22.12.2026

**Этап 8 — выполнен, не закоммичено (5 параллельных агентов + проверка главным)**
- **Находка:** прод-сборка коммита `4ef7508b` не запускалась (белый экран, `Cannot read properties of undefined (reading 'createContext')`): чанки `vendor` и `antd-vendor` импортировали друг друга по кругу. В dev этого не видно. Новая разбивка чанков это исправила. Для замеров «до» `antd` в копии коммита объединён с `vendor`, остальной код исходный.
- **В-4:** Vite 8.4 + `@vitejs/plugin-react` 6 + React Compiler; группы чанков и `sideEffects` в `package.json` (**побочный импорт `import "./x"` не-CSS файла из `src` теперь выбрасывается сборкой**, кроме `main.tsx`); воркер pdf.js, openjpeg и шрифты PDF локальные; из CSP убраны unpkg, googleapis, gstatic, pexels; `pdfjs-dist` закреплён на 5.4.296 (требование `react-pdf` 10.5).
- **В-5:** видео входа 29 МБ → 1,41 МБ + постер 43 КБ; грузится в простое, не грузится при reduced-motion, Save-Data и медленной сети.
- **С-12:** вариативный Inter локально (`app/styles/fonts.css`), `loading`/`decoding`/размеры картинок, сжаты favicon, герб, обложка, инструкция по паспорту.
- **Сценарии:** ленивые окна по всему приложению; чат — набор и наведение не перерисовывают ленту (`valueStore`, `memo`); реестры — `keepPreviousData` и debounce фильтров; кэш `paginateHtml`; ролики календаря только у активной капсулы; один таймер на все отсчёты задач.

Замеры на локальных моках (100 писем, письмо на 16 страниц, 300 сообщений), Chrome, CPU ×4, медиана 3 прогонов:

| Сценарий | LCP, мс | Блокировка потока, мс | Трафик, КБ |
|---|---|---|---|
| Вход | 1312 → 1368 | 633 → 619 | 1141 → 1822 (с видео 1,4 МБ; «до» ролик к концу замера не догрузился) |
| Профиль | 1392 → 1384 | 582 → 347 | 1225 → 437 |
| Реестр | 1496 → 1216 | 2035 → 1996 | 5511 → 5049 (почти всё — ответы мока) |
| Письмо | 1984 → 1724 | 960 → 405 | 1500 → 982 |
| Редактор | 1616 → 1328 | 750 → 368 | 1303 → 783 |
| Чат | 4404 → 3680 | 3628 → 1583 | 1430 → 804 |
| Пользователи | 2108 → 2088 | 1855 → 1244 | 1313 → 657 |

- Худший отклик на ввод: чат 312 → 24 мс (блокировка при наборе 4646 → 0 мс), редактор 48 → 24 мс, вход 128 → 144 мс (в пределах разброса). CLS не изменился: 0, у письма 0,108.
- Стартовый JS 849 → 285 КБ gzip; экран входа целиком ≈855 → ≈344 КБ.
- Lighthouse, мобильный профиль, холодный кэш (2 прогона): вход 62–63 → 86–88, профиль 63–64 → 89, реестр 37–38 → 47; FCP 5,7 → 2,7–3,0 с. Desktop: вход 96 → 100, профиль 100 → 100, реестр 89–95 → 80–98 (разброс).
- **Не улучшилось:** прокрутка реестра на 100 строк (кадр 13–30 мс до и после). Строк много, у каждой бесконечно качается иконка статуса. Пробовали `content-visibility` и анимацию только у видимых строк — стало в 3–4 раза медленнее, откатили. Виртуализацию проверили 23.12, см. дополнение ниже.

Проверки: `typecheck` — в нашей части 0 ошибок, 2 ошибки в `DesktopMode/train/lib/drag.ts` (незакоммиченная работа соседней сессии), **из-за них `npm run build` остановится на `tsc -b`**; `vite build` проходит. `eslint src` — 571 (было 575), из них 4 в `DesktopMode/train/gl/renderer.ts` той же сессии. Тесты 78 из 82: 2 падали и до этапа (`base-font-size`; `Hr/Orders/lib.ts:127`), 2 — только из-за локальных песочниц в `.gitignore`. Все маршруты открыты в браузере, 11 ленивых окон открыты кликом, PDF на 30 страниц — ошибок консоли нет.

**Ждёт решения пользователя**

**Решено пользователем 22.12.2026: пока не трогать**
- Кнопка «Тестовые логины» со списком телефонов остаётся в прод-сборке, внешние адреса (погода open-meteo в календаре, демо-файлы в `BookModal`) остаются как есть. Сначала портал разворачивают и тестируют у себя, установка у клиентов пока не планируется. Вернуться к этому перед установкой у клиентов.

**Находки (не чинили)**
- Резолвер в `eslint.config.js` не декодирует URL: на пути с кириллицей `npm run lint` даёт ~1560 ложных ошибок `Resolve error`. Нужен `decodeURIComponent(...)`; цифра 571 получена с ним.
- `useStaffing.handleUnassignEmployee` шлёт пустой `user_ids` и снимает всех; `RecipientSelectModal.handleSave` теряет получателей, отмеченных до нового поиска.
- Редактор: `useEditorCore`/`paginateEditorDom` синхронно считают на каждый ввод. Realtime-события чата перечитывают все страницы ленты.
- Реестр при открытии запрашивает по 100 писем сразу для нескольких вкладок ради счётчиков.
- Бэкенду: `users_count` в списке ролей, счётчики файлов, доступы вместе со списком. Серверу клиента: gzip/brotli и долгий кэш `/assets`.
- Мёртвый код: `DocView`, `tasksTable`, `DocumentDrawer`, `OrgStructureModal`, `DSStampAppendix`, `ActivityChart`, `Login/lib.tsx`, `Login.css`, `LoginAltActions.tsx`.
- `docs/PERFORMANCE.md` (§10.2 и таблица) и `PERFORMANCE-OPTIMIZATION-PROGRESS.md` (P1-T4, P1-T5, P3-T1, P3-T3) описывают уже выполненное.

**Дополнение 23.12.2026 — реестр и CSP**
- `@tanstack/react-virtual` поставили (с согласия пользователя), измерили в реестре на 100 писем и **удалили**: элементов на странице 8 900 → 1 800–2 800, но кадр прокрутки стал вдвое дольше (12–15 → 21–25 мс), строки создаются прямо во время прокрутки. Для других списков сначала мерить.
- Вместо неё — `NewRegistry/ui/registryLayout/DocumentRows.tsx` + `useProgressiveCount.ts`: первые 24 письма сразу, остальные порциями, место под них занято заранее (возврат из письма сохраняет прокрутку). Замер без посторонней нагрузки, CPU ×4: первая строка 2,9–3,2 → 2,2–2,6 с, самое долгое зависание ~1000 → ~350 мс. Суммарная блокировка и прокрутка не изменились; весь список целиком дорисовывается позже: ~0,9 → 1,0–1,4 с (при CPU ×4 3,3 → 3,7–6,7 с). `useDeferredValue` не подошёл: на загруженном ПК конец списка появлялся через ~10 с.
- **CSP:** `img-src` разрешал только `https:`, и в прод-сборке фото с сервера по `http` блокировались, вместо них показывалась стандартная картинка (ошибка с этапа 1, в dev не видна). Добавлен `http:`. Проверено на моках, на реальном сервере — нет.
- Lighthouse пользователя, `/profile`, desktop, реальный сервер: `npm run dev` 63 (LCP 35,4 с — dev отдаёт ~35 МБ несжатого кода), прод-сборка 94 (LCP 1,6 с). **Балл смотреть только на `npm run build` + `npx vite preview --port 5173`.**
- Ошибки соседней сессии в `drag.ts` и `renderer.ts` исправлены ею, `tsc -b` проходит.

### 21.12.2026

**Завершение этапа 7 — `react-hooks` = 0, `validateFile` везде, нормализатор API и ключи С-13 (21.12, 4 параллельных агента)**
- **Проверки после завершения (весь проект):**
  - `npm run typecheck` — **0 ошибок** (TS 6.0.3, `tsconfig.json` и `tsconfig.node.json`).
  - `npx eslint src` — **575 ошибок / 0 предупреждений** (было 651 / 30 после #549 и 832 / 76 после этапа 5):
    - **Все правила `react-hooks/*` = 0 ошибок и 0 предупреждений** (`set-state-in-effect`: 53→0, `refs`: 10→0, `exhaustive-deps`: 30→0; `immutability`/`use-memo`/`rules-of-hooks` = 0). Блокер для подключения **React Compiler** (этап 8) полностью снят.
    - Осталось ровно 4 правила во всём `src/`: `@typescript-eslint/no-explicit-any` (451), `@typescript-eslint/no-unused-vars` (69), `boundaries/dependencies` (40), `react-refresh/only-export-components` (15).
  - Статическая проверка диффа (90 файлов): 0 добавленных `eslint-disable` (3 старых удалены), 0 `console.log`, 0 `debugger`, 0 запрещённых серых тёмных поверхностей.
  - Сборка, тесты и браузер **не запускались** — проверить руками ключевые экраны: модалки/дроверы Administration, Hr (Access, Orders, Staffing, форма сотрудника), чат (отправка вложений, превью ссылок, оптимистичные сообщения, AI-панель), превью/версии/импорт Word в CIC, профиль (файлы/превью, часы DesktopMode, выбор исполнителей, виза), календарь (погода/SkyVideo/сетка), реестры (`NewRegistry`, `RegistryTable`, `PersonalTasksRegistry`, `RegistrySidebar`), `AuthWelcome`, `BookModal`.
- **Что сделано по 4 зонам (90 файлов, из них 3 новых):**
  - **Агент A (`Administration`, `Chat`, `TaskRegistry` — 18 файлов):**
    - С-5: убраны все 14 `set-state-in-effect` и 1 `exhaustive-deps` (`useCreateRoleModalState`, `useRoleDrawerState`, `useRolesViewState`, `useUserDrawerState`, `useUserProfileModalState`, `useUsersViewState`, `useLinkPreview`, `useContactsWithThreadUnread`, `useFloatingChatDate`, `useOptimisticMessages`, `AIPanel`).
    - С-3: вынесен общий хук `Chat/lib/useComposerFileUpload.ts` и константы лимитов (20 МБ вложения / 5 МБ аватар); подключены `validateFile`/`filterValidFiles` + `toast.error` в `CreateGroupModal`, `MessageComposer`, `ModernComposer`, `ReliefComposer`, `TaskAttachmentsDropzone`.
  - **Агент B (`features/Hr`, `widgets/Hr`, `CreateInternalCorrespondence` — 26 файлов):**
    - С-5: убраны все 15 `set-state-in-effect`, 8 `refs` и 4 `exhaustive-deps` (`CustomDatePicker`, `SetRoles`, `useEmployeeFormModalState`, `useRolePermissionsSidebarState`, `useRolesTabState`, `useUserPermissionsSidebarState`, `useUserProfileModalState`, `OrderExecutorCard`, `OrderRequisitesCard`, `Staffing/lib.ts`, `useActiveVersion`, `useLocationStatePrefill`, `useSavedDocumentPrefill`, `usePreviewPagination` + вынос `extractPreviewStamp.ts`).
    - С-3: подключены `validateFile`/`filterValidFiles` в `PhotoUploadField`, `PassportSide`, `OrderExecutorCard`/`useOrderForm`, `Staffing/ui` + `StaffingHeaderCard`, `useLetterDraftState`, `ToolbarPageGroup`/`useWordImport`; все 4 нативных `alert()` в `useWordImport.ts` заменены на `toast.error()`.
  - **Агент C (`features/{Profile,SelectExecutors,visa-form,CreateVisa,Login,ResolutionCard}`, `shared` — 25 файлов):**
    - С-5: убраны все 10 `set-state-in-effect`, 2 `refs` (`WatchHands`/`useClockHands`/`ClockBg`) и 18 `exhaustive-deps` (`usePointerActivity`, `FilesHeaderSearch`, `FolderActionsModal`, `MoveToFolderModal`, `useFilePreview`, `useFilesData`, `useFilesSelection`, `useSelectExecutorsState`, `useVisaFormState`, `useCurrentUser`, `FilterDate`, `FilterInput`, `FilterSelect`, `useUniversalTableState`, `SelectField`).
    - С-1 (без `zod`): создан `src/shared/api/unwrapApiEnvelope.ts` (обрабатывает `{ success, message, data }`, `{ data }` без `success`, прямые объекты/массивы и `204`) и подключён в обоих запросах `useMutationQuery.ts`; в `useCurrentUser.ts` разбор `auth/me` переведён на строгий `parseCurrentUser` без `any`.
    - С-13: стабильные `key` в `CreateVisa/renderJsx.tsx`, `ExcelPreview.tsx`, `PptxPreview.tsx`, `ResolutionCard/LetterExecution.tsx`.
  - **Агент D (`AuthWelcome`, `BookModal`, `Calendar`, `NewRegistry`, `PersonalTasksRegistry`, `RegistrySidebar`, `RegistryTable`, `CorrespondenceForm` — 21 файл):**
    - С-5: убраны все 14 `set-state-in-effect` и 7 `exhaustive-deps` (`AuthWelcome`, `useBookDocumentViewer`, `useBookDragAndZoom`, `useWeather` на `useSyncExternalStore`, `SkyVideo` через `key={src}`, `TimeGrid`, `useCompactStructure`, `NewRegistry`, `RegistryLayout`, `StructureTimelinePanel`, `CreateTaskModal`, `PersonalTasksRegistry`, `TasksTable`, `SidebarItem`, `RegistryTable`, `useRegistryTableState`).
    - С-13: стабильные `key` в `CalendarSidebar`, `CustomStepper`, `FilterDrawer`, `RelatedDocsSection`, `CompactStructurePagination`.
- **Точка продолжения (для следующей сессии):**
  1. **Этап 10 (Качество кода и архитектура — дозакрыть):**
     - **40 нарушений FSD (`boundaries/dependencies`):** 24 в `CreateInternalCorrespondence`/`InternalCorrespondenceIncomingView` (вынос общих модулей в `entities/correspondence`), 15 в прочих слоях (`features/Profile → widgets`, `features/tasks → widgets/tasksTable`, `features/Calendar → features/tasks`, `entities/login → entities/hr`, `pages/Auth → pages/modules`, межвиджетные импорты `NewRegistry`/`RegistryTable`/`DocView`/`CorrespondenceForm`/`layout`), 1 в `Hr`/`Administration` (проверить `npx eslint src --format json`).
     - Вынести общий `getInitials` в `@shared/lib` (убрать 3 копии в `Chat`, `Hr/Access`, `Administration`).
     - Закрыть 15 `react-refresh/only-export-components` и 69 `@typescript-eslint/no-unused-vars`.
     - Удалить неиспользуемую папку `src/shared/lib/utils/` (перекрыта файлом `utils.ts`).
     - По согласованию / с визуальной проверкой: перевод `cn()` на `tailwind-merge` (Н-5), чистка `.text-white`/`.header` в `base.css`, сведение дублей CSS `ModuleMenu`/`Navbar`, удаление мёртвых моковых компонентов `DocumentDrawer`/`DrawerEcpSection`/`OrgStructureModal` в CIC, проверка заглушек `onSave={() => {}}` в `StaffingModals.tsx`.
  2. **Этап 8 (Производительность) — строго после замера Lighthouse desktop + ручного профилирования в браузере:**
     - Убрать «всё в vendor» в `vite.config.ts`, перевести воркер `pdf.js` на локальный, ленивые `pdfjs-dist` и `mammoth` в `BookModal`, фоновое видео входа (В-5), вариативный Inter и `loading`/`width`/`height` на `<img>` (С-12), N+1 `useRoleUserCounts`, **Vite 8** + **React Compiler** (`react-hooks/*` уже = 0!).
  3. **Этап 9 (Мажорные обновления):** TanStack Query 5 (+ фабрики ключей), React Router 8 (убрать `react-router-dom`), `pdfjs-dist` 6 + `react-pdf` 11, `lucide-react` 1.x (после проверки release notes), опционально `motion` 15.
  4. **Этап 11:** обновить `AGENTS.md` под финальный стек и правила.
  5. **Подэтап 5б (постепенно):** `noUncheckedIndexedAccess` и чистка 451 `no-explicit-any` по модулям.
  6. **Открытые решения пользователя:** `zod` 4.6.7 (для схем С-1), сервис логирования ошибок (Sentry?), `prettier`/`stylelint` (подключить или удалить), фоновое видео входа (картинка или сжатое видео), нужна ли поддержка старого `.xls`.

**Этапы 5 + 7 + часть 10 — ревью, доделка и финальная сверка (21.12, смержено в PR #549)**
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
