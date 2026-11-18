"""Скриншоты сайта для отчёта (report/img/01..12.jpg).
Запуск: локальный сервер с сайтом на BASE, затем `py tools/screenshots.py`.
Нужны Python-пакет playwright и установленный Microsoft Edge."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('SITE_URL', 'http://localhost:8766')
OUT = os.path.join(os.path.dirname(__file__), '..', 'report', 'img')


def shot(page, name):
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(OUT, name), type='jpeg', quality=85)
    print('saved', name)


def login(page, email, password):
    page.evaluate(f"Auth.login('{email}', '{password}')")


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto(BASE + '/index.html')
    page.evaluate('localStorage.clear()')
    page.add_init_script('window.open = () => null')  # не открывать реальные формы

    # Гость
    page.goto(BASE + '/index.html'); page.wait_for_load_state('networkidle')
    shot(page, '01.jpg')
    page.goto(BASE + '/event.html?id=radio-fest-2026'); page.wait_for_load_state('networkidle')
    shot(page, '02.jpg')
    page.click('#regBtn'); shot(page, '03.jpg')
    page.click('[data-login]'); shot(page, '04.jpg')

    # Участник
    login(page, 'student@tusur.ru', 'student')
    page.goto(BASE + '/index.html'); page.wait_for_load_state('networkidle')
    page.evaluate('window.scrollTo(0, 470)'); shot(page, '05.jpg')
    page.goto(BASE + '/event.html?id=radio-fest-2026'); page.wait_for_load_state('networkidle')
    page.evaluate('window.scrollTo(0, 430)'); shot(page, '06.jpg')
    page.goto(BASE + '/cabinet.html#regs'); page.wait_for_load_state('networkidle')
    shot(page, '07.jpg')

    # Администратор
    page.evaluate('Auth.logout()')
    login(page, 'admin@tusur.ru', 'admin')
    for name, sec in (('08.jpg', 'overview'), ('09.jpg', 'events'), ('10.jpg', 'new'), ('11.jpg', 'users')):
        page.goto(BASE + '/admin.html#' + sec); page.wait_for_load_state('networkidle')
        page.reload(); page.wait_for_load_state('networkidle')
        shot(page, name)
    page.evaluate('Auth.logout()')

    # Мобильная версия (гость)
    mobile = browser.new_page(viewport={'width': 375, 'height': 812}, device_scale_factor=2, is_mobile=True)
    mobile.goto(BASE + '/index.html'); mobile.wait_for_load_state('networkidle')
    shot(mobile, '12.jpg')
    browser.close()
