/* Единый портал мероприятий ТУСУР — общий модуль:
   хранилище данных, авторизация и роли, шапка, модальные окна, утилиты.
   Данные хранятся в localStorage (прототип без сервера). */

const CATEGORIES = {
  vuz:     { name: 'ВУЗ',         color: 'var(--cat-vuz)' },
  sport:   { name: 'Спорт',       color: 'var(--cat-sport)' },
  fac:     { name: 'Факультеты',  color: 'var(--cat-fac)' },
  art:     { name: 'Творчество',  color: 'var(--cat-art)' },
  science: { name: 'Наука',       color: 'var(--cat-science)' },
  youth:   { name: 'Молодёжь',    color: 'var(--cat-youth)' },
};

const ROLES = { guest: 'Гость', user: 'Участник', admin: 'Администратор' };

const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const WEEKDAYS = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];

const KEYS = { events: 'tep_events', users: 'tep_users', session: 'tep_session', regs: 'tep_regs', favs: 'tep_favs' };
const DATA_VERSION = '1';

/* ---------- Утилиты ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function uid() { return Math.random().toString(36).slice(2, 9); }
function iso(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function parseIso(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function fmtShort(s) { const d = parseIso(s); return d.toLocaleDateString('ru-RU'); }
function fmtLong(s) { const d = parseIso(s); return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]} ${d.getFullYear()}`; }
function isPast(ev) { return parseIso(ev.endDate || ev.date) < today(); }
function initials(name) {
  const parts = String(name || '').trim().split(/\s+/);
  // «Иванов Иван Олегович» → «И.О.» (как в макете: инициалы имени и отчества)
  if (parts.length >= 3) return `${parts[1][0]}.${parts[2][0]}.`;
  if (parts.length === 2) return `${parts[1][0]}.`;
  return parts[0] ? parts[0][0] + '.' : '?';
}

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* хранилище недоступно */ }
}

/* ---------- Демо-данные ---------- */
function seedEvents() {
  const t = today();
  const d = n => iso(addDays(t, n));
  const FORM = 'https://forms.yandex.ru/u/000000000000000000000000/';
  return [
    {
      id: 'test-1', title: 'Мероприятие ТЕСТ 1', cover: 'ТЕСТ 1', category: 'vuz',
      date: d(0), start: '10:00', endDate: d(0), end: '12:00',
      place: 'ТУСУР, пр. Ленина, 40 (Главный корпус), ауд. 129',
      short: 'Описание тестового мероприятия по направлению ВУЗ.',
      description: 'Тестовое мероприятие для проверки работы афиши.\nЗдесь размещается подробное описание события.',
      program: [], formUrl: FORM, status: 'published', clicks: 14,
    },
    {
      id: 'test-2', title: 'Мероприятие ТЕСТ 2', cover: 'ТЕСТ 2', category: 'sport',
      date: d(1), start: '15:00', endDate: d(1), end: '18:00',
      place: 'Спорткомплекс ТУСУР, ул. Вершинина, 74',
      short: 'Описание тестового спортивного события университета.',
      description: 'Спортивное событие университета. Приглашаются команды всех факультетов.',
      program: [], formUrl: FORM, status: 'published', clicks: 32,
    },
    {
      id: 'test-3', title: 'Мероприятие ТЕСТ 3', cover: 'ТЕСТ 3', category: 'science',
      date: d(2), start: '11:00', endDate: d(2), end: '17:00',
      place: 'ТУСУР, ул. Вершинина, 47 (ФЭТ), ауд. 302',
      short: 'Описание тестовой научной конференции студентов.',
      description: 'Научная конференция студентов и аспирантов.',
      program: [], formUrl: FORM, status: 'published', clicks: 9,
    },
    {
      id: 'math-speakers', title: 'Встреча спикеров по математике', cover: 'Наука: Математика', category: 'science',
      date: d(4), start: '12:00', endDate: d(4), end: '16:00',
      place: 'ТУСУР, ул. Вершинина, 74 (Корпус ФВС), ауд. 101',
      short: 'Открытая встреча, посвящённая актуальным проблемам современной и прикладной математики.',
      description: 'Описание: тестовая страница.\nПриглашаем всех желающих принять участие в открытой встрече, посвящённой актуальным проблемам современной и прикладной математики. В рамках мероприятия выступят ведущие преподаватели и приглашенные эксперты.',
      program: [
        { from: '12:00', to: '12:15', title: 'Торжественное открытие', note: 'Приветственное слово организаторов. Аудитория 101.' },
        { from: '12:15', to: '13:30', title: 'Лекция 1: Современная алгебра и криптография', note: 'Спикер: профессор кафедры математики.' },
        { from: '13:30', to: '14:00', title: 'Кофе-брейк', note: 'Неформальное общение в холле корпуса ФВС.', isBreak: true },
        { from: '14:00', to: '15:30', title: 'Лекция 2: Прикладная математика в IT', note: 'Разбор реальных кейсов анализа данных и машинного обучения.' },
        { from: '15:30', to: '16:00', title: 'Круглый стол и вопросы', note: 'Обсуждение с участниками, закрытие встречи.' },
      ],
      formUrl: FORM, status: 'published', clicks: 47,
    },
    {
      id: 'fet-open', title: 'День открытых дверей ФЭТ', cover: 'Открытые двери ФЭТ', category: 'fac',
      date: d(3), start: '13:00', endDate: d(3), end: '16:00',
      place: 'ТУСУР, ул. Вершинина, 47, холл 1 этажа',
      short: 'Знакомство с лабораториями и образовательными программами факультета электронной техники.',
      description: 'Экскурсии по лабораториям, встречи с преподавателями и студентами факультета.',
      program: [
        { from: '13:00', to: '13:30', title: 'Приветствие декана', note: '' },
        { from: '13:30', to: '15:00', title: 'Экскурсии по лабораториям', note: 'Группы по 15 человек.' },
        { from: '15:00', to: '16:00', title: 'Ответы на вопросы', note: '' },
      ],
      formUrl: FORM, status: 'published', clicks: 21,
    },
    {
      id: 'art-fest', title: 'Фестиваль студенческого творчества «Весна в октябре»', cover: 'Фестиваль творчества', category: 'art',
      date: d(5), start: '18:00', endDate: d(5), end: '21:00',
      place: 'Студенческий клуб ТУСУР, ул. Красноармейская, 146',
      short: 'Вокал, танцы, театральные постановки — выступления творческих коллективов.',
      description: 'Ежегодный фестиваль, на котором выступают творческие коллективы университета.',
      program: [], formUrl: FORM, status: 'published', clicks: 63,
    },
    {
      id: 'youth-forum', title: 'Молодёжный форум «Лидеры ТУСУРа»', cover: 'Лидеры ТУСУРа', category: 'youth',
      date: d(6), start: '10:00', endDate: d(7), end: '17:00',
      place: 'ТУСУР, пр. Ленина, 40, актовый зал',
      short: 'Двухдневный форум для активистов студенческих объединений.',
      description: 'Тренинги, мастер-классы и проектные сессии для лидеров студенческих объединений.',
      program: [], formUrl: '', status: 'published', clicks: 0,
    },
    {
      id: 'chess', title: 'Турнир по шахматам среди факультетов', cover: 'Шахматный турнир', category: 'sport',
      date: d(8), start: '14:00', endDate: d(8), end: '19:00',
      place: 'ТУСУР, ул. Вершинина, 74, ауд. 410',
      short: 'Командный турнир по быстрым шахматам.',
      description: 'Команды по 4 человека от каждого факультета.',
      program: [], formUrl: FORM, status: 'published', clicks: 12,
    },
    {
      id: 'hackathon', title: 'Хакатон TUSUR Code', cover: 'TUSUR Code', category: 'vuz',
      date: d(10), start: '10:00', endDate: d(11), end: '18:00',
      place: 'Студенческий бизнес-инкубатор ТУСУР',
      short: '36 часов командной разработки решений для индустриальных партнёров.',
      description: 'Командный хакатон с кейсами от партнёров университета.',
      program: [], formUrl: FORM, status: 'draft', clicks: 0,
    },
    {
      id: 'past-lecture', title: 'Открытая лекция «Радиотехника будущего»', cover: 'Радиотехника будущего', category: 'science',
      date: d(-6), start: '16:00', endDate: d(-6), end: '17:30',
      place: 'ТУСУР, пр. Ленина, 40, ауд. 201',
      short: 'Лекция приглашённого эксперта о трендах радиотехники.',
      description: 'Запись лекции будет доступна в группе университета.',
      program: [], formUrl: FORM, status: 'published', clicks: 88,
    },
  ];
}

function seedUsers() {
  return [
    { email: 'student@tusur.ru', password: 'student', name: 'Иванов Иван Олегович', role: 'user', faculty: 'ФСУ', group: '431-1' },
    { email: 'admin@tusur.ru',   password: 'admin',   name: 'Петрова Анна Сергеевна', role: 'admin', faculty: 'Управление молодёжной политики', group: '' },
  ];
}

function ensureData() {
  if (localStorage.getItem('tep_version') !== DATA_VERSION || !read(KEYS.events, null)) {
    write(KEYS.events, seedEvents());
    write(KEYS.users, seedUsers());
    write(KEYS.regs, { 'student@tusur.ru': { 'test-2': Date.now(), 'past-lecture': Date.now() - 864e6 } });
    write(KEYS.favs, { 'student@tusur.ru': ['art-fest'] });
    try { localStorage.setItem('tep_version', DATA_VERSION); } catch { /* ignore */ }
  }
}
function resetData() { try { localStorage.removeItem('tep_version'); } catch { /* ignore */ } ensureData(); }

/* ---------- Хранилище ---------- */
const Store = {
  events() { return read(KEYS.events, []); },
  saveEvents(list) { write(KEYS.events, list); },
  event(id) { return this.events().find(e => e.id === id); },
  upsertEvent(ev) {
    const list = this.events();
    const i = list.findIndex(e => e.id === ev.id);
    if (i >= 0) list[i] = ev; else list.push(ev);
    this.saveEvents(list);
  },
  deleteEvent(id) {
    this.saveEvents(this.events().filter(e => e.id !== id));
    const regs = read(KEYS.regs, {});
    Object.values(regs).forEach(r => delete r[id]);
    write(KEYS.regs, regs);
  },
  // Публичный список: только опубликованные, отсортированные по дате
  published() { return this.events().filter(e => e.status === 'published').sort(byDate); },

  users() { return read(KEYS.users, []); },
  saveUsers(list) { write(KEYS.users, list); },
  user(email) { return this.users().find(u => u.email === email); },

  regs(email) { return read(KEYS.regs, {})[email] || {}; },
  setReg(email, id, on) {
    const all = read(KEYS.regs, {});
    all[email] = all[email] || {};
    if (on) all[email][id] = Date.now(); else delete all[email][id];
    write(KEYS.regs, all);
  },
  regCount(id) { return Object.values(read(KEYS.regs, {})).filter(r => r[id]).length; },

  favs(email) { return read(KEYS.favs, {})[email] || []; },
  toggleFav(email, id) {
    const all = read(KEYS.favs, {});
    const set = new Set(all[email] || []);
    set.has(id) ? set.delete(id) : set.add(id);
    all[email] = [...set];
    write(KEYS.favs, all);
    return set.has(id);
  },
};
function byDate(a, b) { return (a.date + a.start).localeCompare(b.date + b.start); }

/* ---------- Авторизация ---------- */
const Auth = {
  current() {
    let email = null;
    try { email = localStorage.getItem(KEYS.session); } catch { /* ignore */ }
    return email ? Store.user(email) || null : null;
  },
  role() { const u = this.current(); return u ? u.role : 'guest'; },
  login(email, password) {
    const u = Store.user(email.trim().toLowerCase());
    if (!u || u.password !== password) return null;
    try { localStorage.setItem(KEYS.session, u.email); } catch { /* ignore */ }
    return u;
  },
  register(data) {
    const email = data.email.trim().toLowerCase();
    if (Store.user(email)) return { error: 'Пользователь с таким e-mail уже зарегистрирован' };
    const users = Store.users();
    const u = { email, password: data.password, name: data.name.trim(), role: 'user', faculty: data.faculty || '', group: data.group || '' };
    users.push(u);
    Store.saveUsers(users);
    try { localStorage.setItem(KEYS.session, email); } catch { /* ignore */ }
    return { user: u };
  },
  logout() { try { localStorage.removeItem(KEYS.session); } catch { /* ignore */ } },
};

/* ---------- Отрисовка общих элементов ---------- */
function coverHtml(ev, withChip = true) {
  const cat = CATEGORIES[ev.category] || CATEGORIES.vuz;
  const bg = ev.image ? `<img src="${esc(ev.image)}" alt="">` : '';
  return `<div class="cover" style="background:${cat.color}">
    ${bg}
    ${withChip ? `<span class="chip">${esc(cat.name)}</span>` : ''}
    ${ev.image ? '' : `<div class="cover__title ${(ev.cover || ev.title).length > 12 ? 'cover__title--long' : ''}">${esc(ev.cover || ev.title)}</div>`}
  </div>`;
}

function cardHtml(ev) {
  const user = Auth.current();
  const fav = user && Store.favs(user.email).includes(ev.id);
  const reg = user && Store.regs(user.email)[ev.id];
  const tags = [];
  if (isPast(ev)) tags.push('<span class="tag tag--off">Завершено</span>');
  else if (!ev.formUrl) tags.push('<span class="tag tag--warn">Регистрация скоро</span>');
  if (reg) tags.push('<span class="tag tag--ok">✓ Вы записаны</span>');
  return `<article class="card">
    <a href="event.html?id=${encodeURIComponent(ev.id)}">${coverHtml(ev)}</a>
    <div class="card__body">
      <div class="card__date">${fmtShort(ev.date)}${ev.endDate && ev.endDate !== ev.date ? ' – ' + fmtShort(ev.endDate) : ''}</div>
      <a class="card__title" href="event.html?id=${encodeURIComponent(ev.id)}">${esc(ev.title)}</a>
      <div class="card__desc">${esc(ev.short)}</div>
      ${(tags.length || user) ? `<div class="card__foot">${tags.join('')}
        ${user ? `<button class="fav ${fav ? 'on' : ''}" data-fav="${esc(ev.id)}" title="${fav ? 'Убрать из избранного' : 'В избранное'}" aria-label="Избранное">★</button>` : ''}
      </div>` : ''}
    </div>
  </article>`;
}

// Делегированный обработчик «звёздочек» избранного
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  const u = Auth.current();
  if (!u) return openLogin();
  const on = Store.toggleFav(u.email, b.dataset.fav);
  b.classList.toggle('on', on);
  toast(on ? 'Добавлено в избранное' : 'Удалено из избранного');
});

const USER_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-5 0-9 2.5-9 5.5V22h18v-2.5C21 16.5 17 14 12 14Z"/></svg>';

function renderHeader() {
  const params = new URLSearchParams(location.search);
  const activeCat = params.get('cat');
  const u = Auth.current();
  const nav = Object.entries(CATEGORIES)
    .map(([k, c]) => `<a href="index.html?cat=${k}" class="${activeCat === k ? 'active' : ''}">${c.name}</a>`).join('');

  let userBlock;
  if (!u) {
    userBlock = `<button class="user__btn" id="userBtn"><span class="avatar">${USER_ICON}</span><span class="user__name">Войти</span></button>`;
  } else {
    userBlock = `<button class="user__btn" id="userBtn" aria-haspopup="true">
        <span class="avatar">${USER_ICON}</span><span class="user__name">${esc(initials(u.name))}</span><span class="user__chev">▼</span>
      </button>
      <div class="menu hidden" id="userMenu">
        <div class="menu__head"><b>${esc(u.name)}</b><span>${esc(u.email)}</span>
          ${u.role === 'admin' ? '<div style="margin-top:6px"><span class="role-badge">Администратор</span></div>' : ''}
        </div>
        <a href="cabinet.html">Личный кабинет</a>
        <a href="cabinet.html#regs">Мои мероприятия</a>
        <a href="cabinet.html#favs">Избранное</a>
        ${u.role === 'admin' ? '<a href="admin.html">Панель администратора</a><a href="admin.html#new">+ Создать мероприятие</a>' : ''}
        <button class="danger" id="logoutBtn">Выйти</button>
      </div>`;
  }

  const header = document.createElement('header');
  header.className = 'header';
  header.innerHTML = `<div class="header__inner">
      <a class="logo" href="index.html"><span class="logo__mark">ТУСУР</span><span class="logo__text">Единый портал<br>мероприятий</span></a>
      <nav class="nav" id="nav">${nav}</nav>
      <button class="burger" id="burger" aria-label="Меню">☰</button>
      <div class="user">${userBlock}</div>
    </div>`;
  document.body.prepend(header);

  $('#burger').onclick = () => $('#nav').classList.toggle('open');
  $('#userBtn').onclick = e => {
    if (!u) return openLogin();
    e.stopPropagation();
    $('#userMenu').classList.toggle('hidden');
  };
  document.addEventListener('click', e => {
    const m = $('#userMenu');
    if (m && !m.contains(e.target)) m.classList.add('hidden');
  });
  const lo = $('#logoutBtn');
  if (lo) lo.onclick = () => { Auth.logout(); location.href = 'index.html'; };
}

function renderFooter() {
  const f = document.createElement('footer');
  f.className = 'footer';
  f.innerHTML = `<div class="container">
    <span>© ${new Date().getFullYear()} ТУСУР — Томский государственный университет систем управления и радиоэлектроники</span>
    <span>Учебный проект (ОПД) · не является официальным сайтом ТУСУР · регистрация через Яндекс Формы</span>
  </div>`;
  document.body.append(f);
}

/* ---------- Модальные окна ---------- */
function modal(html, onMount) {
  const wrap = document.createElement('div');
  wrap.className = 'modal';
  wrap.innerHTML = `<div class="modal__box" role="dialog" aria-modal="true"><button class="modal__close" aria-label="Закрыть">×</button>${html}</div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  $('.modal__close', wrap).onclick = close;
  document.addEventListener('keydown', onKey);
  document.body.append(wrap);
  onMount && onMount(wrap, close);
  const first = $('input', wrap);
  first && first.focus();
  return close;
}

function openLogin(after) {
  modal(`<h3>Вход на портал</h3>
    <p>Войдите, чтобы сохранять мероприятия в личном кабинете и добавлять их в избранное.</p>
    <div class="demo">Демо-доступ:
      <button data-demo="student@tusur.ru|student">участник</button> ·
      <button data-demo="admin@tusur.ru|admin">администратор</button>
    </div>
    <form id="loginForm">
      <div class="field"><label>E-mail</label><input name="email" type="email" required autocomplete="username"></div>
      <div class="field"><label>Пароль</label><input name="password" type="password" required autocomplete="current-password"></div>
      <div class="error hidden" id="loginErr">Неверный e-mail или пароль</div>
      <button class="btn btn--primary btn--block">Войти</button>
    </form>
    <div class="modal__alt">Нет аккаунта? <button id="toSignup">Зарегистрироваться на портале</button></div>`,
  (box, close) => {
    const form = $('#loginForm', box);
    $$('[data-demo]', box).forEach(b => b.onclick = () => {
      const [em, pw] = b.dataset.demo.split('|');
      form.email.value = em; form.password.value = pw;
    });
    form.onsubmit = e => {
      e.preventDefault();
      const u = Auth.login(form.email.value, form.password.value);
      if (!u) return $('#loginErr', box).classList.remove('hidden');
      close();
      after ? after(u) : location.reload();
    };
    $('#toSignup', box).onclick = () => { close(); openSignup(after); };
  });
}

function openSignup(after) {
  modal(`<h3>Регистрация на портале</h3>
    <p>Аккаунт нужен для личного кабинета. Запись на конкретное мероприятие проходит через Яндекс Форму.</p>
    <form id="signupForm">
      <div class="field"><label>ФИО</label><input name="name" required placeholder="Иванов Иван Иванович"></div>
      <div class="field"><label>E-mail</label><input name="email" type="email" required></div>
      <div class="field"><label>Факультет</label>
        <select name="faculty"><option value="">— не указан —</option>
          ${['РТФ', 'РКФ', 'ФВС', 'ФСУ', 'ФЭТ', 'ФИТ', 'ЭФ', 'ГФ', 'ЮФ', 'ФБ', 'Сотрудник', 'Гость университета'].map(f => `<option>${f}</option>`).join('')}
        </select></div>
      <div class="field"><label>Группа</label><input name="group" placeholder="например, 431-1"></div>
      <div class="field"><label>Пароль</label><input name="password" type="password" minlength="4" required autocomplete="new-password"></div>
      <div class="error hidden" id="signupErr"></div>
      <button class="btn btn--primary btn--block">Создать аккаунт</button>
    </form>
    <div class="modal__alt">Уже есть аккаунт? <button id="toLogin">Войти</button></div>`,
  (box, close) => {
    const form = $('#signupForm', box);
    form.onsubmit = e => {
      e.preventDefault();
      const res = Auth.register(Object.fromEntries(new FormData(form)));
      if (res.error) { const er = $('#signupErr', box); er.textContent = res.error; er.classList.remove('hidden'); return; }
      close();
      after ? after(res.user) : location.reload();
    };
    $('#toLogin', box).onclick = () => { close(); openLogin(after); };
  });
}

function confirmDialog(text, okText = 'Подтвердить') {
  return new Promise(resolve => {
    modal(`<h3>Подтверждение</h3><p>${esc(text)}</p>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button class="btn btn--ghost" data-no>Отмена</button><button class="btn btn--primary" data-yes>${esc(okText)}</button>
      </div>`, (box, close) => {
      $('[data-no]', box).onclick = () => { close(); resolve(false); };
      $('[data-yes]', box).onclick = () => { close(); resolve(true); };
    });
  });
}

let toastTimer;
function toast(text) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
}

/* ---------- Регистрация на мероприятие через Яндекс Формы ---------- */
// Ссылка на форму дополняется GET-параметрами: Яндекс Формы подставляют их
// в скрытые поля формы с такими же именами (event_id, event_title).
function formLink(ev) {
  try {
    const url = new URL(ev.formUrl);
    url.searchParams.set('event_id', ev.id);
    url.searchParams.set('event_title', ev.title);
    return url.toString();
  } catch { return ev.formUrl; }
}

function goToForm(ev, user) {
  const list = Store.events();
  const stored = list.find(e => e.id === ev.id);
  if (stored) { stored.clicks = (stored.clicks || 0) + 1; Store.saveEvents(list); }
  if (user) Store.setReg(user.email, ev.id, true);
  window.open(formLink(ev), '_blank', 'noopener');
}

function startRegistration(ev, onDone) {
  const user = Auth.current();
  if (user) { goToForm(ev, user); onDone && onDone(); return; }
  modal(`<h3>Регистрация на мероприятие</h3>
    <p>Запись на «${esc(ev.title)}» проходит в Яндекс Формах — там вы укажете свои данные.</p>
    <p>Если войти на портал, мероприятие появится в вашем личном кабинете в разделе «Мои мероприятия».</p>
    <div style="display:flex;flex-direction:column;gap:10px">
      <button class="btn btn--primary" data-login>Войти и продолжить</button>
      <button class="btn btn--ghost" data-go>Продолжить без входа ↗</button>
    </div>`, (box, close) => {
    $('[data-login]', box).onclick = () => { close(); openLogin(u => { goToForm(ev, u); location.reload(); }); };
    $('[data-go]', box).onclick = () => { close(); goToForm(ev, null); onDone && onDone(); };
  });
}

/* ---------- Инициализация страницы ---------- */
ensureData();
document.addEventListener('DOMContentLoaded', () => { renderHeader(); renderFooter(); });
