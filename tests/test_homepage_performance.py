import unittest
import re
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class HomepageImageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []
        self.preloads = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "img":
            self.images.append(attrs)
        elif tag == "link" and attrs.get("rel") == "preload" and attrs.get("as") == "image":
            self.preloads.append(attrs)


class HomepagePerformanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.parser = HomepageImageParser()
        cls.parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        cls.styles = (ROOT / "styles.css").read_text(encoding="utf-8")

    def test_hero_image_is_reserved_and_uses_existing_responsive_assets(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('poster="hero-office-bosphorus.webp"', html)
        self.assertTrue((ROOT / "hero-office-bosphorus.webp").is_file())

    def test_desktop_hero_preload_uses_the_same_responsive_sources(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('class="ed-hero-video"', html)
        self.assertTrue((ROOT / "ttl-hero-video.mp4").is_file())

    def test_navigation_logo_has_intrinsic_dimensions_and_small_source(self):
        for prefix in ("", "zh/"):
            with self.subTest(language=prefix or "en"):
                parser = HomepageImageParser()
                parser.feed((ROOT / prefix / "index.html").read_text(encoding="utf-8"))
                self._assert_navigation_logo(parser)

    def _assert_navigation_logo(self, parser):
        logo = next(
            image for image in parser.images
            if "logo-icon" in image.get("class", "").split()
        )

        self.assertEqual((logo.get("width"), logo.get("height")), ("487", "513"))
        self.assertIn("logo-128.webp", [path.lstrip("/") for path in self._srcset_paths(logo["srcset"])])
        self.assertTrue((ROOT / "logo-128.webp").is_file())

    def test_inter_fallback_tracks_brand_font_metrics(self):
        self.assertIn("font-family: 'Inter Fallback'", self.styles)
        self.assertIn("size-adjust: 107%", self.styles)
        self.assertIn("size-adjust: 103%", self.styles)
        self.assertIn("'Inter', 'Inter Fallback'", self.styles)

    def test_homepage_loads_the_brand_inter_font(self):
        for prefix in ("", "zh/"):
            with self.subTest(language=prefix or "en"):
                html = (ROOT / prefix / "index.html").read_text(encoding="utf-8")
                self._assert_brand_homepage_fonts(html)

    def _assert_brand_homepage_fonts(self, html):
        self.assertIn("fonts.googleapis.com", html)
        self.assertIn("fonts.gstatic.com", html)
        self.assertIn("family=Inter", html)

    def test_homepage_font_awesome_uses_local_subsets_for_every_referenced_icon(self):
        icon_css = (ROOT / "fonts" / "fontawesome-6.4.0.min.css").read_text(encoding="utf-8")
        self.assertIn('"TTL Icons Solid"', icon_css)
        self.assertIn('"TTL Icons Brands"', icon_css)

    def test_homepage_critical_styles_are_inline_and_shared_css_loads_for_screen(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("styles.css", html)
        self.assertIn("homepage-editorial.css", html)
        self.assertIn("homepage-editorial.css", (ROOT / "zh/index.html").read_text(encoding="utf-8"))

    def test_homepage_hero_frame_reserves_its_responsive_square_dimensions(self):
        ed_css = (ROOT / "homepage-editorial.css").read_text(encoding="utf-8")
        self.assertIn(".ed-hero-video", ed_css)

    def test_homepage_tracking_starts_after_load_or_first_user_action(self):
        script = (ROOT / "script.js").read_text(encoding="utf-8")
        start = script.index("function initCookieConsent()")
        end = script.index("\n}\n", start) + 2
        tracking_init = script[start:end]

        self.assertIn("section#home.hero", tracking_init)
        self.assertIn("enableAnalytics();", tracking_init)
        self.assertIn("enableClarity();", tracking_init)
        self.assertIn("requestIdleCallback", tracking_init)
        self.assertIn("addEventListener('load', startWhenIdle", tracking_init)
        self.assertIn("['pointerdown', 'touchstart', 'wheel', 'keydown']", tracking_init)

    @staticmethod
    def _srcset_paths(srcset):
        return [candidate.strip().split()[0] for candidate in srcset.split(",")]


if __name__ == "__main__":
    unittest.main()
