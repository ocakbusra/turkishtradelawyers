"""Regression checks for the static HTML delivered by the site."""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class SearchChecks(unittest.TestCase):
    def test_glossary_uses_only_shared_analytics(self):
        for folder in ('glossary', 'zh/glossary'):
            for path in (ROOT / folder).glob('*.html'):
                with self.subTest(page=path.relative_to(ROOT)):
                    html = path.read_text(encoding='utf-8')
                    scripts = re.findall(r'<script\b[^>]*\bsrc=["\'][^"\']*/script\.js(?:\?[^"\']*)?["\']', html, re.I)
                    self.assertEqual(len(scripts), 1)
                    self.assertNotRegex(html, r"""googletagmanager\.com/gtag/js|gtag\(\s*['"]config['"]|clarity\.ms/tag/""")

