"""Regression checks for the static HTML delivered by the site."""
import json
import re
import unittest
import xml.etree.ElementTree as ET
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

    def test_paired_html_matches_sitemap_in_both_languages(self):
        domain = 'https://www.turkishtradelawyers.com'
        pages = {url.findtext('{*}loc'): {link.get('hreflang'): link.get('href')
                 for link in url.findall('{*}link')} for url in ET.parse(ROOT / 'sitemap.xml').getroot()}
        for address, pair in pages.items():
            if 'zh-CN' not in pair:
                continue
            with self.subTest(page=address):
                self.assertIn(address, pair.values())
                self.assertEqual(pages[pair['en']], pages[pair['zh-CN']])
                path = ROOT / address.removeprefix(domain).lstrip('/')
                html = (path / 'index.html' if path.is_dir() else path).read_text(encoding='utf-8')
                links = [dict(re.findall(r'(\w+)="([^"]*)"', tag))
                         for tag in re.findall(r'<link\b[^>]*hreflang[^>]*>', html, re.I)]
                for language in ('en', 'zh-CN'):
                    self.assertTrue(pair[language].startswith(domain + '/'))
                    actual = [a['href'].rstrip('/') for a in links if a.get('hreflang') == language]
                    self.assertEqual(actual, [pair[language].rstrip('/')])

    def test_bilingual_directories_link_to_all_indexed_pages_without_js(self):
        for prefix in ('', 'zh/'):
            for folder, index in [('countries', 'regions.html'), ('glossary', 'glossary.html')]:
                base = ROOT / prefix
                html = (base / index).read_text(encoding='utf-8')
                for target in (base / folder).glob('*.html'):
                    with self.subTest(page=target.relative_to(ROOT)):
                        self.assertIn('href="' + target.relative_to(base).as_posix() + '"', html)

    def test_investor_residence_questions_and_answers_match_schema(self):
        path = ROOT / 'foreign-investor-residence-permits-turkiye-2026.html'
        html = path.read_text(encoding='utf-8')
        blocks = re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
        faq, = [data for data in map(json.loads, blocks) if data.get('@type') == 'FAQPage']
        visible = re.findall(r'<div class="faq-item">\s*<h4>(.*?)</h4>\s*<p>(.*?)</p>', html, re.S)
        self.assertTrue(visible)
        self.assertEqual(visible, [(q['name'], q['acceptedAnswer']['text']) for q in faq['mainEntity']])
