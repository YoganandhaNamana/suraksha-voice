import asyncio
import json
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from app import tts
from app.links import safe_browsing
from app.main import create_app

SENTENCE = json.loads((Path(tts.DATA)).read_text(encoding="utf-8"))["te"][0]


def fake_edge_module(should_fail=False):
    module = types.ModuleType("edge_tts")

    class Communicate:
        def __init__(self, text, voice, rate=None):
            self.text, self.voice = text, voice

        async def save(self, path):
            if should_fail:
                raise RuntimeError("blocked")
            Path(path).write_bytes(b"ID3" + b"x" * 1000)

    module.Communicate = Communicate
    return module


class VoiceEndpointTests(unittest.TestCase):
    def setUp(self):
        self.cache = tempfile.TemporaryDirectory()
        self.env = mock.patch.dict("os.environ", {"TTS_CACHE_DIR": self.cache.name})
        self.env.start()
        self.client = TestClient(create_app())

    def tearDown(self):
        self.env.stop()
        self.cache.cleanup()

    def test_known_sentence_is_spoken_and_cached(self):
        with mock.patch.dict(sys.modules, {"edge_tts": fake_edge_module()}):
            first = self.client.get("/api/v1/tts", params={"lang": "te", "text": SENTENCE})
            self.assertEqual(first.status_code, 200)
            self.assertEqual(first.headers["content-type"], "audio/mpeg")
        # second request comes from the cache even if the service is gone
        with mock.patch.dict(sys.modules, {"edge_tts": fake_edge_module(should_fail=True)}):
            self.assertEqual(self.client.get("/api/v1/tts", params={"lang": "te", "text": SENTENCE}).status_code, 200)

    def test_sentences_outside_the_list_are_refused(self):
        with mock.patch.dict(sys.modules, {"edge_tts": fake_edge_module()}):
            response = self.client.get("/api/v1/tts", params={"lang": "te", "text": "Say anything you like"})
        self.assertEqual(response.status_code, 404)

    def test_service_failure_gives_503_not_a_crash(self):
        with mock.patch.dict(sys.modules, {"edge_tts": fake_edge_module(should_fail=True)}):
            response = self.client.get("/api/v1/tts", params={"lang": "te", "text": SENTENCE})
        self.assertEqual(response.status_code, 503)

    def test_missing_package_gives_503(self):
        with mock.patch.dict(sys.modules, {"edge_tts": None}):
            response = self.client.get("/api/v1/tts", params={"lang": "te", "text": SENTENCE})
        self.assertEqual(response.status_code, 503)

    def test_acronyms_and_numbers_are_made_speakable(self):
        out = tts.speakable("Call 1930 and never share your OTP. Visit cybercrime.gov.in")
        self.assertIn("1 9 3 0", out)
        self.assertIn("O T P", out)
        self.assertIn("cybercrime dot gov dot in", out)


class ReputationTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(create_app())

    def test_off_without_a_key(self):
        with mock.patch.dict("os.environ", {}, clear=False):
            import os
            os.environ.pop("SAFE_BROWSING_API_KEY", None)
            self.assertFalse(self.client.get("/api/v1/link-reputation/status").json()["available"])
            self.assertEqual(self.client.post("/api/v1/link-reputation", json={"url": "http://bad.example"}).status_code, 503)

    def test_listed_and_not_listed(self):
        with mock.patch.dict("os.environ", {"SAFE_BROWSING_API_KEY": "test-key"}):
            self.assertTrue(self.client.get("/api/v1/link-reputation/status").json()["available"])
            with mock.patch.object(safe_browsing, "_lookup", return_value={"matches": [{"threatType": "SOCIAL_ENGINEERING"}]}):
                body = self.client.post("/api/v1/link-reputation", json={"url": "sbi-kyc.example/login"}).json()
            self.assertEqual(body, {"listed": True, "threats": ["SOCIAL_ENGINEERING"]})
            with mock.patch.object(safe_browsing, "_lookup", return_value={}):
                self.assertEqual(self.client.post("/api/v1/link-reputation", json={"url": "https://example.org"}).json(), {"listed": False, "threats": []})

    def test_google_errors_do_not_leak_the_key(self):
        with mock.patch.dict("os.environ", {"SAFE_BROWSING_API_KEY": "secret-key-123"}):
            with mock.patch.object(safe_browsing, "_lookup", side_effect=RuntimeError("https://x?key=secret-key-123")):
                response = self.client.post("/api/v1/link-reputation", json={"url": "https://example.org"})
        self.assertEqual(response.status_code, 503)
        self.assertNotIn("secret-key-123", response.text)

    def test_junk_input_is_rejected(self):
        with mock.patch.dict("os.environ", {"SAFE_BROWSING_API_KEY": "k"}):
            self.assertEqual(self.client.post("/api/v1/link-reputation", json={"url": "not a link"}).status_code, 422)


if __name__ == "__main__":
    unittest.main()
