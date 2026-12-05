# Multi-day appointments implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add a "Несколько дней" mode to the new-appointment form so one form can create several appointments on selected dates, each with its own time.

**Architecture:** Keep the existing single-day form intact and add a second mode inside the same modal. A compact month calendar selects dates; a list below it holds one time input per selected date. Submission creates one appointment object per date using the shared student, service, price and status values.

**Tech Stack:** Plain HTML/CSS/JavaScript in `index.html`; Playwright + pytest for browser tests.

**Spec:** `docs/superpowers/specs/2026-12-05-multi-day-appointments-design.md`

## Global Constraints

- Do not redesign the rest of the application.
- Existing single-day creation and editing behavior must remain unchanged.
- Data stays in `localStorage` under the existing `lera.*` keys.
- New appointments use the existing object shape plus a unique `id`.
- The form must never save a multi-day group with zero dates or an empty time.

## Review Focus

- Selecting the same date twice must not create duplicate records.
- A selected date must keep its own edited time when another date is added or removed.
- Switching from multiple days back to one day must leave a valid single date and time.
- Empty times and empty date selections must show an inline form error, not silently save.
- The mini calendar must remain usable on a 390px-wide screen.

---

### Task 1: Write failing browser tests for the new form

**Files:**
- Modify: `tests/test_archive_stats.py`
- Test: `tests/test_archive_stats.py`

**Interfaces:**
- Consumes: existing `browser_page` fixture and `stored()` helper.
- Produces: selectors used by the implementation:
  - `[data-date-mode="multiple"]`
  - `[data-repeat-date="YYYY-MM-DD"]`
  - `[data-repeat-time="YYYY-MM-DD"]`
  - `[data-repeat-clear]`
  - `#appointment-mode`
  - `#form-error`

- [x] **Step 1: Add a test that creates two appointments with different times**

Append a test that seeds an empty state, opens the add modal, switches to multiple days, clears the preselected date, selects days 10 and 12 of the current month, fills times `09:30` and `17:00`, fills the shared fields, submits, and asserts two stored appointments with those exact dates and times.

- [x] **Step 2: Add a test for empty date selection and empty time**

Append a test that switches to multiple days, clears all dates, submits, and asserts the error `Выберите хотя бы один день`. Then select one date, clear its time, submit, and assert the error `Укажите время`.

- [x] **Step 3: Add a test that editing stays single-day**

Append a test that seeds one appointment, opens its edit modal, and asserts `#appointment-mode` is not rendered while the normal date and time inputs remain usable.

- [x] **Step 4: Run the new tests and verify they fail**

Run: `python -m pytest tests/test_archive_stats.py -q -k "multi_day or multiple"`
Expected: FAIL because the mode switch and repeat calendar do not exist yet.

---

### Task 2: Add the multiple-day UI to the appointment modal

**Files:**
- Modify: `index.html`
- Test: `tests/test_archive_stats.py`

**Interfaces:**
- Consumes: the existing `openAppointmentModal(selectedDate, appointment)` function.
- Produces:
  - `#appointment-mode` with `data-date-mode="single|multiple"` buttons.
  - `#appointment-date-field`, `#appointment-time-field`.
  - `#appointment-multiple-fields`.
  - `#repeat-calendar`, `#repeat-date-list`, `#repeat-selected-count`.
  - `[data-repeat-month="-1|1"]`, `[data-repeat-date]`, `[data-repeat-time]`, `[data-repeat-clear]`.

- [x] **Step 1: Add minimal CSS for the repeat block**

Add styles for `.repeat-calendar`, `.repeat-calendar-head`, `.repeat-weekdays`, `.repeat-grid`, `.repeat-day`, `.repeat-day.selected`, `.repeat-day.muted`, `.repeat-date-list`, `.repeat-date-row`, `.repeat-selected-head`, and `[hidden] { display: none !important; }`.

- [x] **Step 2: Render the mode switch and containers in `openAppointmentModal`**

Add the switch only for new appointments. Keep the existing date and time inputs in `#appointment-date-field` and `#appointment-time-field`. Add a hidden full-width `#appointment-multiple-fields` block with the calendar and selected-date list containers.

- [x] **Step 3: Implement local state and rendering inside `openAppointmentModal`**

Track `mode`, `selectedDates` (a `Map` of `date -> time`), and the visible calendar month. Render the month grid, selected count, and one `.repeat-date-row` per selected date with a `[data-repeat-time]` input. Handle month navigation, date toggling, clear, row removal, and time edits with listeners scoped to the modal.

- [x] **Step 4: Keep the two modes in sync**

When switching to multiple days, seed the selected map from the current date and time. When switching back, set the single date input to the earliest selected date and the time input to that date's time. Disable the single date/time inputs while multiple mode is active so native validation does not block submission.

- [x] **Step 5: Run the UI tests and verify the new selectors work**

Run: `python -m pytest tests/test_archive_stats.py -q -k "multi_day or multiple"`
Expected: the interaction steps reach the submit handler; save-related assertions may still fail until Task 3.

---

### Task 3: Create one appointment per selected date and verify

**Files:**
- Modify: `index.html`
- Test: `tests/test_archive_stats.py`

**Interfaces:**
- Consumes: `selectedDates` rows rendered by Task 2, `[data-repeat-time]` inputs, existing `values` object construction.
- Produces: stored `lera.appointments` records with one unique `id`, selected `date`, and its own `time` per record.

- [x] **Step 1: Read and validate the multiple-day selection in the submit handler**

If `event.target.dataset.dateMode === "multiple"` and the form is not editing, collect `.repeat-date-row` data. Show `Выберите хотя бы один день` when empty and `Укажите время для каждой даты` when any time is missing.

- [x] **Step 2: Create records for every selected date**

Build the shared `values` once, then push one appointment per selected date with `crypto.randomUUID()`, that date, and that time. Preserve the existing single-day branch unchanged. Set `completedDate` for completed records and show a toast with the number created.

- [x] **Step 3: Run the focused tests**

Run: `python -m pytest tests/test_archive_stats.py -q -k "multi_day or multiple"`
Expected: PASS.

- [x] **Step 4: Run the full suite**

Run: `python -m pytest tests/test_archive_stats.py -q`
Expected: all tests pass.

- [x] **Step 5: Manually verify mobile width**

Open the app at 390px, switch to multiple days, select three dates, edit their times, and confirm the calendar and rows fit without horizontal scrolling.
