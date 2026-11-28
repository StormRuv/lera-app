# Архив завершённых записей Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Перенести завершённые записи в архив на следующий день, удалять их оттуда через 30 дней и сохранить статистику и данные клиентов навсегда.

**Architecture:** Все данные остаются в `localStorage` одного статического `index.html`. Активные записи живут в `lera.appointments`, архив — в `lera.archive`, неизменяемые итоги — в `lera.stats`, ученики — в `lera.students`. Статистика читает активные записи плюс сохранённые итоги, поэтому удаление деталей из архива не меняет цифры.

**Tech Stack:** Vanilla HTML/CSS/JavaScript, `localStorage`, браузерная проверка через DevTools/Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-archive-and-stats-design.md`

## Global Constraints

- `ARCHIVE_TTL_DAYS = 30`.
- Запись архивируется, когда `completedDate < сегодня`; даты сравниваются как `YYYY-MM-DD`.
- Запись удаляется из архива, когда `archivedDate + 30 дней <= сегодня`.
- Ключи хранилища: `lera.appointments`, `lera.students`, `lera.archive`, `lera.stats`.
- `lera.stats` имеет форму `{ version: 1, days: {}, clients: {} }`; запись дня имеет форму `{ bookings, bookedAmount, completed, revenue }`; клиентская запись — `{ name, bookings, total }`.
- Отменённые записи не архивируются и не учитываются в статистике.
- Архив доступен только для просмотра, редактирование архивных записей не добавляется.
- Обслуживание запускается на старте, каждые 15 секунд и на `visibilitychange`.
- Сервер, синхронизация и фоновые задачи вне браузера не добавляются.
- Автоматическая чистка не удаляет `lera.students`.
- В проекте нет git-репозитория и тестового раннера; вместо `git commit` шаги фиксации помечаются как пропущенные, а проверки выполняются в браузере.

## Review Focus

- **Уже существующие завершённые записи без `completedDate`.** Должны получить дату из `appointment.date`, при необходимости сразу архивироваться и один раз записать свой вклад в статистику. Тест: Task 2, шаг с миграцией.
- **Браузер был закрыт дольше 30 дней.** При открытии должны выполниться и архивация, и истечение срока, без двойного счёта. Тест: Task 2, шаг с просроченным `archivedDate`.
- **Ручное удаление завершённой записи до архивации.** Статистика должна сохраниться, хотя запись исчезла. Тест: Task 2, шаг с ручным удалением.
- **Смена имени или телефона ученика.** Итоги и архивные копии должны переехать на новый номер, без дублирования клиента. Тест: Task 3, шаг с переименованием.
- **Отменённые и будущие подтверждённые записи.** Не должны попадать в архив или статистику. Тест: Task 5, сценарий 7.

---

### Task 1: Хранилище архива и статистики

**Files:**
- Modify: `index.html:527-605` (константы, чтение хранилища, `state`)
- Modify: `index.html:587-596` (`persist`)

**Interfaces:**
- Consumes: `readStorage(key, fallback, validate)`, `dayKey(date)`, `shiftDay(date, amount)`.
- Produces: `ARCHIVE_TTL_DAYS = 30`, `emptyStats()`, `state.archive`, `state.stats`, `migrateCompletionDates()`, расширенный `persist()`.

- [ ] **Step 1: Добавить чтение новых ключей и миграцию**

В начале скрипта после `demoAppointments` добавить:
- `const ARCHIVE_TTL_DAYS = 30;`
- `const emptyStats = () => ({ version: 1, days: {}, clients: {} });`
- чтение `lera.archive` через `readStorage` с валидатором массива записей, похожим на валидатор `appointments`, плюс строки `completedDate`/`archivedDate` и булево `statsRecorded`;
- чтение `lera.stats` через `readStorage` с валидатором объекта `{ version: 1, days: {}, clients: {} }` и числовыми полями внутри;
- `migrateCompletionDates()`, которая для каждой завершённой записи без `completedDate` подставляет `item.date` (или `dateOffset(0)`, если дата невалидна) и возвращает `true`, если что-то изменилось.

В `state` добавить `archive` и `stats`. В `persist()` добавить запись `lera.archive` и `lera.stats`.

- [ ] **Step 2: Проверить, что ключи создаются без ошибок**

Открыть `index.html` в браузере с очищенным `localStorage`, обновить страницу и выполнить в консоли:

```js
JSON.parse(localStorage.getItem("lera.archive"))
JSON.parse(localStorage.getItem("lera.stats"))
```

Expected: `[]` и `{version:1,days:{},clients:{}}`; в консоли нет ошибок загрузки.

- [ ] **Step 3: Зафиксировать изменения**

Пропустить: git-репозиторий отсутствует.

---

### Task 2: Жизненный цикл записи и фиксация статистики

**Files:**
- Modify: `index.html:606-619` (`completeStartedAppointments`)
- Modify: `index.html` рядом с `completeStartedAppointments` (новые функции)
- Modify: `index.html:1275-1281` (точки вызова)

**Interfaces:**
- Consumes: `state.appointments`, `state.archive`, `state.stats`, `ARCHIVE_TTL_DAYS`, `dateOffset`, `dayKey`, `shiftDay`, `persist`.
- Produces: `recordRetiredStats(item) -> boolean`, `maintainLifecycle() -> boolean`, обновлённая `completeStartedAppointments()`, которая проставляет `completedDate = appointment.date`.

- [ ] **Step 1: Подготовить данные, которые должны архивироваться**

В консоли браузера задать две завершённые записи: одну с датой два дня назад, другую с сегодняшней датой, обе без `completedDate`. Удалить `lera.archive` и `lera.stats`, затем обновить страницу.

Expected до реализации: обе записи остаются в `lera.appointments`, архива и сохранённых итогов нет.

- [ ] **Step 2: Реализовать `recordRetiredStats(item)`**

Функция возвращает `false`, если `item.statsRecorded` уже true или `item.status !== "completed"`. Иначе:
- увеличивает `state.stats.days[item.date]` на `bookings: 1`, `bookedAmount: item.price`, `completed: 1`, `revenue: item.price`;
- увеличивает `state.stats.clients[item.phone]` на `bookings: 1`, `total: item.price` и обновляет `name`;
- ставит `item.statsRecorded = true` и возвращает `true`.

- [ ] **Step 3: Реализовать `maintainLifecycle()`**

Порядок строго такой:
1. Вызвать `completeStartedAppointments()`.
2. Вызвать `migrateCompletionDates()`.
3. Для завершённых активных записей с `completedDate < dateOffset(0)`: сначала `recordRetiredStats(item)`, затем положить копию в `state.archive` с `archivedDate = dateOffset(0)` и `statsRecorded = true`, затем удалить из `state.appointments`.
4. Удалить из `state.archive` записи, у которых дата `archivedDate + 30 дней` не позже сегодняшней.
5. Если что-то изменилось, вызвать `persist()` и вернуть `true`; иначе вернуть `false`.

Заменять вызовы `completeStartedAppointments()` на старте, в интервале 15 с и в `visibilitychange` на `maintainLifecycle()`. Перерисовку делать только если функция вернула `true` и модальное окно закрыто.

- [ ] **Step 4: Проверить архивацию и отсутствие двойного счёта**

После обновления страницы с тестовыми данными из шага 1 проверить:
- запись двухдневной давности отсутствует в `lera.appointments` и присутствует в `lera.archive`;
- сегодняшняя завершённая запись осталась в `lera.appointments`;
- `state.stats.days` содержит ровно один день с `revenue` и `bookedAmount`, равными цене архивированной записи;
- повторное обновление страницы не увеличивает эти числа;
- ручное удаление сегодняшней завершённой записи до архивации добавляет её вклад в `lera.stats`, а повторное удаление или обновление не дублирует его.

- [ ] **Step 5: Проверить истечение срока архива**

В `lera.archive` вручную поставить `archivedDate` на 31 день раньше сегодняшней даты, обновить страницу. Expected: запись исчезла из архива, а числа в `lera.stats` не изменились.

- [ ] **Step 6: Зафиксировать изменения**

Пропустить: git-репозиторий отсутствует.

---

### Task 3: Статистика на основе сохранённых итогов

**Files:**
- Modify: `index.html:641-648` (`monthAppointments`, `monthRevenue`, `monthForecast`)
- Modify: `index.html:716-723` (`renderMiniChart`)
- Modify: `index.html:751-779` (`renderStats`)
- Modify: `index.html:780-794` (`getClients`)
- Modify: `index.html:1168-1200` (форма ученика)
- Modify: `index.html:1232-1240` (форма записи)

**Interfaces:**
- Consumes: `state.appointments`, `state.stats`, `state.students`, `recordRetiredStats`, `sameMonth`.
- Produces: `dailyStats() -> Record<string, {bookings, bookedAmount, completed, revenue}>`, `monthStats() -> {bookings, bookedAmount, completed, revenue, days}`, `syncStudentIdentity(oldPhone, newPhone, name)`.

- [ ] **Step 1: Подготовить проверочные данные**

В `lera.stats.days` на сегодняшнюю дату положить `{ bookings: 1, bookedAmount: 1000, completed: 1, revenue: 1000 }`. В `lera.appointments` оставить одну подтверждённую запись на завтра с ценой 2000 и тем же телефоном. Обновить страницу.

Expected до реализации: в статистике отображается только 2000 ₽ прогноза и 0 ₽ факта; итог из `lera.stats` игнорируется.

- [ ] **Step 2: Реализовать `dailyStats()` и `monthStats()`**

`dailyStats()` копирует все записи `state.stats.days`, затем добавляет активные записи со статусом не `cancelled`: `bookings += 1`, `bookedAmount += price`, а при `status === "completed"` дополнительно `completed += 1`, `revenue += price`. Архив не читается.

`monthStats()` фильтрует дни `dailyStats()` по текущему месяцу через `sameMonth` и возвращает суммы `bookings`, `bookedAmount`, `completed`, `revenue` и отфильтрованную карту `days`.

- [ ] **Step 3: Перевести интерфейс на `monthStats()`**

Заменить `monthRevenue()`, `monthForecast()`, `monthAppointments()` в `renderHome`, `renderMiniChart` и `renderStats` на значения из `monthStats()`. В таблице по дням и столбцах использовать `monthStats().days`, а не список активных записей. Сохранить текущие подписи и форматирование денег.

- [ ] **Step 4: Проверить цифры после архивации**

Expected после обновления: факт 1000 ₽, прогноз 3000 ₽, завершено 1, всего записей 2, средний чек 1500 ₽. Удалить архивную запись вручную — цифры не меняются.

- [ ] **Step 5: Обновить `getClients()` и identity-ученика**

`getClients()` начинает с `state.students`, подставляя `bookings` и `total` из `state.stats.clients[phone]`, затем добавляет активные записи со статусом не `cancelled`. Ближайшая запись вычисляется только по активным подтверждённым записям.

Добавить `syncStudentIdentity(oldPhone, newPhone, name)`: обновляет phone/name в активных записях и в архиве, переносит `state.stats.clients[oldPhone]` в `state.stats.clients[newPhone]` с объединением чисел, обновляет `name` в сохранённом клиенте. Вызвать её из формы ученика и из формы записи вместо текущего ручного обхода `state.appointments`.

- [ ] **Step 6: Проверить сохранение клиента**

Переименовать тестового ученика и сменить ему телефон. Expected: итог `bookings`/`total` сохраняется под новым номером, старый номер отсутствует в `lera.stats.clients`; клиент отображается в списке один раз.

- [ ] **Step 7: Зафиксировать изменения**

Пропустить: git-репозиторий отсутствует.

---

### Task 4: Экран архива и экспорт

**Files:**
- Modify: `index.html:520-526` (`navItems`)
- Modify: `index.html:252-262` (стили статусов, добавить `.archive-note`)
- Modify: `index.html:807-809` (`render`)
- Modify: `index.html:984-993` (`downloadCsv`)
- Modify: `index.html` рядом с `appointmentMarkup` (новая функция `renderArchive`)

**Interfaces:**
- Consumes: `state.archive`, `dateOffset`, `formatDate`, `money`, `dayKey(shiftDay(...))`.
- Produces: `renderArchive()`, пункт меню `archive`, CSV-колонка `Раздел`.

- [ ] **Step 1: Подготовить архивную запись и проверить отсутствие UI**

Положить в `lera.archive` одну корректную запись с `archivedDate = сегодня`, обновить страницу. Expected до реализации: пункта «Архив» в меню нет.

- [ ] **Step 2: Добавить пункт меню и экран архива**

Добавить `["archive", "⌛", "Архив"]` в `navItems`. Реализовать `renderArchive()`: заголовок «Архив», подпись о 30 днях хранения, группы по `archivedDate`, карточки с датой занятия, именем, услугой, суммой и текстом «удалится DD.MM.YYYY». Карточки не получают `data-appointment`, поэтому не открывают модальные действия.

Зарегистрировать `archive: renderArchive` в `templates` внутри `render()`. Добавить минимальный стиль `.archive-note { color: var(--muted); font-size: 11px; }`.

- [ ] **Step 3: Добавить архив в экспорт**

В `downloadCsv()` объединить активные записи и `state.archive`, добавить колонку `Раздел` со значениями `Активные` и `Архив`. Сохранить формат с BOM и разделителем `;`.

- [ ] **Step 4: Проверить интерфейс**

Expected после обновления: в боковом меню есть «Архив», страница показывает тестовую запись и дату удаления, клик по карточке не открывает модальное окно редактирования, экспорт CSV содержит строку с разделом `Архив`.

- [ ] **Step 5: Зафиксировать изменения**

Пропустить: git-репозиторий отсутствует.

---

### Task 5: Итоговая проверка сценариев

**Files:** Нет изменений, только проверка `index.html`.

**Interfaces:**
- Consumes: все функции из Tasks 1–4.

- [ ] **Step 1: Проверить полный цикл с тестовыми данными**

На чистом `localStorage` выполнить все семь сценариев из раздела «Проверка» spec. Для ускорения времени менять даты прямо в `localStorage`, затем обновлять страницу.

- [ ] **Step 2: Проверить отсутствие регрессий**

Expected: добавление/редактирование/перенос/удаление записи, напоминания, профиль и календарь работают как раньше; в консоли нет ошибок; отменённые и будущие подтверждённые записи не появляются в архиве и не влияют на цифры.

- [ ] **Step 3: Зафиксировать результат**

Пропустить: git-репозиторий отсутствует.
