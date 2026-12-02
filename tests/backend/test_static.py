import tempfile
import unittest
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import create_app


class SingleContainerTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.TemporaryDirectory()
        Path(self.folder.name, "index.html").write_text("<html><body>Suraksha Voice</body></html>", encoding="utf-8")
        Path(self.folder.name, "app.js").write_text("console.log('ok')", encoding="utf-8")
        self.client = TestClient(create_app(self.folder.name))

    def tearDown(self):
        self.folder.cleanup()

    def test_home_and_assets_are_served(self):
        self.assertIn("Suraksha Voice", self.client.get("/").text)
        self.assertEqual(self.client.get("/app.js").status_code, 200)

    def test_unknown_page_falls_back_to_the_app(self):
        response = self.client.get("/share-target?text=hello")
        self.assertEqual(response.status_code, 200)
        self.assertIn("Suraksha Voice", response.text)

    def test_api_still_works_and_unknown_api_paths_stay_404(self):
        self.assertEqual(self.client.get("/healthz").json()["status"], "ok")
        result = self.client.post("/api/v1/analyze", json={"text": "Reply with your OTP now.", "language": "en"})
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json()["verdict"], "dangerous")
        self.assertEqual(self.client.get("/api/v1/nothing").status_code, 404)

    def test_safe_headers_are_added(self):
        response = self.client.get("/healthz")
        self.assertEqual(response.headers["x-content-type-options"], "nosniff")
        self.assertEqual(response.headers["referrer-policy"], "no-referrer")

    def test_without_a_static_folder_only_the_api_exists(self):
        api_only = TestClient(create_app())
        self.assertEqual(api_only.get("/healthz").status_code, 200)
        self.assertEqual(api_only.get("/").status_code, 404)


if __name__ == "__main__":
    unittest.main()
