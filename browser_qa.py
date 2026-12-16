"""Browser test: python test_browser.py (chromium and Playwright required)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,os
with sync_playwright() as api:
 b=api.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for w in (320,390,1440):
    p=b.new_page(viewport={'width':w,'height':910},reduced_motion='reduce',accept_downloads=True)
    p.goto(os.environ.get('DEMO_URL',Path('index.html').resolve().as_uri()))
    assert p.get_by_role('heading',name='What changed?').is_visible()
    assert '2,178 open' in p.locator('#totals').inner_text()
    p.locator('#policy').select_option('cutoff')
    assert '20 → 40 (+20)' in p.locator('#change').inner_text()
    p.locator('#desk').select_option('1')
    assert '550 open' in p.locator('#totals').inner_text()
    with p.expect_download() as dl:p.locator('#export').click()
    rows=list(csv.DictReader(Path(dl.value.path()).read_text().splitlines()))
    assert len(rows)==40 and sum(int(r['notional_units']) for r in rows)==100_960_000
    assert sum(int(r['cutoff_slots'])<=2 for r in rows)==40
    p.locator('#cap').select_option('10')
    assert '10 selected' in p.locator('#totals').inner_text()
    p.locator('#reset').focus();p.keyboard.press('Enter')
    assert 'Baseline restored' in p.locator('#change').inner_text() and '2,178 open' in p.locator('#totals').inner_text()
    assert p.evaluate('document.documentElement.scrollWidth === innerWidth')
    p.close()
 print('Browser QA passed: 320/390/1440, two independent changes + combination, keyboard reset, CSV parity.')
