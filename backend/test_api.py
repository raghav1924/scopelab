import unittest
from fastapi.testclient import TestClient
from backend.main import app


class TestScopeLabAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_and_list_scopes(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

        res = self.client.get("/api/scopes")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.json()), 2)

    def test_create_and_delete_scope(self):
        payload = {
            "id": "custom-test-1",
            "name": "Test Scope",
            "mode": "donut",
            "rootSelector": ".panel",
            "limitSelector": ".panel-slot",
            "targetSelector": "p",
            "enableDonutLimit": True,
            "useCascadeLayer": True,
            "layerOrder": ["reset", "components"],
            "activeLayer": "components",
        }
        created = self.client.post("/api/scopes", json=payload)
        self.assertEqual(created.status_code, 201)
        deleted = self.client.delete("/api/scopes/custom-test-1")
        self.assertEqual(deleted.status_code, 200)


if __name__ == "__main__":
    unittest.main()
