import json
import re
from datetime import datetime, timedelta
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

INDEX = Path(__file__).resolve().parents[1] / "index.html"
URL = INDEX.as_uri()


def day_key(offset=0):
    return (datetime.now() + timedelta(days=offset)).strftime("%Y-%m-%d")


def appointment(item_id, date, status="completed", price=1000, phone="+79990000001", name="Тест Ученик"):
    return {
        "id": item_id,
        "date": date,
        "time": "10:00",
        "name": name,
        "service": "Репетиторство",
        "price": price,
        "phone": phone,
        "status": status,
        "reminderPrepared": False,
    }


@pytest.fixture
def browser_page():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True)
        context = browser.new_context(accept_downloads=True)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(URL)
        page.wait_for_load_state("load")
        yield page, errors
        context.close()
        browser.close()


def seed(page, appointments, archive, stats, students):
    page.evaluate(
        """data => {
            localStorage.setItem("lera.appointments", JSON.stringify(data.appointments));
            localStorage.setItem("lera.archive", JSON.stringify(data.archive));
            localStorage.setItem("lera.stats", JSON.stringify(data.stats));
            localStorage.setItem("lera.students", JSON.stringify(data.students));
        }""",
        {"appointments": appointments, "archive": archive, "stats": stats, "students": students},
    )
    page.reload()
    page.wait_for_load_state("load")


def stored(page, key):
    value = page.evaluate("key => localStorage.getItem(key)", key)
    return None if value is None else json.loads(value)


def normalize(text):
    return re.sub(r"\s+", " ", text).strip()


def test_storage_keys_are_initialized(browser_page):
    page, errors = browser_page

    archive = stored(page, "lera.archive")
    stats = stored(page, "lera.stats")

    assert isinstance(archive, list)
    assert isinstance(stats, dict)
    assert stats.get("version") == 1
    assert isinstance(stats.get("days"), dict)
    assert isinstance(stats.get("clients"), dict)
    assert errors == []


def test_completed_appointment_moves_to_archive_and_records_stats_once(browser_page):
    page, errors = browser_page
    old = appointment("old", day_key(-2))
    fresh = appointment("fresh", day_key(0))
    seed(page, [old, fresh], [], {"version": 1, "days": {}, "clients": {}}, [])

    active = stored(page, "lera.appointments")
    archive = stored(page, "lera.archive")
    stats = stored(page, "lera.stats")

    assert [item["id"] for item in active] == ["fresh"]
    assert [item["id"] for item in archive] == ["old"]
    assert archive[0]["archivedDate"] == day_key(0)
    assert archive[0]["statsRecorded"] is True
    assert stats["days"][day_key(-2)] == {
        "bookings": 1,
        "bookedAmount": 1000,
        "completed": 1,
        "revenue": 1000,
    }
    assert stats["clients"]["+79990000001"] == {
        "name": "Тест Ученик",
        "bookings": 1,
        "total": 1000,
    }

    page.reload()
    page.wait_for_load_state("load")
    assert stored(page, "lera.stats")["days"][day_key(-2)]["revenue"] == 1000
    assert errors == []


def test_expired_archive_record_is_deleted_but_stats_remain(browser_page):
    page, errors = browser_page
    stats = {
        "version": 1,
        "days": {day_key(-40): {"bookings": 1, "bookedAmount": 1000, "completed": 1, "revenue": 1000}},
        "clients": {"+79990000001": {"name": "Тест Ученик", "bookings": 1, "total": 1000}},
    }
    archived = dict(appointment("expired", day_key(-40)))
    archived.update(completedDate=day_key(-40), archivedDate=day_key(-31), statsRecorded=True)
    seed(page, [], [archived], stats, [])

    assert stored(page, "lera.archive") == []
    assert stored(page, "lera.stats") == stats
    assert errors == []


def test_manual_delete_of_completed_record_preserves_stats(browser_page):
    page, errors = browser_page
    seed(page, [appointment("del", day_key(0))], [], {"version": 1, "days": {}, "clients": {}}, [])

    page.locator('[data-appointment="del"]').click()
    page.locator('[data-appointment-action="delete"]').click()
    page.locator('[data-action="delete-appointment"]').click()

    stats = stored(page, "lera.stats")
    assert stats["days"][day_key(0)]["revenue"] == 1000
    assert stats["clients"]["+79990000001"]["total"] == 1000
    assert stored(page, "lera.appointments") == []
    assert errors == []


def test_stats_page_combines_saved_totals_with_active_records(browser_page):
    page, errors = browser_page
    stats = {
        "version": 1,
        "days": {day_key(0): {"bookings": 1, "bookedAmount": 1000, "completed": 1, "revenue": 1000}},
        "clients": {"+79990000001": {"name": "Тест Ученик", "bookings": 1, "total": 1000}},
    }
    students = [{"id": "s1", "name": "Тест Ученик", "phone": "+79990000001"}]
    active = [appointment("future", day_key(1), status="confirmed", price=2000)]
    seed(page, active, [], stats, students)

    page.locator('#nav-list [data-page="stats"]').click()

    amounts = [normalize(text) for text in page.locator(".stats-amount strong").all_text_contents()]
    assert amounts == ["1 000 ₽", "3 000 ₽"]
    progress = [normalize(text) for text in page.locator(".progress-meta strong").all_text_contents()]
    assert progress[0] == "1"
    assert progress[1] == "2"
    assert progress[2] == "1 500 ₽"
    assert errors == []


def test_student_rename_and_phone_change_preserves_client_totals(browser_page):
    page, errors = browser_page
    stats = {
        "version": 1,
        "days": {},
        "clients": {"+79990000001": {"name": "Тест Ученик", "bookings": 2, "total": 2000}},
    }
    students = [{"id": "s1", "name": "Тест Ученик", "phone": "+79990000001"}]
    seed(page, [], [], stats, students)

    page.locator('#nav-list [data-page="clients"]').click()
    page.locator('[data-edit-student="s1"]').click()
    page.locator("#student-name").fill("Новое Имя")
    page.locator("#student-phone").fill("+79990000009")
    page.locator('#student-form button[type="submit"]').click()

    clients = stored(page, "lera.stats")["clients"]
    assert "+79990000001" not in clients
    assert clients["+79990000009"] == {"name": "Новое Имя", "bookings": 2, "total": 2000}
    assert stored(page, "lera.students")[0]["phone"] == "+79990000009"
    assert errors == []


def test_archive_page_is_visible_and_included_in_export(browser_page):
    page, errors = browser_page
    archived = dict(appointment("arch", day_key(-2)))
    archived.update(completedDate=day_key(-2), archivedDate=day_key(0), statsRecorded=True)
    seed(page, [], [archived], {"version": 1, "days": {}, "clients": {}}, [])

    archive_button = page.locator('#nav-list [data-page="archive"]')
    assert archive_button.count() == 1
    archive_button.click()

    assert "Архив" in page.locator("h1").first.text_content()
    assert page.locator("#view [data-appointment]").count() == 0
    assert "удалится" in page.locator("#view").text_content().lower()

    page.locator('#nav-list [data-page="stats"]').click()
    with page.expect_download() as download_info:
        page.locator('[data-action="export"]').click()
    download = download_info.value
    csv_text = Path(download.path()).read_text(encoding="utf-8-sig")
    assert "Раздел" in csv_text
    assert "Архив" in csv_text
    assert errors == []


def test_archive_record_can_be_deleted_without_changing_stats(browser_page):
    page, errors = browser_page
    stats = {
        "version": 1,
        "days": {day_key(-2): {"bookings": 1, "bookedAmount": 1000, "completed": 1, "revenue": 1000}},
        "clients": {"+79990000001": {"name": "Тест Ученик", "bookings": 1, "total": 1000}},
    }
    archived = dict(appointment("arch", day_key(-2)))
    archived.update(completedDate=day_key(-2), archivedDate=day_key(0), statsRecorded=True)
    seed(page, [], [archived], stats, [])

    page.locator('#nav-list [data-page="archive"]').click()
    page.locator('[data-archive-id="arch"]').click()

    assert "Удалить из архива?" in page.locator("#delete-archive-title").text_content()
    page.locator('[data-action="delete-archive"]').click()

    assert stored(page, "lera.archive") == []
    assert stored(page, "lera.stats") == stats
    assert "Запись удалена из архива" in page.locator("#toast-root").text_content()
    assert errors == []


def test_archive_delete_can_be_cancelled(browser_page):
    page, errors = browser_page
    stats = {
        "version": 1,
        "days": {day_key(-2): {"bookings": 1, "bookedAmount": 1000, "completed": 1, "revenue": 1000}},
        "clients": {"+79990000001": {"name": "Тест Ученик", "bookings": 1, "total": 1000}},
    }
    archived = dict(appointment("arch", day_key(-2)))
    archived.update(completedDate=day_key(-2), archivedDate=day_key(0), statsRecorded=True)
    seed(page, [], [archived], stats, [])

    page.locator('#nav-list [data-page="archive"]').click()
    page.locator('[data-archive-id="arch"]').click()
    page.locator('#modal-root [data-action="close-modal"]').click()

    assert [item["id"] for item in stored(page, "lera.archive")] == ["arch"]
    assert stored(page, "lera.stats") == stats
    assert page.locator("#modal-root").inner_html() == ""
    assert errors == []


def test_archive_nav_icon_uses_monochrome_svg(browser_page):
    page, errors = browser_page

    icon = page.locator('#nav-list [data-page="archive"] .nav-icon')

    assert icon.locator("svg").count() == 1
    assert "⌛" not in icon.inner_text()
    assert "currentColor" in icon.inner_html()
    assert errors == []


def test_mobile_nav_items_are_aligned(browser_page):
    page, errors = browser_page
    page.set_viewport_size({"width": 390, "height": 844})
    page.reload()
    page.wait_for_load_state("load")

    def boxes(selector):
        locators = page.locator(selector)
        return [locators.nth(index).bounding_box() for index in range(locators.count())]

    icons = boxes("#nav-list .nav-icon")
    labels = boxes("#nav-list .nav-item > span:last-child")

    assert len(icons) == 6
    assert max(abs(box["y"] - icons[0]["y"]) for box in icons) < 1
    assert max(abs(box["height"] - icons[0]["height"]) for box in icons) < 1
    assert max(abs(box["y"] - labels[0]["y"]) for box in labels) < 1
    assert errors == []


@pytest.mark.parametrize("page_id", ["home", "calendar", "clients", "stats", "archive", "reminders"])
def test_only_topbar_plus_button_adds_appointment(browser_page, page_id):
    page, errors = browser_page

    page.locator(f'#nav-list [data-page="{page_id}"]').click()

    assert page.locator('.mobile-top [data-action="add"]').count() == 1
    assert page.locator('#view .page-title [data-action="add"]').count() == 0
    assert errors == []


def test_cancelled_and_future_records_are_not_archived(browser_page):
    page, errors = browser_page
    cancelled = appointment("cancelled", day_key(-2), status="cancelled")
    future = appointment("future", day_key(2), status="confirmed")
    done = appointment("done", day_key(-2))
    seed(page, [cancelled, future, done], [], {"version": 1, "days": {}, "clients": {}}, [])

    active_ids = [item["id"] for item in stored(page, "lera.appointments")]
    archive_ids = [item["id"] for item in stored(page, "lera.archive")]
    stats = stored(page, "lera.stats")

    assert set(active_ids) == {"cancelled", "future"}
    assert archive_ids == ["done"]
    assert list(stats["days"]) == [day_key(-2)]
    assert stats["days"][day_key(-2)]["bookings"] == 1
    assert errors == []


def next_month_day_key(day):
    today = datetime.now()
    year = today.year + (1 if today.month == 12 else 0)
    month = 1 if today.month == 12 else today.month + 1
    return f"{year}-{month:02d}-{day:02d}"


def test_multi_day_appointment_creates_each_date_with_own_time(browser_page):
    page, errors = browser_page
    page.set_viewport_size({"width": 390, "height": 844})
    seed(page, [], [], {"version": 1, "days": {}, "clients": {}}, [])
    first = next_month_day_key(10)
    second = next_month_day_key(12)

    page.locator('.mobile-top [data-action="add"]').click()
    page.locator('[data-date-mode="multiple"]').click()
    page.locator('[data-repeat-clear]').click()
    page.locator('[data-repeat-month="1"]').click()
    page.locator(f'[data-repeat-date="{first}"]').click()
    page.locator(f'[data-repeat-date="{second}"]').click()
    page.locator(f'[data-repeat-time="{first}"]').fill("09:30")
    page.locator(f'[data-repeat-time="{second}"]').fill("17:00")

    page.locator("#client-name").fill("Группа Тест")
    page.locator("#client-phone").fill("+79990000003")
    page.locator('#appointment-form button[type="submit"]').click()
    page.wait_for_timeout(100)

    items = stored(page, "lera.appointments")
    assert [(item["date"], item["time"]) for item in items] == [
        (first, "09:30"),
        (second, "17:00"),
    ]
    assert all(item["name"] == "Группа Тест" for item in items)
    assert all(item["status"] == "confirmed" for item in items)
    assert all(item["reminderPrepared"] is False for item in items)
    assert len({item["id"] for item in items}) == 2
    assert "Добавлено записей: 2" in page.locator("#toast-root").text_content()

    page.reload()
    page.wait_for_load_state("load")
    assert [(item["date"], item["time"]) for item in stored(page, "lera.appointments")] == [
        (first, "09:30"),
        (second, "17:00"),
    ]
    assert errors == []


def test_multi_day_appointment_requires_dates_and_times(browser_page):
    page, errors = browser_page
    page.set_viewport_size({"width": 390, "height": 844})
    seed(page, [], [], {"version": 1, "days": {}, "clients": {}}, [])
    first = next_month_day_key(10)

    page.locator('.mobile-top [data-action="add"]').click()
    page.locator('[data-date-mode="multiple"]').click()
    page.locator('[data-repeat-clear]').click()
    page.locator('[data-repeat-month="1"]').click()
    page.locator("#client-name").fill("Группа Тест")
    page.locator("#client-phone").fill("+79990000003")
    page.locator('#appointment-form button[type="submit"]').click()

    assert "Выберите хотя бы один день" in page.locator("#form-error").text_content()
    assert stored(page, "lera.appointments") == []

    page.locator(f'[data-repeat-date="{first}"]').click()
    page.locator(f'[data-repeat-time="{first}"]').fill("")
    page.locator('#appointment-form button[type="submit"]').click()

    assert "Укажите время" in page.locator("#form-error").text_content()
    assert stored(page, "lera.appointments") == []
    assert errors == []


def test_multi_day_mode_switches_back_to_earliest_date_and_time(browser_page):
    page, errors = browser_page
    page.set_viewport_size({"width": 390, "height": 844})
    seed(page, [], [], {"version": 1, "days": {}, "clients": {}}, [])
    first = next_month_day_key(10)
    second = next_month_day_key(12)

    page.locator('.mobile-top [data-action="add"]').click()
    page.locator('[data-date-mode="multiple"]').click()
    page.locator('[data-repeat-clear]').click()
    page.locator('[data-repeat-month="1"]').click()
    page.locator(f'[data-repeat-date="{first}"]').click()
    page.locator(f'[data-repeat-date="{second}"]').click()
    page.locator(f'[data-repeat-time="{first}"]').fill("09:30")
    page.locator(f'[data-repeat-time="{second}"]').fill("17:00")

    page.locator('[data-date-mode="single"]').click()
    assert page.locator("#appointment-date").input_value() == first
    assert page.locator("#appointment-time").input_value() == "09:30"
    assert errors == []


def test_editing_appointment_keeps_single_day_mode(browser_page):
    page, errors = browser_page
    page.set_viewport_size({"width": 390, "height": 844})
    seed(
        page,
        [appointment("edit", day_key(0), status="confirmed")],
        [],
        {"version": 1, "days": {}, "clients": {}},
        [],
    )

    page.locator('[data-appointment="edit"]').click()
    page.locator('[data-appointment-action="edit"]').click()

    assert page.locator("#appointment-mode").count() == 0
    assert page.locator("#appointment-date").is_enabled()
    assert page.locator("#appointment-time").is_enabled()
    assert errors == []


def test_single_day_appointment_still_creates_one_record(browser_page):
    page, errors = browser_page
    page.set_viewport_size({"width": 390, "height": 844})
    seed(page, [], [], {"version": 1, "days": {}, "clients": {}}, [])
    date = day_key(3)

    page.locator('.mobile-top [data-action="add"]').click()
    assert page.locator("#appointment-mode").count() == 1
    page.locator("#appointment-date").fill(date)
    page.locator("#appointment-time").fill("12:45")
    page.locator("#client-name").fill("Один День")
    page.locator("#client-phone").fill("+79990000004")
    page.locator('#appointment-form button[type="submit"]').click()
    page.wait_for_timeout(100)

    items = stored(page, "lera.appointments")
    assert len(items) == 1
    assert (items[0]["date"], items[0]["time"]) == (date, "12:45")
    assert items[0]["name"] == "Один День"
    assert items[0]["status"] == "confirmed"
    assert items[0]["reminderPrepared"] is False
    assert "Запись добавлена" in page.locator("#toast-root").text_content()
    assert errors == []
