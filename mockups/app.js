(() => {
  const variant = document.body.dataset.variant || "1";
  const app = document.getElementById("app");
  document.body.insertAdjacentHTML("beforeend", '<div id="modal-root"></div><div id="toast-root"></div>');
  const modalRoot = document.getElementById("modal-root");
  const toastRoot = document.getElementById("toast-root");

  const icon = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M9.5 20v-5h5v5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M7 14h2M11 14h2M15 14h2M7 18h2M11 18h2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c.4-3.2 2.6-5 5.5-5s5.1 1.8 5.5 5"/><path d="M16 5.5a3 3 0 0 1 0 5.8M17 15c2 .4 3.3 2 3.6 4.5"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><path d="M10 12h4"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.5-3.6 3-5.5 7-5.5s6.5 1.9 7 5.5"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 11.7a8.3 8.3 0 0 1-12.3 7.2L3 20l1.2-4.7A8.3 8.3 0 1 1 20.2 11.7Z"/><path d="M8.2 7.9c.4-.5.8-.4 1.1-.1l1 1.7c.2.3.1.6-.2.9l-.6.7a8.1 8.1 0 0 0 3.4 3.4l.7-.7c.3-.3.6-.4.9-.2l1.7 1c.3.2.4.7.1 1.1-.5.7-1.3 1.1-2.1 1-3.1-.4-6.8-4.1-7.2-7.2-.1-.7.4-1.5 1.2-1.6Z"/></svg>',
    max: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 7.2 7 17V7l5 8 5-8v10l2.5-9.8"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 20 4.2-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m13.8 7.2 3 3"/></svg>',
    move: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M7 7l1 13h8l1-13M10 11v5M14 11v5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  const navItems = [
    ["home", "Главная", icon.home],
    ["calendar", "Календарь", icon.calendar],
    ["clients", "Ученики", icon.users],
    ["stats", "Статистика", icon.chart],
    ["archive", "Архив", icon.archive],
    ["reminders", "Напоминания", icon.bell]
  ];

  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const todayKey = () => {
    const d = new Date(now);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const iso = (offset = 0) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const shiftKey = (key, amount) => {
    const d = new Date(key + "T12:00:00");
    d.setDate(d.getDate() + amount);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const dateFromKey = (key) => new Date(key + "T12:00:00");
  const monthNames = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const monthNamesNom = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
  const weekdays = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
  const shortWeekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const money = (amount) => new Intl.NumberFormat("ru-RU").format(amount) + " ₽";
  const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
  const formatDate = (key, withYear = false) => {
    const d = dateFromKey(key);
    return `${d.getDate()} ${monthNames[d.getMonth()]}${withYear ? " " + d.getFullYear() : ""}`;
  };
  const dateLabel = (key) => {
    if (key === iso(0)) return "Сегодня, " + formatDate(key);
    if (key === iso(1)) return "Завтра, " + formatDate(key);
    return formatDate(key);
  };
  const statusText = (status) => status === "completed" ? "завершена" : status === "cancelled" ? "отменена" : status === "pending" ? "ожидает" : "подтверждена";
  const statusClass = (status) => status === "completed" ? "completed" : status === "cancelled" ? "cancelled" : status === "pending" ? "pending" : "confirmed";

  const profile = {
    name: "Валерия Иванова",
    specialty: "Репетитор по математике",
    experience: "7 лет",
    reminderTeacher: "Валерии Ивановне",
    address: "Москва, ул. Лесная, 8, каб. 12",
    contactPhone: "+7 909 819-97-34",
    photo: ""
  };
  let profileDraftPhoto = "";

  const state = {
    page: "home",
    calendarDate: new Date(now.getFullYear(), now.getMonth(), 1),
    calendarMode: "month",
    statsMode: "chart",
    students: [
      { id: "s1", name: "Милана Новый Быт", phone: "+7 999 000-00-01" },
      { id: "s2", name: "Дарья Кирпичная", phone: "+7 999 000-00-02" },
      { id: "s3", name: "Алиса Смирнова", phone: "+7 999 000-00-03" },
      { id: "s4", name: "Тимур Волков", phone: "+7 999 000-00-04" }
    ],
    appointments: [
      { id: "a1", date: iso(0), time: "10:00", name: "Милана Новый Быт", phone: "+7 999 000-00-01", service: "Репетиторство", price: 1000, status: "completed", completedDate: iso(0), reminderPrepared: true },
      { id: "a2", date: iso(0), time: "13:00", name: "Дарья Кирпичная", phone: "+7 999 000-00-02", service: "Репетиторство", price: 1000, status: "confirmed", reminderPrepared: false },
      { id: "a3", date: iso(0), time: "18:00", name: "Алиса Смирнова", phone: "+7 999 000-00-03", service: "Подготовка к экзамену", price: 1500, status: "confirmed", reminderPrepared: false },
      { id: "a4", date: iso(1), time: "12:00", name: "Милана Новый Быт", phone: "+7 999 000-00-01", service: "Репетиторство", price: 1000, status: "pending", reminderPrepared: false },
      { id: "a5", date: iso(2), time: "16:30", name: "Тимур Волков", phone: "+7 999 000-00-04", service: "Репетиторство", price: 1200, status: "confirmed", reminderPrepared: false },
      { id: "a6", date: iso(3), time: "11:00", name: "Дарья Кирпичная", phone: "+7 999 000-00-02", service: "Репетиторство", price: 1000, status: "confirmed", reminderPrepared: false }
    ],
    archive: [
      { id: "ar0", date: iso(-1), time: "14:00", name: "Алиса Смирнова", phone: "+7 999 000-00-03", service: "Подготовка к экзамену", price: 1500, status: "completed", completedDate: iso(-1), archivedDate: iso(0), statsRecorded: true },
      { id: "ar1", date: iso(-3), time: "10:00", name: "Милана Новый Быт", phone: "+7 999 000-00-01", service: "Репетиторство", price: 1000, status: "completed", completedDate: iso(-3), archivedDate: iso(-2), statsRecorded: true },
      { id: "ar2", date: iso(-4), time: "15:30", name: "Дарья Кирпичная", phone: "+7 999 000-00-02", service: "Репетиторство", price: 1000, status: "completed", completedDate: iso(-4), archivedDate: iso(-3), statsRecorded: true },
      { id: "ar3", date: iso(-8), time: "11:00", name: "Тимур Волков", phone: "+7 999 000-00-04", service: "Репетиторство", price: 1200, status: "completed", completedDate: iso(-8), archivedDate: iso(-7), statsRecorded: true },
      { id: "ar4", date: iso(-12), time: "18:00", name: "Алиса Смирнова", phone: "+7 999 000-00-03", service: "Подготовка к экзамену", price: 1500, status: "completed", completedDate: iso(-12), archivedDate: iso(-11), statsRecorded: true },
      { id: "ar5", date: iso(-18), time: "13:00", name: "Милана Новый Быт", phone: "+7 999 000-00-01", service: "Репетиторство", price: 1000, status: "completed", completedDate: iso(-18), archivedDate: iso(-17), statsRecorded: true },
      { id: "ar6", date: iso(-25), time: "16:00", name: "Дарья Кирпичная", phone: "+7 999 000-00-02", service: "Репетиторство", price: 1000, status: "completed", completedDate: iso(-25), archivedDate: iso(-24), statsRecorded: true }
    ],
    stats: {
      version: 1,
      days: {
        [iso(-1)]: { bookings: 1, bookedAmount: 1500, completed: 1, revenue: 1500 },
        [iso(-2)]: { bookings: 2, bookedAmount: 2000, completed: 2, revenue: 2000 },
        [iso(-5)]: { bookings: 3, bookedAmount: 3500, completed: 3, revenue: 3500 },
        [iso(-9)]: { bookings: 2, bookedAmount: 2500, completed: 2, revenue: 2500 },
        [iso(-14)]: { bookings: 4, bookedAmount: 4500, completed: 3, revenue: 3500 },
        [iso(-20)]: { bookings: 3, bookedAmount: 3000, completed: 3, revenue: 3000 },
        [iso(-26)]: { bookings: 2, bookedAmount: 2000, completed: 2, revenue: 2000 }
      },
      clients: {
        "+7 999 000-00-01": { name: "Милана Новый Быт", bookings: 9, total: 9000 },
        "+7 999 000-00-02": { name: "Дарья Кирпичная", bookings: 7, total: 7000 },
        "+7 999 000-00-03": { name: "Алиса Смирнова", bookings: 5, total: 7500 },
        "+7 999 000-00-04": { name: "Тимур Волков", bookings: 3, total: 3600 }
      }
    }
  };

  const sameMonth = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
  const sortedAppointments = () => [...state.appointments].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const dailyStats = () => {
    const days = {};
    Object.entries(state.stats.days).forEach(([date, value]) => { days[date] = { ...value }; });
    state.appointments.forEach((item) => {
      if (item.status === "cancelled") return;
      days[item.date] ||= { bookings: 0, bookedAmount: 0, completed: 0, revenue: 0 };
      days[item.date].bookings += 1;
      days[item.date].bookedAmount += item.price;
      if (item.status === "completed") {
        days[item.date].completed += 1;
        days[item.date].revenue += item.price;
      }
    });
    return days;
  };
  const monthStats = () => {
    const days = Object.fromEntries(Object.entries(dailyStats()).filter(([date]) => sameMonth(dateFromKey(date), new Date())));
    const totals = { bookings: 0, bookedAmount: 0, completed: 0, revenue: 0 };
    Object.values(days).forEach((day) => {
      totals.bookings += day.bookings;
      totals.bookedAmount += day.bookedAmount;
      totals.completed += day.completed;
      totals.revenue += day.revenue;
    });
    return { ...totals, days };
  };
  const getClients = () => {
    const clients = new Map(state.students.map((student) => {
      const saved = state.stats.clients[student.phone];
      return [student.phone, { ...student, count: saved?.bookings || 0, total: saved?.total || 0, next: null }];
    }));
    state.appointments.forEach((item) => {
      const client = clients.get(item.phone);
      if (!client) return;
      if (item.status !== "cancelled") { client.count += 1; client.total += item.price; }
      if (item.date >= todayKey() && item.status === "confirmed" && (!client.next || item.date < client.next)) client.next = item.date;
    });
    return [...clients.values()];
  };
  const syncStudentIdentity = (oldPhone, newPhone, name) => {
    state.appointments.forEach((item) => { if (item.phone === oldPhone) { item.phone = newPhone; item.name = name; } });
    state.archive.forEach((item) => { if (item.phone === oldPhone) { item.phone = newPhone; item.name = name; } });
    if (oldPhone !== newPhone && state.stats.clients[oldPhone]) {
      const target = state.stats.clients[newPhone] || { name, bookings: 0, total: 0 };
      target.bookings += state.stats.clients[oldPhone].bookings;
      target.total += state.stats.clients[oldPhone].total;
      target.name = name;
      state.stats.clients[newPhone] = target;
      delete state.stats.clients[oldPhone];
    } else if (state.stats.clients[newPhone]) {
      state.stats.clients[newPhone].name = name;
    }
  };

  const recordRetiredStats = (item) => {
    if (item.statsRecorded || item.status !== "completed") return;
    state.stats.days[item.date] ||= { bookings: 0, bookedAmount: 0, completed: 0, revenue: 0 };
    state.stats.days[item.date].bookings += 1;
    state.stats.days[item.date].bookedAmount += item.price;
    state.stats.days[item.date].completed += 1;
    state.stats.days[item.date].revenue += item.price;
    state.stats.clients[item.phone] ||= { name: item.name, bookings: 0, total: 0 };
    state.stats.clients[item.phone].name = item.name;
    state.stats.clients[item.phone].bookings += 1;
    state.stats.clients[item.phone].total += item.price;
    item.statsRecorded = true;
  };

  const avatarMarkup = (name, className = "") => profile.photo
    ? `<img class="avatar avatar-photo ${className}" src="${profile.photo}" alt="Фото профиля">`
    : `<span class="avatar ${className}">${initials(name)}</span>`;
  const draftAvatarMarkup = () => profileDraftPhoto
    ? `<img class="avatar avatar-photo" src="${profileDraftPhoto}" alt="Предпросмотр фото профиля">`
    : `<span class="avatar">${initials(profile.name)}</span>`;

  const navMarkup = () => {
    const reminderCount = state.appointments.filter((item) => item.date >= iso(0) && item.status === "confirmed" && !item.reminderPrepared).length;
    return navItems.map(([id, label, svg]) => `
    <button class="nav-item ${state.page === id ? "active" : ""}" data-page="${id}" ${state.page === id ? 'aria-current="page"' : ""}>
      <span class="nav-icon" aria-hidden="true">${svg}</span>
      <span class="nav-label">${label}</span>
      ${id === "reminders" && reminderCount ? `<span class="nav-badge">${reminderCount}</span>` : ""}
    </button>`).join("");
  };

  const brandBlock = () => `
    <div class="brand-block">
      <span class="brand-mark">П</span>
      <span class="brand-text"><strong>Переменка</strong><span>дневник преподавателя</span></span>
    </div>`;

  const profileMini = () => `
    <button class="profile-mini" data-action="profile">
      ${avatarMarkup(profile.name)}
      <span class="profile-text"><strong>${escapeHtml(profile.name)}</strong><span>${escapeHtml(profile.specialty)}</span></span>
    </button>`;

  const pageHead = ({ kicker, title, subtitle, actions = "" }) => `
    <div class="page-head">
      <div class="page-title">
        ${kicker ? `<p class="kicker">${kicker}</p>` : ""}
        <h1>${title}</h1>
        <p class="subtitle">${subtitle}</p>
      </div>
      <div class="page-actions">
        ${actions}
        <button class="plus-button" data-action="add" aria-label="Добавить запись">${icon.plus}</button>
      </div>
    </div>`;

  const appointmentMarkup = (item) => {
    const endHour = String((Number(item.time.slice(0, 2)) + 1) % 24).padStart(2, "0");
    return `<button class="appointment" data-appointment="${escapeHtml(item.id)}" aria-label="Запись ${escapeHtml(item.name)}">
      <span class="appointment-time"><strong>${item.time}</strong><span>до ${endHour}:${item.time.slice(3)}</span></span>
      <span class="appointment-info"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.service)}</span></span>
      <span class="appointment-side"><span class="status ${statusClass(item.status)}">${statusText(item.status)}</span><strong class="appointment-price">${money(item.price)}</strong></span>
    </button>`;
  };

  const renderHome = () => {
    const todays = sortedAppointments().filter((item) => item.date === iso(0) && item.status !== "cancelled");
    const expected = todays.reduce((sum, item) => sum + item.price, 0);
    const earned = todays.filter((item) => item.status === "completed").reduce((sum, item) => sum + item.price, 0);
    const next = sortedAppointments().find((item) => item.date >= iso(0) && item.status === "confirmed");
    const summary = monthStats();
    const days = Array.from({ length: 10 }, (_, index) => iso(index - 5));
    const dayTotals = dailyStats();
    const values = days.map((date) => dayTotals[date]?.bookedAmount || 0);
    const max = Math.max(1000, ...values);
    const upcoming = sortedAppointments().filter((item) => item.date >= iso(0) && item.status === "confirmed").slice(0, 3);
    return `${pageHead({
      kicker: "Сегодня",
      title: `${profile.name.split(" ")[0]}, добрый день`,
      subtitle: `${weekdays[new Date().getDay()]}, ${formatDate(iso(0))} · ${todays.length} ${todays.length === 1 ? "запись" : todays.length < 5 ? "записи" : "записей"}`,
      actions: '<button class="ghost-button" data-page="calendar">Расписание</button>'
    })}
    <section class="hero-grid">
      <article class="hero-card">
        <div class="hero-top"><span class="pill">${icon.clock} ${todays.length ? "Следующее занятие" : "Свободный день"}</span><span class="small">${formatDate(iso(0))}</span></div>
        <div>
          <h2>${next ? `В ${next.time} — ${escapeHtml(next.name)}` : "Можно выдохнуть"}</h2>
          <p>${next ? `${escapeHtml(next.service)} · ${money(next.price)} · ${escapeHtml(profile.address)}` : "На сегодня записей больше нет. Самое время добавить новую."}</p>
        </div>
        <div class="hero-metrics">
          <div class="hero-metric"><strong>${todays.length}</strong><span>записи сегодня</span></div>
          <div class="hero-metric"><strong>${money(earned)}</strong><span>выручка факт</span></div>
          <div class="hero-metric"><strong>${money(expected)}</strong><span>прогноз</span></div>
        </div>
        <div><button class="primary-button" data-page="calendar">Открыть календарь ${icon.arrow}</button></div>
      </article>
      <div class="agenda-card">
        <div class="panel-head"><h2>Расписание на сегодня</h2><button class="text-button" data-page="calendar">Всё →</button></div>
        <div class="appointment-list">${todays.length ? todays.map(appointmentMarkup).join("") : '<div class="empty-state">На сегодня пока нет записей</div>'}</div>
      </div>
    </section>
    <section class="quick-row">
      <button class="quick-card" data-action="profile"><span class="quick-icon">${icon.user}</span><span>Мой профиль</span></button>
      <button class="quick-card" data-page="calendar"><span class="quick-icon">${icon.calendar}</span><span>Свободные окна</span></button>
      <button class="quick-card" data-page="clients"><span class="quick-icon">${icon.users}</span><span>Мои ученики</span></button>
      <button class="quick-card" data-page="reminders"><span class="quick-icon">${icon.bell}</span><span>Напоминания</span></button>
    </section>
    <section class="home-bottom">
      <article class="panel revenue-panel">
        <div class="panel-head"><h2>Выручка за ${monthNamesNom[new Date().getMonth()]}</h2><button class="text-button" data-page="stats">Вся статистика →</button></div>
        <strong class="revenue-amount">${money(summary.revenue)}</strong>
        <div class="bar-chart" aria-label="Выручка по дням">${days.map((date, index) => `
          <div class="chart-column" title="${money(values[index])}">
            <div class="chart-bar" style="height:${Math.max(4, values[index] / max * 100)}%"></div>
            <span class="chart-label">${dateFromKey(date).getDate()} ${monthNames[dateFromKey(date).getMonth()].slice(0, 3)}</span>
          </div>`).join("")}</div>
      </article>
      <article class="panel">
        <div class="panel-head"><h2>Скоро</h2><button class="text-button" data-page="reminders">Все →</button></div>
        <div class="mini-list">${upcoming.length ? upcoming.map((item) => `
          <div class="mini-row"><span><strong>${escapeHtml(item.name)}</strong><br>${formatDate(item.date)} · ${item.time}</span><span>${money(item.price)}</span></div>`).join("") : '<div class="empty-state">Предстоящих записей нет</div>'}</div>
      </article>
    </section>`;
  };

  const renderCalendar = () => {
    const month = state.calendarDate;
    const titleDate = `${monthNamesNom[month.getMonth()]} ${month.getFullYear()}`;
    const modeControls = `<div class="segmented" aria-label="Вид календаря">${[["month", "Месяц"], ["list", "Список"]].map(([value, label]) => `<button data-mode="${value}" class="${state.calendarMode === value ? "active" : ""}">${label}</button>`).join("")}</div>`;
    const toolbar = `<div class="calendar-toolbar"><div class="calendar-month-nav"><button class="icon-button" data-month="-1" aria-label="Предыдущий месяц">‹</button><strong>${titleDate}</strong><button class="icon-button" data-month="1" aria-label="Следующий месяц">›</button></div>${modeControls}</div>`;
    let body;
    if (state.calendarMode === "month") {
      const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
      const offset = (first.getDay() + 6) % 7;
      const gridStart = new Date(first);
      gridStart.setDate(first.getDate() - offset);
      const cells = Array.from({ length: 42 }, (_, index) => {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + index);
        return date;
      });
      body = `<div class="panel calendar-panel">
        ${toolbar}
        <div class="calendar-grid">${shortWeekdays.map((day) => `<div class="weekday">${day}</div>`).join("")}
        ${cells.map((date) => {
          const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
          const items = state.appointments.filter((item) => item.date === key && item.status !== "cancelled");
          return `<button class="day-cell ${sameMonth(date, month) ? "" : "muted-day"} ${key === iso(0) ? "today" : ""}" data-select-date="${key}">
            <span class="day-number">${date.getDate()}</span>
            ${items.length ? `<span class="day-dots">${items.slice(0, 3).map(() => '<i class="day-dot"></i>').join("")}</span><span class="day-amount">${money(items.reduce((sum, item) => sum + item.price, 0))}</span>` : ""}
          </button>`;
        }).join("")}</div></div>`;
    } else {
      const items = sortedAppointments().filter((item) => item.status !== "cancelled");
      const grouped = items.reduce((groups, item) => { (groups[item.date] ||= []).push(item); return groups; }, {});
      body = `<div class="panel">${toolbar}<div class="calendar-agenda">${Object.keys(grouped).length ? Object.entries(grouped).map(([date, list]) => `
        <section class="agenda-day"><div class="agenda-heading"><span>${dateLabel(date)}</span><span>${money(list.reduce((sum, item) => sum + item.price, 0))}</span></div><div class="appointment-list">${list.map(appointmentMarkup).join("")}</div></section>`).join("") : '<div class="empty-state">Записей пока нет</div>'}</div></div>`;
    }
    return `${pageHead({ kicker: "Расписание", title: "Календарь", subtitle: "Месяц или список — как удобнее", actions: `<button class="ghost-button" data-page="reminders">${icon.bell} Напоминания</button>` })}${body}`;
  };

  const renderStats = () => {
    const summary = monthStats();
    const max = Math.max(1000, ...Object.values(summary.days).map((day) => day.bookedAmount));
    const columns = Array.from({ length: 12 }, (_, index) => {
      const date = new Date(new Date().getFullYear(), new Date().getMonth(), index + 1, 12);
      const key = date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
      const amount = summary.days[key]?.bookedAmount || 0;
      return `<div class="chart-column" title="${money(amount)}"><div class="chart-bar" style="height:${Math.max(amount ? 7 : 3, amount / max * 100)}%"></div><span class="chart-label">${date.getDate()}</span></div>`;
    }).join("");
    const completionRate = summary.bookings ? Math.round(summary.completed / summary.bookings * 100) : 0;
    const dailyTable = `<div class="table-wrap"><table class="stats-table"><thead><tr><th>Дата</th><th>Записи</th><th>Факт</th><th>Прогноз</th></tr></thead><tbody>${Object.entries(summary.days).sort(([a], [b]) => a.localeCompare(b)).map(([date, values]) => `<tr><td>${formatDate(date, true)}</td><td>${values.bookings}</td><td>${money(values.revenue)}</td><td>${money(values.bookedAmount)}</td></tr>`).join("")}</tbody></table></div>`;
    const topClients = getClients().sort((a, b) => b.total - a.total).slice(0, 4);
    const topMax = Math.max(...topClients.map((client) => client.total), 1);
    return `${pageHead({ kicker: "Итоги", title: "Статистика", subtitle: `Результаты за ${monthNamesNom[new Date().getMonth()]}`, actions: '<button class="secondary-button" data-action="export">Экспорт CSV</button>' })}
      <div class="stat-cards">
        <div class="stat-card accent"><span>Выручка факт</span><strong>${money(summary.revenue)}</strong></div>
        <div class="stat-card"><span>Выручка прогноз</span><strong>${money(summary.bookedAmount)}</strong></div>
        <div class="stat-card"><span>Средний чек</span><strong>${money(summary.bookings ? Math.round(summary.bookedAmount / summary.bookings) : 0)}</strong></div>
        <div class="stat-card"><span>Завершено</span><strong>${summary.completed} из ${summary.bookings}</strong></div>
      </div>
      <div class="stats-grid">
        <article class="panel">
          <div class="panel-head"><h2>Выручка по дням</h2><div class="segmented"><button data-stat-mode="chart" class="${state.statsMode === "chart" ? "active" : ""}">Столбцы</button><button data-stat-mode="table" class="${state.statsMode === "table" ? "active" : ""}">Таблица</button></div></div>
          ${state.statsMode === "chart" ? `<div class="bar-chart">${columns}</div>` : dailyTable}
        </article>
        <article class="panel">
          <div class="panel-head"><h2>Показатели</h2><span class="muted small">${monthNamesNom[new Date().getMonth()]}</span></div>
          <div class="progress-list">
            <div class="progress-row"><div class="progress-meta"><span>Завершено записей</span><strong>${summary.completed}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${completionRate}%"></div></div></div>
            <div class="progress-row"><div class="progress-meta"><span>Всего записей</span><strong>${summary.bookings}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, summary.bookings * 9)}%"></div></div></div>
            <div class="progress-row"><div class="progress-meta"><span>Средний чек</span><strong>${money(summary.bookings ? Math.round(summary.bookedAmount / summary.bookings) : 0)}</strong></div></div>
            <div class="progress-row"><div class="progress-meta"><span>Учеников в базе</span><strong>${getClients().length}</strong></div></div>
          </div>
        </article>
      </div>
      <article class="panel" style="margin-top:18px">
        <div class="panel-head"><h2>Ученики по выручке</h2><button class="text-button" data-page="clients">Все ученики →</button></div>
        <div class="client-bars">${topClients.map((client) => `
          <div class="client-bar"><span>${escapeHtml(client.name)}</span><span>${money(client.total)}</span><div class="client-bar-track"><div class="client-bar-fill" style="width:${Math.max(3, client.total / topMax * 100)}%"></div></div></div>`).join("")}</div>
      </article>`;
  };

  const renderClients = () => {
    const clients = getClients().sort((a, b) => b.total - a.total);
    return `${pageHead({ kicker: "База", title: "Ученики", subtitle: `${clients.length} ученика · нажмите на карточку, чтобы изменить`, actions: '<button class="ghost-button" data-page="calendar">Расписание</button>' })}
      <div class="search-row"><div class="search-field">${icon.search}<input id="client-search" placeholder="Поиск по имени или телефону" aria-label="Поиск ученика"></div></div>
      <div class="client-list">${clients.length ? clients.map((client) => `
        <article class="client-row" data-edit-student="${escapeHtml(client.id)}" data-search="${escapeHtml((client.name + " " + client.phone).toLowerCase())}" tabindex="0" aria-label="Изменить ученика ${escapeHtml(client.name)}">
          <span class="avatar">${initials(client.name)}</span>
          <span class="client-detail"><strong>${escapeHtml(client.name)}</strong><span>${escapeHtml(client.phone)} · ${client.next ? "следующая запись " + formatDate(client.next) : "нет будущих записей"}</span></span>
          <span class="client-total"><strong>${money(client.total)}</strong>${client.count} записей</span>
          <span class="client-actions">
            <button class="icon-button" data-remind-client="${escapeHtml(client.phone)}" data-messenger="whatsapp" aria-label="Напомнить в WhatsApp">${icon.whatsapp}</button>
            <button class="icon-button" data-remind-client="${escapeHtml(client.phone)}" data-messenger="max" aria-label="Напомнить в MAX">${icon.max}</button>
          </span>
        </article>`).join("") : '<div class="empty-state">Учеников пока нет. Добавьте запись — ученик появится в базе.</div>'}</div>`;
  };

  const renderArchive = () => {
    const groups = [...state.archive]
      .sort((a, b) => b.archivedDate.localeCompare(a.archivedDate) || a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
      .reduce((result, item) => { (result[item.archivedDate] ||= []).push(item); return result; }, {});
    return `${pageHead({ kicker: "История", title: "Архив", subtitle: "Завершённые записи хранятся 30 дней, затем удаляются" })}
      <div class="archive-note">${icon.archive}<span>Архив только для просмотра. Статистика и данные учеников сохраняются, даже когда запись исчезает.</span></div>
      <div class="calendar-agenda">${Object.keys(groups).length ? Object.entries(groups).map(([date, items]) => `
        <section class="agenda-day"><div class="agenda-heading"><span>В архиве с ${formatDate(date)}</span><span>${money(items.reduce((sum, item) => sum + item.price, 0))}</span></div><div class="appointment-list">${items.map((item) => `
          <article class="archive-card">
            <span class="appointment-time"><strong>${item.time}</strong><span>${formatDate(item.date)}</span></span>
            <span class="appointment-info"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.service)} · ${money(item.price)}</span></span>
            <span class="archive-expiry">удалится<br>${formatDate(shiftKey(item.archivedDate, 30))}</span>
          </article>`).join("")}</div></section>`).join("") : '<div class="empty-state">Архив пока пуст</div>'}</div>`;
  };

  const renderReminders = () => {
    const upcoming = sortedAppointments().filter((item) => item.date >= iso(0) && item.status === "confirmed");
    return `${pageHead({ kicker: "Связь", title: "Напоминания", subtitle: "Приложение готовит текст, отправляете вы", actions: '<button class="ghost-button" data-page="calendar">Расписание</button>' })}
      <div class="info-strip">${icon.bell}<div><strong>Как это работает</strong><p>Выберите мессенджер, проверьте готовый текст и отправьте сообщение сами. Приложение ничего не отправляет автоматически.</p></div></div>
      <div class="notice-list" style="margin-top:16px">${upcoming.length ? upcoming.map((item) => `
        <article class="notice-card">
          <span class="quick-icon">${icon.bell}</span>
          <span class="notice-body"><strong>${escapeHtml(item.name)} · ${formatDate(item.date)}</strong><span>${item.time} · ${escapeHtml(item.service)} · ${item.reminderPrepared ? "сообщение уже открывали" : "напоминание не открыто"}</span></span>
          <span class="notice-actions">
            <button class="icon-button" data-remind="${escapeHtml(item.id)}" data-messenger="whatsapp" aria-label="Напомнить в WhatsApp">${icon.whatsapp}</button>
            <button class="icon-button" data-remind="${escapeHtml(item.id)}" data-messenger="max" aria-label="Напомнить в MAX">${icon.max}</button>
          </span>
        </article>`).join("") : '<div class="empty-state">Нет предстоящих записей для напоминания</div>'}</div>`;
  };

  const render = () => {
    document.querySelectorAll("[data-nav]").forEach((nav) => { nav.innerHTML = navMarkup(); });
    const railBottom = document.querySelector(".rail-bottom");
    if (railBottom) railBottom.innerHTML = profileMini();
    const mobileProfile = document.querySelector(".mobile-head .mobile-profile");
    if (mobileProfile) mobileProfile.innerHTML = avatarMarkup(profile.name);
    const templates = { home: renderHome, calendar: renderCalendar, clients: renderClients, stats: renderStats, archive: renderArchive, reminders: renderReminders };
    const view = document.getElementById("view");
    if (view) view.innerHTML = templates[state.page]();
  };

  const toast = (message) => {
    toastRoot.innerHTML = `<div class="toast" role="status">${escapeHtml(message)}</div>`;
    window.setTimeout(() => { toastRoot.innerHTML = ""; }, 3200);
  };

  const closeModal = () => { modalRoot.innerHTML = ""; };
  const openModal = (title, body) => {
    modalRoot.innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-header"><h2 id="modal-title">${escapeHtml(title)}</h2><button class="icon-button" data-action="close-modal" aria-label="Закрыть">×</button></div>
      ${body}
    </section></div>`;
  };

  const openAppointmentModal = (selectedDate = iso(0), appointment = null) => {
    const editing = Boolean(appointment);
    const value = appointment || { date: selectedDate, time: "10:00", service: "Репетиторство", price: 1000, status: "confirmed", name: "", phone: "" };
    openModal(editing ? "Изменить запись" : "Новая запись", `<form id="appointment-form" ${editing ? `data-appointment-id="${escapeHtml(appointment.id)}"` : ""}>
      <div class="form-grid">
        <div class="field full"><label for="client-name">Имя ученика</label><input id="client-name" name="name" required maxlength="70" list="student-options" placeholder="Выберите или введите имя" value="${escapeHtml(value.name)}"><datalist id="student-options">${state.students.map((student) => `<option value="${escapeHtml(student.name)}"></option>`).join("")}</datalist></div>
        <div class="field full"><label for="client-phone">Телефон для мессенджера</label><input id="client-phone" name="phone" type="tel" required maxlength="24" placeholder="+7 999 123-45-67" value="${escapeHtml(value.phone)}"></div>
        <div class="field"><label for="service-name">Услуга</label><input id="service-name" name="service" required maxlength="60" value="${escapeHtml(value.service)}"></div>
        <div class="field"><label for="appointment-price">Стоимость, ₽</label><input id="appointment-price" name="price" type="number" min="0" max="10000000" step="50" required value="${value.price}"></div>
        <div class="field"><label for="appointment-date">Дата</label><input id="appointment-date" name="date" type="date" required value="${escapeHtml(value.date)}"></div>
        <div class="field"><label for="appointment-time">Время</label><input id="appointment-time" name="time" type="time" required value="${escapeHtml(value.time)}"></div>
        <div class="field full"><label for="appointment-status">Статус записи</label><select id="appointment-status" name="status"><option value="confirmed" ${value.status === "confirmed" ? "selected" : ""}>Подтверждена</option><option value="pending" ${value.status === "pending" ? "selected" : ""}>Ожидает подтверждения</option><option value="completed" ${value.status === "completed" ? "selected" : ""}>Завершена</option></select></div>
      </div>
      <p class="form-error" id="form-error" aria-live="polite"></p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-action="close-modal">Отмена</button><button type="submit" class="primary-button">Сохранить</button></div>
    </form>`);
    const nameInput = document.getElementById("client-name");
    if (nameInput) {
      nameInput.focus();
      nameInput.addEventListener("input", (event) => {
        const selected = state.students.find((student) => student.name.toLocaleLowerCase() === event.target.value.trim().toLocaleLowerCase());
        if (selected) document.getElementById("client-phone").value = selected.phone;
        else if (!editing) document.getElementById("client-phone").value = "";
      });
    }
  };

  const openActionsModal = (id) => {
    const item = state.appointments.find((appointment) => appointment.id === id);
    if (!item) return;
    const statusAction = item.status === "pending"
      ? `<button type="button" class="secondary-button" data-appointment-status="${escapeHtml(item.id)}" data-status="confirmed">Подтвердить</button>`
      : item.status === "confirmed"
        ? `<button type="button" class="secondary-button" data-appointment-status="${escapeHtml(item.id)}" data-status="completed">Завершить</button>`
        : "";
    openModal(item.name, `<p class="modal-copy">${dateLabel(item.date)} · ${item.time} · ${escapeHtml(item.service)} · ${money(item.price)}</p>
      <div class="modal-actions" style="justify-content:flex-start">
        ${statusAction}
        <button type="button" class="primary-button" data-appointment-action="edit" data-appointment-id="${escapeHtml(item.id)}">Изменить</button>
        <button type="button" class="secondary-button" data-appointment-action="move" data-appointment-id="${escapeHtml(item.id)}">Перенести</button>
        <button type="button" class="primary-button danger-button" data-appointment-action="delete" data-appointment-id="${escapeHtml(item.id)}">Удалить</button>
      </div>`);
  };

  const openMoveModal = (id) => {
    const item = state.appointments.find((appointment) => appointment.id === id);
    if (!item) return;
    openModal("Перенести запись", `<p class="modal-copy" style="margin-bottom:16px">${escapeHtml(item.name)} · ${escapeHtml(item.service)}</p>
      <form id="move-form" data-appointment-id="${escapeHtml(item.id)}">
        <div class="form-grid"><div class="field"><label for="move-date">Новая дата</label><input id="move-date" name="date" type="date" required value="${escapeHtml(item.date)}"></div><div class="field"><label for="move-time">Новое время</label><input id="move-time" name="time" type="time" required value="${escapeHtml(item.time)}"></div></div>
        <p class="form-error" id="move-error" aria-live="polite"></p>
        <div class="modal-actions"><button type="button" class="secondary-button" data-action="close-modal">Отмена</button><button type="submit" class="primary-button">Сохранить время</button></div>
      </form>`);
    const input = document.getElementById("move-date");
    if (input) input.focus();
  };

  const openDeleteAppointment = (id) => {
    const item = state.appointments.find((appointment) => appointment.id === id);
    if (!item) return;
    openModal("Удалить запись?", `<p class="modal-copy">${escapeHtml(item.name)} · ${formatDate(item.date)} в ${item.time}. Это действие нельзя отменить.</p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-action="close-modal">Оставить</button><button type="button" class="primary-button danger-button" data-action="delete-appointment" data-appointment-id="${escapeHtml(item.id)}">Удалить запись</button></div>`);
  };

  const openStudentModal = (id) => {
    const student = state.students.find((item) => item.id === id);
    if (!student) return;
    openModal("Ученик", `<form id="student-form" data-student-id="${escapeHtml(student.id)}">
      <div class="form-grid">
        <div class="field full"><label for="student-name">Имя ученика</label><input id="student-name" name="name" required maxlength="70" value="${escapeHtml(student.name)}"></div>
        <div class="field full"><label for="student-phone">Телефон ученика</label><input id="student-phone" name="phone" type="tel" required maxlength="24" value="${escapeHtml(student.phone)}"></div>
      </div>
      <p class="form-error" id="student-error" aria-live="polite"></p>
      <div class="modal-actions" style="justify-content:space-between"><button type="button" class="text-button" data-action="confirm-delete-student" data-student-id="${escapeHtml(student.id)}" style="color:var(--danger)">Удалить ученика</button><span style="display:flex;gap:8px"><button type="button" class="secondary-button" data-action="close-modal">Отмена</button><button type="submit" class="primary-button">Сохранить</button></span></div>
    </form>`);
    const input = document.getElementById("student-name");
    if (input) input.focus();
  };

  const openDeleteStudent = (id) => {
    const student = state.students.find((item) => item.id === id);
    if (!student) return;
    openModal("Удалить ученика?", `<p class="modal-copy">Будущие подтверждённые записи ученика ${escapeHtml(student.name)} тоже будут удалены. История завершённых занятий сохранится.</p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-action="edit-student" data-student-id="${escapeHtml(student.id)}">Назад</button><button type="button" class="primary-button danger-button" data-action="delete-student" data-student-id="${escapeHtml(student.id)}">Удалить</button></div>`);
  };

  const openProfileModal = () => {
    profileDraftPhoto = profile.photo || "";
    openModal("Личный профиль", `<form id="profile-form">
      <div class="form-grid">
        <div class="field full"><label for="profile-photo">Фотография профиля</label><div class="profile-photo-field"><span id="profile-photo-preview">${draftAvatarMarkup()}</span><span class="profile-photo-controls"><input id="profile-photo" name="photo" type="file" accept="image/*"><button type="button" class="text-button" data-action="remove-profile-photo" ${profileDraftPhoto ? "" : "hidden"}>Удалить фото</button><span class="muted small">Фото хранится только на этом устройстве</span></span></div></div>
        <div class="field full"><label for="profile-name">Ваше имя</label><input id="profile-name" name="name" required maxlength="70" value="${escapeHtml(profile.name)}"></div>
        <div class="field full"><label for="profile-specialty">Профессия или занятие</label><input id="profile-specialty" name="specialty" maxlength="70" value="${escapeHtml(profile.specialty)}"></div>
        <div class="field full"><label for="profile-experience">Опыт работы</label><input id="profile-experience" name="experience" maxlength="30" value="${escapeHtml(profile.experience)}"></div>
        <div class="field full"><label for="profile-reminder-teacher">Как указать преподавателя в напоминании</label><input id="profile-reminder-teacher" name="reminderTeacher" required maxlength="70" value="${escapeHtml(profile.reminderTeacher)}"></div>
        <div class="field full"><label for="profile-address">Адрес занятий</label><input id="profile-address" name="address" required maxlength="180" value="${escapeHtml(profile.address)}"></div>
        <div class="field full"><label for="profile-contact-phone">Контактный телефон преподавателя</label><input id="profile-contact-phone" name="contactPhone" type="tel" required maxlength="24" value="${escapeHtml(profile.contactPhone)}"></div>
      </div>
      <p class="form-error" id="profile-error" aria-live="polite"></p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-action="close-modal">Отмена</button><button type="submit" class="primary-button">Сохранить профиль</button></div>
    </form>`);
    const input = document.getElementById("profile-name");
    if (input) input.focus();
  };

  let activeReminder = null;
  const buildReminderText = (item) => {
    const d = dateFromKey(item.date);
    const dateText = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
    return `Вы записаны к преподавателю ${profile.reminderTeacher} на ${dateText} в ${item.time} (${weekdays[d.getDay()]})\n\nУслуга: ${item.service}\nСтоимость услуги: ${money(item.price)}\nАдрес: ${profile.address}\n\nКонтакт преподавателя: ${profile.contactPhone}`;
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    }
  };
  const openReminderModal = (item, messenger, client = null) => {
    const text = item
      ? buildReminderText(item)
      : `Здравствуйте, ${client.name}! Буду рада видеть вас снова. Напишите, если захотите записаться на занятие.`;
    activeReminder = {
      id: item?.id || "",
      messenger,
      text,
      phone: item?.phone || client?.phone || "",
      name: item?.name || client?.name || ""
    };
    const messengerLabel = messenger === "max" ? "MAX" : "WhatsApp";
    openModal(`Напоминание · ${messengerLabel}`, `<p class="modal-copy" style="margin-bottom:12px">${escapeHtml(activeReminder.name)}${item ? ` · ${formatDate(item.date)} в ${item.time}` : ""}</p>
      <textarea class="reminder-text" readonly aria-label="Текст напоминания">${escapeHtml(text)}</textarea>
      <p class="modal-copy" style="margin-top:10px">Проверьте текст и откройте мессенджер — сообщение нужно отправить вручную.</p>
      <div class="modal-actions"><button type="button" class="secondary-button" data-action="copy-reminder">Скопировать текст</button><button type="button" class="primary-button" data-action="open-reminder">Открыть ${messengerLabel}</button></div>`);
    toast("Текст напоминания готов");
  };

  const downloadCsv = () => {
    const activeRows = sortedAppointments().map((item) => [item.date, item.time, item.name, item.phone, item.service, item.price, statusText(item.status), "Активные"]);
    const archivedRows = [...state.archive].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).map((item) => [item.date, item.time, item.name, item.phone, item.service, item.price, statusText(item.status), "Архив"]);
    const rows = [["Дата", "Время", "Ученик", "Телефон", "Услуга", "Стоимость", "Статус", "Раздел"], ...activeRows, ...archivedRows];
    const csv = "\uFEFF" + rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "zapisi.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    toast("Файл с записями сохранён");
  };

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-page], [data-action], [data-mode], [data-month], [data-stat-mode], [data-select-date], [data-appointment], [data-appointment-action], [data-appointment-status], [data-edit-student], [data-remind], [data-remind-client]");
    if (!target) return;
    if (target.dataset.page) {
      state.page = target.dataset.page;
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    if (target.dataset.action === "add") { openAppointmentModal(); return; }
    if (target.dataset.action === "profile") { openProfileModal(); return; }
    if (target.dataset.action === "remove-profile-photo") {
      profileDraftPhoto = "";
      document.getElementById("profile-photo-preview").innerHTML = draftAvatarMarkup();
      target.hidden = true;
      document.getElementById("profile-photo").value = "";
      return;
    }
    if (target.dataset.action === "copy-reminder" && activeReminder) {
      const reminder = activeReminder;
      copyText(reminder.text).then((copied) => {
        toast(copied ? "Текст напоминания скопирован" : "Не удалось скопировать текст");
      });
      if (reminder.id) {
        const item = state.appointments.find((appointment) => appointment.id === reminder.id);
        if (item) item.reminderPrepared = true;
      }
      closeModal();
      render();
      return;
    }
    if (target.dataset.action === "open-reminder" && activeReminder) {
      const reminder = activeReminder;
      if (reminder.messenger === "max") {
        if (typeof navigator.share === "function") {
          navigator.share({ text: reminder.text }).catch(() => copyText(reminder.text));
        } else {
          copyText(reminder.text);
          window.open("https://max.ru/", "_blank", "noopener,noreferrer");
        }
        toast("Текст для MAX готов. Отправьте сообщение вручную.");
      } else {
        const digits = reminder.phone.replace(/\D/g, "");
        if (!digits) {
          toast("Для ученика не указан телефон");
          return;
        }
        window.open(`https://wa.me/${digits}?text=${encodeURIComponent(reminder.text)}`, "_blank", "noopener,noreferrer");
        toast("Открыли WhatsApp с готовым текстом. Отправьте сообщение вручную.");
      }
      if (reminder.id) {
        const item = state.appointments.find((appointment) => appointment.id === reminder.id);
        if (item) item.reminderPrepared = true;
      }
      closeModal();
      render();
      return;
    }
    if (target.dataset.action === "close-modal") { closeModal(); return; }
    if (target.dataset.action === "export") { downloadCsv(); return; }
    if (target.dataset.action === "delete-appointment") {
      const item = state.appointments.find((appointment) => appointment.id === target.dataset.appointmentId);
      if (item) recordRetiredStats(item);
      state.appointments = state.appointments.filter((entry) => entry.id !== target.dataset.appointmentId);
      closeModal();
      render();
      toast("Запись удалена");
      return;
    }
    if (target.dataset.action === "confirm-delete-student") { openDeleteStudent(target.dataset.studentId); return; }
    if (target.dataset.action === "delete-student") {
      const student = state.students.find((item) => item.id === target.dataset.studentId);
      if (student) {
        state.students = state.students.filter((item) => item.id !== student.id);
        state.appointments = state.appointments.filter((item) => item.phone !== student.phone || item.status !== "confirmed" || item.date < iso(0));
        closeModal();
        render();
        toast("Ученик удалён");
      }
      return;
    }
    if (target.dataset.mode) { state.calendarMode = target.dataset.mode; render(); return; }
    if (target.dataset.statMode) { state.statsMode = target.dataset.statMode; render(); return; }
    if (target.dataset.month) {
      state.calendarDate = new Date(state.calendarDate.getFullYear(), state.calendarDate.getMonth() + Number(target.dataset.month), 1);
      render();
      return;
    }
    if (target.dataset.selectDate) { openAppointmentModal(target.dataset.selectDate); return; }
    if (target.dataset.remind) {
      const item = state.appointments.find((appointment) => appointment.id === target.dataset.remind);
      if (item) openReminderModal(item, target.dataset.messenger);
      return;
    }
    if (target.dataset.remindClient) {
      const client = getClients().find((item) => item.phone === target.dataset.remindClient);
      if (!client) {
        toast("Ученик не найден");
        return;
      }
      const appointment = sortedAppointments().find((item) => item.phone === client.phone && item.status === "confirmed" && item.date >= iso(0));
      openReminderModal(appointment || null, target.dataset.messenger, client);
      return;
    }
    if (target.dataset.appointment && !target.dataset.appointmentAction && !target.dataset.appointmentStatus) {
      openActionsModal(target.dataset.appointment);
      return;
    }
    if (target.dataset.appointmentAction) {
      if (target.dataset.appointmentAction === "edit") {
        const item = state.appointments.find((appointment) => appointment.id === target.dataset.appointmentId);
        if (item) openAppointmentModal(item.date, item);
      } else if (target.dataset.appointmentAction === "move") {
        openMoveModal(target.dataset.appointmentId);
      } else if (target.dataset.appointmentAction === "delete") {
        openDeleteAppointment(target.dataset.appointmentId);
      }
      return;
    }
    if (target.dataset.editStudent) { openStudentModal(target.dataset.editStudent); return; }
    if (target.dataset.appointmentStatus) {
      const item = state.appointments.find((appointment) => appointment.id === target.dataset.appointmentStatus);
      if (item) {
        const allowed = (item.status === "pending" && target.dataset.status === "confirmed")
          || (item.status === "confirmed" && target.dataset.status === "completed");
        if (!allowed) {
          closeModal();
          render();
          toast("Статус записи уже изменился");
          return;
        }
        item.status = target.dataset.status;
        if (item.status === "completed" && !item.completedDate) item.completedDate = iso(0);
        closeModal();
        render();
        toast(item.status === "completed" ? "Запись отмечена завершённой" : "Запись подтверждена");
      }
    }
  });

  modalRoot.addEventListener("click", (event) => {
    if (event.target.classList.contains("modal-backdrop")) closeModal();
  });

  modalRoot.addEventListener("change", async (event) => {
    if (event.target.id !== "profile-photo") return;
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const error = document.getElementById("profile-error");
    if (!file.type.startsWith("image/")) {
      error.textContent = "Выберите файл изображения.";
      event.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      error.textContent = "Размер фотографии не должен превышать 10 МБ.";
      event.target.value = "";
      return;
    }
    try {
      const imageUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = imageUrl;
      try {
        await image.decode();
      } finally {
        URL.revokeObjectURL(imageUrl);
      }
      const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      profileDraftPhoto = canvas.toDataURL("image/jpeg", 0.82);
      document.getElementById("profile-photo-preview").innerHTML = draftAvatarMarkup();
      const removeButton = document.querySelector('[data-action="remove-profile-photo"]');
      if (removeButton) removeButton.hidden = false;
      error.textContent = "";
    } catch (readError) {
      error.textContent = "Не удалось открыть изображение. Попробуйте выбрать другой файл.";
    }
    event.target.value = "";
  });

  document.addEventListener("input", (event) => {
    if (event.target.id !== "client-search") return;
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll(".client-row").forEach((row) => {
      row.hidden = query && !row.dataset.search.includes(query);
    });
  });

  document.addEventListener("submit", (event) => {
    if (event.target.id === "profile-form") {
      event.preventDefault();
      const data = new FormData(event.target);
      profile.name = String(data.get("name") || "").trim();
      profile.specialty = String(data.get("specialty") || "").trim();
      profile.experience = String(data.get("experience") || "").trim();
      profile.reminderTeacher = String(data.get("reminderTeacher") || "").trim();
      profile.address = String(data.get("address") || "").trim();
      profile.contactPhone = String(data.get("contactPhone") || "").trim();
      profile.photo = profileDraftPhoto;
      closeModal();
      render();
      toast("Профиль сохранён");
      return;
    }
    if (event.target.id === "student-form") {
      event.preventDefault();
      const data = new FormData(event.target);
      const student = state.students.find((item) => item.id === event.target.dataset.studentId);
      if (!student) return;
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      if (phone.replace(/\D/g, "").length < 10) {
        document.getElementById("student-error").textContent = "Проверьте номер телефона — нужно не менее 10 цифр.";
        return;
      }
      if (state.students.some((item) => item.id !== student.id && item.phone === phone)) {
        document.getElementById("student-error").textContent = "Ученик с таким номером уже есть в списке.";
        return;
      }
      const oldPhone = student.phone;
      student.name = name;
      student.phone = phone;
      syncStudentIdentity(oldPhone, phone, name);
      closeModal();
      render();
      toast("Данные ученика сохранены");
      return;
    }
    if (event.target.id === "move-form") {
      event.preventDefault();
      const data = new FormData(event.target);
      const item = state.appointments.find((appointment) => appointment.id === event.target.dataset.appointmentId);
      if (!item) return;
      item.date = String(data.get("date"));
      item.time = String(data.get("time"));
      closeModal();
      render();
      toast("Запись перенесена");
      return;
    }
    if (event.target.id !== "appointment-form") return;
    event.preventDefault();
    const data = new FormData(event.target);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (phone.replace(/\D/g, "").length < 10) {
      document.getElementById("form-error").textContent = "Проверьте номер телефона — нужно не менее 10 цифр.";
      return;
    }
    const editingId = event.target.dataset.appointmentId;
    const item = state.appointments.find((appointment) => appointment.id === editingId);
    const existingStudent = state.students.find((student) => student.phone === phone);
    if (existingStudent) {
      existingStudent.name = name;
      syncStudentIdentity(phone, phone, name);
    } else {
      state.students.push({ id: "s" + Date.now(), name, phone });
    }
    const values = {
      name,
      phone,
      service: String(data.get("service")).trim(),
      price: Number(data.get("price")),
      date: String(data.get("date")),
      time: String(data.get("time")),
      status: String(data.get("status"))
    };
    if (item) {
      Object.assign(item, values);
      if (values.status === "completed") item.completedDate = iso(0);
      else delete item.completedDate;
    } else {
      state.appointments.push({ id: "a" + Date.now(), ...values, reminderPrepared: false, ...(values.status === "completed" ? { completedDate: iso(0) } : {}) });
    }
    closeModal();
    render();
    toast(item ? "Запись изменена" : "Запись добавлена");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
    if ((event.key === "Enter" || event.key === " ") && event.target.matches("[data-edit-student]")) {
      event.preventDefault();
      openStudentModal(event.target.dataset.editStudent);
    }
  });

  app.innerHTML = `
    <div class="app-shell">
      <aside class="rail">
        ${brandBlock()}
        <div class="rail-label">Рабочий стол</div>
        <nav class="nav" data-nav="rail"></nav>
        <div class="rail-bottom">${profileMini()}</div>
      </aside>
      <div class="workspace">
        <header class="topbar">
          <div class="topbar-brand">${brandBlock()}</div>
          <nav class="nav" data-nav="top"></nav>
          <div class="topbar-actions"><button class="icon-button" data-action="profile" aria-label="Профиль">${icon.user}</button></div>
        </header>
        <div class="mobile-head">${brandBlock()}<button class="mobile-profile" data-action="profile" aria-label="Профиль">${avatarMarkup(profile.name)}</button></div>
        <main class="main"><div id="view"></div></main>
        <nav class="bottom-nav" data-nav="bottom"></nav>
      </div>
      <div class="variant-switcher"><span>Вариант ${variant}</span>${[1, 2, 3, 4].map((number) => `<a href="variant-${number}.html" class="${String(number) === String(variant) ? "active" : ""}" title="Вариант ${number}">${number}</a>`).join("")}</div>
    </div>`;
  render();
})();
