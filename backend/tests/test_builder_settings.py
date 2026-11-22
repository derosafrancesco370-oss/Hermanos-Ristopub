# Builder categories (builder flag + base_options) and new settings data (hours, maps, reviews link, seeded reviews)
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
PASSWORD = "Hermanos-1afc1b4f"


@pytest.fixture(scope="module")
def auth():
    r = requests.post(f"{API}/admin/login", json={"password": PASSWORD}, timeout=20)
    if r.status_code != 200:
        pytest.skip("login failed")
    return {"Authorization": f"Bearer {r.json()['token']}"}


def _cats():
    return {c["name"]: c for c in requests.get(f"{API}/menu", timeout=20).json()["categories"]}


# Builder seed data
class TestBuilderSeed:
    def test_componi_tu(self):
        c = _cats()["Componi Tu"]
        assert c["builder"] is True
        assert [(b["label"], b["price"]) for b in c["base_options"]] == [("Panino", 1.5), ("Cozzetto", 2.5)]

    def test_patatine(self):
        c = _cats()["Componi le tue Patatine"]
        assert c["builder"] is True and c["base_options"] == []

    def test_others_not_builder(self):
        for n, c in _cats().items():
            if n not in ("Componi Tu", "Componi le tue Patatine"):
                assert not c.get("builder"), n


# Builder CRUD on a TEST_ category
class TestBuilderCRUD:
    def test_create_update_delete(self, auth):
        body = {"name": "TEST_Builder", "layout": "list", "builder": True,
                "base_options": [{"label": "Base1", "price": 1.25}]}
        r = requests.post(f"{API}/admin/categories", headers=auth, json=body, timeout=20)
        assert r.status_code in (200, 201), r.text
        cid = r.json()["id"]
        try:
            am = requests.get(f"{API}/admin/menu", headers=auth, timeout=20).json()
            c = next(x for x in am["categories"] if x["id"] == cid)
            assert c["builder"] is True and c["base_options"][0]["price"] == 1.25
            r2 = requests.put(f"{API}/admin/categories/{cid}", headers=auth,
                              json={**body, "builder": False, "base_options": []}, timeout=20)
            assert r2.status_code == 200
            am = requests.get(f"{API}/admin/menu", headers=auth, timeout=20).json()
            c = next(x for x in am["categories"] if x["id"] == cid)
            assert c["builder"] is False and c["base_options"] == []
            bad = requests.put(f"{API}/admin/categories/{cid}", headers=auth,
                               json={**body, "base_options": [{"label": "x", "price": -1}]}, timeout=20)
            assert bad.status_code == 422
        finally:
            requests.delete(f"{API}/admin/categories/{cid}", headers=auth, timeout=20)


# Settings + reviews
class TestSettingsReviews:
    def test_settings(self):
        s = requests.get(f"{API}/settings", timeout=20).json()
        assert "Lunedì: 19:00 – 00:00" in s["hours"] and "Martedì: Chiuso" in s["hours"]
        assert "Sabato: 19:00 – 02:00" in s["hours"]
        assert s["maps_url"].startswith("https://maps.google.com/maps/place/")
        assert s["google_review_url"].startswith("https://www.google.com/search?hl=it&q=recensioni+di+hermanos-pub")

    def test_reviews(self):
        authors = {r["author"] for r in requests.get(f"{API}/reviews", timeout=20).json()}
        assert {"Aniello Barretta", "Maria Esposito", "Pasquale Zeno"} <= authors
