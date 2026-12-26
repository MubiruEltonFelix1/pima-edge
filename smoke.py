from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width in [1440,390]:
  t=b.new_page(viewport=dict(width=width,height=900))
  t.set_content(Path('index.html').read_text())
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.screenshot(path=f'../pima-{width}.png',full_page=True)
  for i in ['1','0']:
   for v in ['safe','unsafe']:
    t.select_option('#status',i);t.select_option('#policy',v);t.click('#run')
    assert t.inner_text('output').startswith('Pass' if v=='safe' else 'Fail')
  with t.expect_download() as d:t.click('#save')
  d.value.save_as('ug001.json')
