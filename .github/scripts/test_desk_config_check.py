#!/usr/bin/env python3
"""Tests of desk_config_check: the links it refuses. Run: python3 .github/scripts/test_desk_config_check.py"""
import os
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import desk_config_check as dcc  # noqa: E402


class LinkTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.src = self.root / "src"
        (self.src / "public" / "lib").mkdir(parents=True)
        (self.src / "package.json").write_text('{"scripts": {"build": "x"}}')
        (self.src / "wrangler.toml").write_text('name = "d"\npages_build_output_dir = "public"\n')
        (self.src / "public" / "index.html").write_text("x")
        (self.root / "outside.txt").write_text("x")
        (self.root / "outside").mkdir()

    def errors(self, src=None):
        return dcc.check(src or self.src, True)

    def test_no_link_passes(self):
        self.assertEqual(self.errors(), [])

    def test_each_link_is_refused(self):
        cases = {
            "a file": ("public/lib/a.js", self.root / "outside.txt"),
            "a folder": ("public/more", self.root / "outside"),
            "a link inside src": ("public/b.html", "index.html"),
            "a broken link": ("public/c.html", "nowhere"),
            "a hidden one": (".d", self.root / "outside.txt"),
        }
        for what, (at, to) in cases.items():
            with self.subTest(what):
                link = self.src / at
                link.symlink_to(to)
                found = self.errors()
                link.unlink()
                self.assertEqual(len(found), 1, found)
                self.assertIn(at, found[0])

    def test_src_itself_a_link(self):
        (self.root / "other").symlink_to(self.src)
        self.assertTrue(any("is a link" in e for e in self.errors(self.root / "other")))

    def test_a_name_cannot_forge_a_line(self):
        (self.src / "public" / "x\n::add-mask::y").symlink_to("nowhere")
        self.assertNotIn("\n", self.errors()[0])


if __name__ == "__main__":
    unittest.main()
