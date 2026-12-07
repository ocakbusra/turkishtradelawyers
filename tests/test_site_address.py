import json
import re
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
STREET = "Eclipse Maslak Business, Anka Sk. No:5, C-22"
OLD_ADDRESS = re.compile(r"Maslak Mah\.|B[uü]y[uü]kdere|No:255|34398", re.I)
POSTAL_ADDRESS = re.compile(r'\{[^{}]*"@type"\s*:\s*"PostalAddress"[^{}]*\}')


class SiteAddressTests(unittest.TestCase):
    def test_office_address_is_consistent_in_pages_and_structured_data(self):
        count = 0
        paths = list(ROOT.rglob("*.html")) + list(ROOT.rglob("*.js"))
        for path in paths:
            if ".git" in path.parts:
                continue
            source = path.read_text(encoding="utf-8")
            with self.subTest(path=path.relative_to(ROOT)):
                self.assertIsNone(OLD_ADDRESS.search(source))
                for match in POSTAL_ADDRESS.finditer(source):
                    try:
                        address = json.loads(match.group())
                    except json.JSONDecodeError:
                        continue  # The shared JS template uses variable expressions.
                    count += 1
                    self.assertEqual(address["streetAddress"], STREET)
                    self.assertEqual(address["addressLocality"], "Sarıyer")
                    self.assertEqual(address["addressRegion"], "İSTANBUL")
                    self.assertEqual(address["addressCountry"], "TR")
                    self.assertNotIn("postalCode", address)
        self.assertGreaterEqual(count, 272)


if __name__ == "__main__":
    unittest.main()
