"""End-to-end checks of the five public views, served entirely from local files."""
from pathlib import Path
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


SITE = Path(__file__).resolve().parents[1] / "site"
ORIGIN = "https://demo.invalid"
PAGES = ("/", "/trade", "/scalp", "/research", "/tech")
ASSETS = {
    "app.css", "app.js", "brand.svg", "summary.js", "trade.css", "trade.js",
    "study.css", "study.js", "tech.js", "catalog.js",
}
MIME = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml"}
CSP = (
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
    "connect-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
)


def respond(route, failures):
    request = route.request
    url = urlsplit(request.url)
    file = "index.html" if url.path in PAGES else url.path.removeprefix("/")
    if (request.method != "GET" or url.scheme != "https" or url.netloc != "demo.invalid"
            or url.query or (url.path not in PAGES and file not in ASSETS)
            or request.resource_type not in {"document", "stylesheet", "script", "image"}):
        failures.append(f"Forbidden request {request.method} {url.hostname}{url.path}")
        return route.abort()
    target = (SITE / file).resolve()
    if not target.is_file() or not target.is_relative_to(SITE.resolve()):
        failures.append(f"Unexpected file {file}")
        return route.abort()
    return route.fulfill(
        body=target.read_bytes(), content_type=MIME[target.suffix] + "; charset=utf-8",
        headers={"Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff"},
    )


def inspect_view(page, width):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), (width, page.url)
    assert page.locator("#nav a").evaluate_all(
        """links => links.length === 5 && links.every(a => {
          const r = a.getBoundingClientRect();
          return r.width > 20 && r.left >= -1 && r.right <= innerWidth + 1;
        })"""
    ), (width, page.url, "navigation overflow")
    forbidden = page.locator(
        'form, textarea, select, iframe, [contenteditable=true], input:not([type=search]), '
        '[autocomplete=current-password], [autocomplete=new-password], #logins, .secret, .eye'
    )
    assert forbidden.count() == 0, (width, page.url, "unexpected form")
    actions = page.locator("button, a").all_text_contents()
    assert not any(re.search(
        r"로그인|비밀번호|인증번호|API\s*키|계좌\s*연결|주문\s*(실행|전송|취소)|^(매수|매도|주문|켜기)$", t.strip()
    ) for t in actions), (width, page.url, "unexpected account or trading action")
    assert "내 로그인 정보" not in page.locator("body").inner_text()


def summary(page, width):
    expect(page.locator(".market")).to_have_count(4)
    notes = page.locator("button[data-note]")
    expect(notes).to_have_count(3)
    for index in (1, 2, 0):
        note = notes.nth(index)
        note.click()
        expect(note).to_have_attribute("aria-pressed", "true")
        expect(page.locator(".reader h2")).to_have_text(note.locator("strong").inner_text())
        expect(page.locator(".points li")).to_have_count(3)
        page.locator('[data-view="1"]').click()
        expect(page.locator(".reader .copy")).to_contain_text("예시 원문")
        page.locator('[data-view="2"]').click()
        expect(page.locator(".ticker")).to_have_count(2)
        inspect_view(page, width)
    expect(page.locator(".linked")).to_contain_text("새봄로보틱스")
    page.locator(".linked a").click()
    expect(page).to_have_url(ORIGIN + "/trade")
    page.go_back()
    expect(page.locator(".reader .digest")).to_be_visible()


def trading(page, width, scan):
    choices = page.locator(".tr-choice")
    expect(choices).to_have_count(3)
    if scan:
        expect(page.locator(".tr-stats")).to_contain_text("진입 후보")
        expect(page.locator(".tr-events")).to_contain_text("Jev")
    else:
        expect(page.locator(".tr-stats")).to_contain_text("가상 계좌 자산")
    for index in (0, 1, 2):
        current = choices.nth(index)
        current.click()
        expect(current).to_have_attribute("aria-pressed", "true")
        name = current.locator("b").first.inner_text()
        expect(page.locator(".tr-history h2")).to_contain_text(name)
        expect(page.locator(".tr-stock")).to_contain_text(name)
        expect(page.locator(".tr-events li")).to_have_count(3)
        expect(page.locator(".tr-plot svg")).to_be_visible()
        inspect_view(page, width)
    page.locator(".tr-period button").last.click()
    plot = page.locator(".tr-plot")
    plot.press("Home")
    expect(page.locator(".tr-readout")).to_contain_text("11.23")
    plot.press("ArrowRight")
    expect(plot).to_have_attribute("aria-valuenow", "1")
    page.locator(".tr-period button").first.click()
    expect(page.locator(".tr-readout")).to_contain_text("14:30")


def study(page, width):
    tabs = page.get_by_role("tab")
    expect(tabs).to_have_count(5)
    for index, title in enumerate(["연구 대기열", "수집", "시계열 학습", "신호 재생 결과", "Jev 판단 기록"]):
        tabs.nth(index).click()
        expect(tabs.nth(index)).to_have_attribute("aria-selected", "true")
        expect(page.get_by_role("tabpanel")).to_contain_text(title)
        inspect_view(page, width)
    tabs.last.press("Home")
    expect(tabs.first).to_have_attribute("aria-selected", "true")


def tech(page, width):
    search = page.locator('input[type="search"]')
    expect(search).to_be_visible()
    groups = page.locator("button[data-group]")
    listings = page.locator(".tech-line")
    full_count = listings.count()
    assert groups.count() >= 2 and full_count >= 30
    for anchor in page.locator(".tech-list a, .contribution a").all():
        href = anchor.get_attribute("href")
        if href in PAGES or href == "https://github.com/DevDooly/scroll-capture-summary-tech":
            continue
        filename = href.removeprefix("https://github.com/DevDooly/scroll-capture-summary-tech/blob/main/docs/")
        assert filename != href and "/" not in filename and (SITE.parent / "docs" / filename).is_file(), href
    for index, group in enumerate(groups.all()):
        group.click()
        expect(group).to_have_attribute("aria-pressed", "true")
        if index:
            expect(page.locator(".tech-list .category")).to_have_count(1)
            expect(page.locator(".tech-list h2")).to_contain_text(group.inner_text())
            assert 0 < listings.count() < full_count
        expect(page.locator(".tech-search [role=status]")).to_have_text(f"{listings.count()}개")
        inspect_view(page, width)
    groups.first.click()
    search.fill("Temporal")
    expect(page.locator(".tech-list")).to_contain_text("Temporal")
    search.fill("unmatched-test-term-0000")
    expect(listings).to_have_count(0)
    page.locator(".no-result button").click()
    expect(search).to_have_value("")
    expect(listings).to_have_count(full_count)
    inspect_view(page, width)


def run(browser, width):
    failures = []
    context = browser.new_context(offline=True, service_workers="block", viewport={"width":width, "height":900},
                                  has_touch=width == 360, is_mobile=width == 360)
    context.route("**/*", lambda route: respond(route, failures))
    page = context.new_page()
    page.set_default_timeout(3500)
    page.on("pageerror", lambda error: failures.append(str(error)))
    page.on("console", lambda msg: failures.append(msg.text) if msg.type == "error" else None)
    try:
        for path in PAGES:
            response = page.goto(ORIGIN + path, wait_until="load")
            assert response.ok and response.headers.get("content-security-policy") == CSP
            assert not failures, failures
            expect(page.locator("#nav a[aria-current]")).to_have_attribute("href", path)
            expect(page.locator("#screen h1")).to_be_visible()
            inspect_view(page, width)
            if path == "/":
                summary(page, width)
            elif path in ("/trade", "/scalp"):
                trading(page, width, path == "/scalp")
            elif path == "/research":
                study(page, width)
            else:
                tech(page, width)
            assert not failures, failures
        page.locator("#intro").click()
        expect(page.locator("#about")).to_be_visible()
        page.locator("#close").click()
        page.locator("#theme").click()
        inspect_view(page, width)
        for path in PAGES:
            page.locator(f'#nav a[href="{path}"]').click()
            expect(page).to_have_url(ORIGIN + path)
            inspect_view(page, width)
        assert not failures, failures
        print(f"PASS {width}px · five demo views · read-only · no network or CSP errors")
    finally:
        context.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch(args=["--disable-background-networking"])
        try:
            for size in (360, 768, 1366):
                run(chromium, size)
        finally:
            chromium.close()
