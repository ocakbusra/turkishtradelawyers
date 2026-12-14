"""Regression checks for the static HTML delivered by the site."""
import json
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

    def test_json_ld_rejects_repeated_keys_including_nested_objects(self):
        def unique_object(pairs):
            obj = {}
            for key, value in pairs:
                if key in obj:
                    raise ValueError(f'Duplicate JSON-LD key {key!r}')
                obj[key] = value
            return obj

        pattern = re.compile(r"""<script\b[^>]*\btype\s*=\s*["']application/ld\+json["'][^>]*>(.*?)</script\s*>""", re.I | re.S)
        for path in ROOT.rglob('*.html'):
            for index, block in enumerate(pattern.findall(path.read_text(encoding='utf-8')), 1):
                with self.subTest(page=path.relative_to(ROOT), block=index):
                    json.loads(block, object_pairs_hook=unique_object)

    def test_business_and_design_social_images(self):
        for prefix in ('', 'zh/'):
            for slug in ('setup-a-business-in-turkey', 'industrial-design-lawyer-turkey'):
                path = ROOT / prefix / (slug + '.html')
                with self.subTest(page=path):
                    html = path.read_text(encoding='utf-8')
                    for key in ('og:image', 'twitter:image'):
                        images = re.findall(r'<meta (?:name|property)="' + key + r'" content="https://www\.turkishtradelawyers\.com/([^"]+)"', html)
                        self.assertEqual(len(images), 1)
                        self.assertTrue((ROOT / images[0]).is_file())
