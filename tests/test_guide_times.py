import tempfile
import unittest
from pathlib import Path

from check_guide_times import guide_paths, violations


class GuideTimeTests(unittest.TestCase):
    def test_all_published_guides_pass(self):
        issues = [issue for path in guide_paths() for issue in violations(path)]
        self.assertEqual(issues, [])

    def test_checker_rejects_visible_and_hidden_clock_times(self):
        samples = (
            '<time datetime="2026-11-30T09:01:12+03:00">November 30, 2026 · 09:01 TRT</time>',
            '<meta property="article:published_time" content="2026-11-30T09:01:12+03:00">',
            '<script type="application/ld+json">{"datePublished":"2026-11-30T09:01:12+03:00"}</script>',
            '<p>Applications close at 23:59.</p>',
            '<p>Applications close at noon.</p>',
            '<p>申请截止时间为下午3点。</p>',
        )
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'guide.html'
            for sample in samples:
                with self.subTest(sample=sample):
                    path.write_text(sample)
                    self.assertTrue(violations(path))
            path.write_text('<time datetime="2026-11-30">November 30, 2026</time>')
            self.assertEqual(violations(path), [])

    def test_english_guide_cards_require_the_display_format_and_a_valid_date(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'guides.html'
            for value in ('2026-09-15', 'September 15, 2026', 'September 05,2026',
                          'June 2026', 'February 30,2026'):
                with self.subTest(value=value):
                    path.write_text(f'<html lang="en"><span class="guide-card-date">{value}</span></html>')
                    self.assertTrue(violations(path))
            path.write_text('<html lang="en"><time class="guide-card-date" datetime="2026-09-15">September 15,2026</time></html>')
            self.assertEqual(violations(path), [])
            path.write_text('<html lang="zh-CN"><span class="guide-card-date">2026年9月15日</span></html>')
            self.assertEqual(violations(path), [])


if __name__ == '__main__':
    unittest.main()
