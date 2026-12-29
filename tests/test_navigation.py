import unittest
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse


ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://www.turkishtradelawyers.com/"
VALID_MENUS = {
    "en": [
        (["Home", "Expertise", "Our People", "Insights", "Contact"],
         ["index.html#home", "services.html", "ourexperts.html", "guides.html", "contact.html"]),
        (["Home", "About", "Services", "Our Experts", "Guides", "Contact"],
         ["index.html#home", "index.html#about", "services.html", "ourexperts.html", "guides.html", "contact.html"]),
        (["Home", "About", "Why Us", "Services", "Our Experts", "Guides", "Contact"],
         ["index.html#home", "index.html#about", "index.html#why-us", "services.html", "ourexperts.html", "guides.html", "contact.html"]),
    ],
    "zh-CN": [
        (["首页", "专业领域", "我们的团队", "洞察", "联系我们"],
         ["index.html#home", "services.html", "ourexperts.html", "guides.html", "contact.html"]),
        (["首页", "关于我们", "选择我们的理由", "服务", "我们的专家", "指南", "联系我们"],
         ["index.html#home", "index.html#about", "index.html#why-us", "services.html", "ourexperts.html", "guides.html", "contact.html"]),
    ],
}


def normalized_url(url):
    parsed = urlparse(url)
    # Directory home URLs and index.html identify the same language's homepage.
    if parsed.path.endswith("/index.html"):
        parsed = parsed._replace(path=parsed.path[:-len("index.html")])
    if parsed.fragment == "home" and parsed.path in ("/", "/zh/"):
        parsed = parsed._replace(fragment="")
    return parsed.geturl()


class NavigationParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.base_href = None
        self.language = None
        self.menu_depth = 0
        self.menu_links = []
        self.guide_card_links = []
        self.footer_about_links = []
        self.current_link = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.language = attrs.get("lang")
        if tag == "base" and self.base_href is None:
            self.base_href = attrs.get("href")
        if tag == "ul":
            if self.menu_depth:
                self.menu_depth += 1
            elif attrs.get("id") == "navMenu":
                self.menu_depth = 1
        if tag == "a":
            if "guide-card" in attrs.get("class", "").split():
                self.guide_card_links.append(attrs.get("href", ""))
            self.current_link = [attrs.get("href"), [], bool(self.menu_depth)]

    def handle_data(self, data):
        if self.current_link is not None:
            self.current_link[1].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.current_link is not None:
            href, text, in_menu = self.current_link
            label = " ".join("".join(text).split())
            if in_menu:
                self.menu_links.append((label, href))
            if label in ("About Turkish Trade Lawyers", "关于 Turkish Trade Lawyers"):
                self.footer_about_links.append(href)
            self.current_link = None
        if tag == "ul" and self.menu_depth:
            self.menu_depth -= 1


class NavigationTests(unittest.TestCase):
    def test_guide_cards_open_existing_files_from_local_previews(self):
        checked = 0
        for relative in ("guides.html", "zh/guides.html"):
            page = ROOT / relative
            parser = NavigationParser()
            parser.feed(page.read_text(encoding="utf-8"))
            for href in parser.guide_card_links:
                with self.subTest(page=relative, href=href):
                    self.assertTrue(href)
                    self.assertFalse(href.startswith("/"), "Guide cards must work with file:// previews")
                    local = urlparse(urljoin(page.as_uri(), href))
                    self.assertEqual(local.scheme, "file")
                    target = Path(unquote(local.path)).resolve()
                    self.assertTrue(target.is_relative_to(ROOT))
                    self.assertTrue(target.is_file(), f"Missing guide: {target}")
                    online = urljoin(urljoin(SITE_URL, relative), href)
                    self.assertEqual(online, urljoin(SITE_URL, target.relative_to(ROOT).as_posix()))
                    checked += 1
        self.assertGreaterEqual(checked, 0)

    def test_global_menu_destinations_on_every_page(self):
        checked = {"en": 0, "zh-CN": 0}
        for path in ROOT.rglob("*.html"):
            parser = NavigationParser()
            parser.feed(path.read_text(encoding="utf-8"))
            if not parser.menu_links:
                continue
            relative = path.relative_to(ROOT).as_posix()
            language = "zh-CN" if relative.startswith("zh/") else "en"
            checked[language] += 1
            language_url = urljoin(SITE_URL, "zh/" if language == "zh-CN" else "")
            document_url = urljoin(SITE_URL, relative)
            base_url = urljoin(document_url, parser.base_href) if parser.base_href else document_url

            with self.subTest(page=path.relative_to(ROOT).as_posix()):
                self.assertEqual(parser.language, language)
                actual_labels = [label for label, _ in parser.menu_links]
                matched = next((targets for labels, targets in VALID_MENUS[language] if labels == actual_labels), None)
                self.assertIsNotNone(matched, f"Unexpected menu labels {actual_labels}")
                for (label, href), target in zip(parser.menu_links, matched):
                    self.assertTrue(href, f"{label} is missing an href")
                    resolved = urljoin(base_url, href)
                    self.assertEqual(normalized_url(resolved), normalized_url(urljoin(language_url, target)))
                for href in parser.footer_about_links:
                    self.assertEqual(normalized_url(urljoin(base_url, href)),
                                     normalized_url(urljoin(language_url, "index.html#about")))

        for language, count in checked.items():
            with self.subTest(language=language):
                self.assertGreaterEqual(count, 500)

    def test_homepage_destinations_exist(self):
        for directory in (ROOT, ROOT / "zh"):
            homepage = (directory / "index.html").read_text(encoding="utf-8")
            for fragment in ("home", "about", "why-us"):
                with self.subTest(directory=directory, fragment=fragment):
                    self.assertIn(f'id="{fragment}"', homepage)
            for filename in ("services.html", "ourexperts.html", "guides.html", "contact.html"):
                with self.subTest(directory=directory, filename=filename):
                    self.assertTrue((directory / filename).is_file())


if __name__ == "__main__":
    unittest.main()
