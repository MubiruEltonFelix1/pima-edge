from playwright.sync_api import sync_playwright, expect
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json

server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium')
    for width in [1440, 390]:
        page = browser.new_page(viewport=dict(width=width, height=900))
        errors = []
        page.on('pageerror', lambda e: errors.append(e))
        page.goto(f'http://127.0.0.1:{server.server_port}')
        page.wait_for_selector('#pin[style]')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'../pima-{width}.png', full_page=True)
        for button in ['pause','plus','minus','reset','pin']:
            page.click('#'+button)
        assert page.is_visible('#info')
        page.click('#info a')
        for i in ['1','0']:
            for policy in ['safe','unsafe']:
                page.select_option('#status',i)
                page.select_option('#policy',policy)
                page.click('#run')
                expect(page.locator('#result')).to_contain_text('Pass' if policy=='safe' else 'Fail')
        with page.expect_download() as d:
            page.click('[download]')
        assert len(json.loads(d.value.path().read_text())) == 2
        page.locator('#net').press('Home')
        for mode, result in [('Cloud','Queued'),('Hybrid','On device'),('Edge','On device')]:
            page.select_option('#mode',mode)
            expect(page.locator('#estimate')).to_contain_text(result)
        page.locator('#ram').press('Home')
        expect(page.locator('#estimate')).to_contain_text('Blocked')
        assert not errors, errors
        page.close()
server.shutdown()
