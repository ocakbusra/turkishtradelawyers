"""Check guide dates, card date display and the absence of clock times."""

from __future__ import annotations

import re
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent
GUIDE_CARD = re.compile(r'<a\b[^>]*class="[^"]*\bguide-card\b[^"]*"[^>]*href="([^"]+)"')
CLOCK_TIME = re.compile(r'(?<![A-Za-z0-9:+-])(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?!\d)')
ISO_TIMESTAMP = re.compile(r'\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})?\b')
AM_PM = re.compile(r'(?<!\w)(?:0?[1-9]|1[0-2])\s*(?:a\.?m\.?|p\.?m\.?)\b', re.I)
TIME_WORD = re.compile(r'\b(?:noon|midnight|mornings?|afternoons?|evenings?)\b', re.I)
TIME_ZONE = re.compile(r'\b(?:TRT|UTC|GMT|CET|CEST|EET|EEST|timezone|time zone)\b', re.I)
CHINESE_TIME = re.compile(r'上午|下午|中午|午夜|凌晨|晚上|早上|\d{1,2}点(?:\d{1,2}分)?')
STRUCTURED_DATE = re.compile(r'"(?:datePublished|dateModified)"\s*:\s*"([^"]+)"')
DATE_ONLY = re.compile(r'\d{4}-\d{2}-\d{2}\Z')
ENGLISH_MONTHS = (
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
)
CARD_DATE = re.compile(r'(' + '|'.join(ENGLISH_MONTHS) + r') ([1-9]|[12]\d|3[01]),(\d{4})\Z')


class GuideMetadata(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.dates: list[str] = []
        self.language = 'en'
        self.card_dates: list[str] = []
        self.card_date_tag: str | None = None
        self.card_date_parts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == 'html':
            self.language = values.get('lang') or 'en'
        if 'guide-card-date' in (values.get('class') or '').split():
            self.card_date_tag = tag
            self.card_date_parts = []
        if tag == 'time' and values.get('datetime'):
            self.dates.append(values['datetime'])
        if tag == 'meta' and values.get('property') in {'article:published_time', 'article:modified_time'}:
            self.dates.append(values.get('content') or '')

    def handle_data(self, data: str) -> None:
        if self.card_date_tag:
            self.card_date_parts.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == self.card_date_tag:
            self.card_dates.append(''.join(self.card_date_parts).strip())
            self.card_date_tag = None


def guide_paths(root: Path = ROOT) -> list[Path]:
    index = root / 'guides.html'
    names = {Path(urlparse(href).path).name for href in GUIDE_CARD.findall(index.read_text())}
    names.update(path.name for path in root.glob('*.html') if 'article:published_time' in path.read_text())
    paths = [index]
    for name in sorted(names):
        path = root / name
        if path.is_file():
            paths.append(path)
        translated = root / 'zh' / name
        if translated.is_file():
            paths.append(translated)
    return paths


def violations(path: Path) -> list[str]:
    content = path.read_text()
    issues = []
    for label, pattern in (
        ('clock time', CLOCK_TIME),
        ('ISO timestamp', ISO_TIMESTAMP),
        ('AM/PM time', AM_PM),
        ('time of day', TIME_WORD),
        ('time zone', TIME_ZONE),
        ('Chinese time of day', CHINESE_TIME),
    ):
        for match in pattern.finditer(content):
            line = content.count('\n', 0, match.start()) + 1
            issues.append(f'{path}:{line}: {label}: {match.group()!r}')
    metadata = GuideMetadata()
    metadata.feed(content)
    if metadata.language.lower().startswith('en'):
        for value in metadata.card_dates:
            match = CARD_DATE.fullmatch(value)
            try:
                if match is None:
                    raise ValueError('Invalid display format')
                date(int(match[3]), ENGLISH_MONTHS.index(match[1]) + 1, int(match[2]))
            except ValueError:
                issues.append(f'{path}: guide card date must use September 15,2026 format: {value!r}')
    for date_value in metadata.dates + STRUCTURED_DATE.findall(content):
        if not DATE_ONLY.fullmatch(date_value):
            issues.append(f'{path}: guide date must be YYYY-MM-DD: {date_value!r}')
    return issues


def main() -> int:
    issues = [issue for path in guide_paths() for issue in violations(path)]
    if issues:
        print('\n'.join(issues), file=sys.stderr)
        return 1
    print(f'Guide time check passed ({len(guide_paths())} HTML files).')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
