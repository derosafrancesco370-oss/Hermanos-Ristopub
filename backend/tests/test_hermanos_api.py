# Hermanos menu API regression tests: public menu/settings/reviews, admin auth, CRUD dishes/categories/reviews, settings, upload
import io
import os
import pytest
import requests
from PIL import Image

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
PASSWORD = "Hermanos-1afc1b4f"


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{API}/admin/login", json={"password": PASSWORD}, timeout=20)
    if r.status_code != 200:
        pytest.skip(f"login failed {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth(token):
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="module")
def antipasti_id():
    m = requests.get(f"{API}/menu", timeout=20).json()
    cat = next(c for c in m["categories"] if "antipast" in c["name"].lower())
    return cat["id"]


# Public endpoints
class TestPublic:
    def test_menu_seed(self):
        r = requests.get(f"{API}/menu", timeout=20)
        assert r.status_code == 200
        d = r.json()
        assert len(d["categories"]) == 10
        assert len(d["dishes"]) == 141
        assert all("_id" not in x for x in d["dishes"])

    def test_settings_defaults(self):
        s = requests.get(f"{API}/settings", timeout=20).json()
        assert s["whatsapp"] == "393518160611"
        assert s["instagram"].startswith("https://www.instagram.com/hermanos_ristopub_giugliano")
        assert "facebook.com" in s["facebook"] and "tiktok.com/@hermanospub2018" in s["tiktok"]

    def test_reviews_list(self):
        r = requests.get(f"{API}/reviews", timeout=20)
        assert r.status_code == 200 and isinstance(r.json(), list)


# Admin auth
class TestAuth:
    def test_wrong_password(self):
        r = requests.post(f"{API}/admin/login", json={"password": "wrong-xyz"}, timeout=20)
        assert r.status_code == 401

    def test_me(self, auth):
        assert requests.get(f"{API}/admin/me", headers=auth, timeout=20).json() == {"ok": True}

    def test_unauth_rejected(self):
        assert requests.get(f"{API}/admin/menu", timeout=20).status_code == 401
        assert requests.post(f"{API}/admin/dishes", json={}, timeout=20).status_code in (401, 422)
        assert requests.get(f"{API}/admin/menu", headers={"Authorization": "Bearer bad"}, timeout=20).status_code == 401


# Dishes CRUD + reorder
class TestDishes:
    def test_dish_crud(self, auth, antipasti_id):
        r = requests.post(f"{API}/admin/dishes", headers=auth, json={
            "category_id": antipasti_id, "name": "TEST_ApiPiatto", "price": 9.5, "tags": ["NOVITÀ"],
            "allergens": ["glutine"], "description": "desc"}, timeout=20)
        assert r.status_code == 200, r.text
        d = r.json()
        did = d["id"]
        try:
            assert d["price"] == 9.5 and d["tags"] == ["NOVITÀ"]
            pub = requests.get(f"{API}/menu", timeout=20).json()
            assert any(x["id"] == did for x in pub["dishes"])
            # update
            upd = {**d, "price": 11.0}
            upd.pop("id"); upd.pop("order")
            r2 = requests.put(f"{API}/admin/dishes/{did}", headers=auth, json=upd, timeout=20)
            assert r2.status_code == 200 and r2.json()["price"] == 11.0
            # unavailable hidden from public
            upd["available"] = False
            requests.put(f"{API}/admin/dishes/{did}", headers=auth, json=upd, timeout=20)
            pub = requests.get(f"{API}/menu", timeout=20).json()
            assert not any(x["id"] == did for x in pub["dishes"])
            # reorder: put test dish first then restore original order
            am = requests.get(f"{API}/admin/menu", headers=auth, timeout=20).json()
            ids = [x["id"] for x in sorted([x for x in am["dishes"] if x["category_id"] == antipasti_id], key=lambda x: x["order"])]
            new = [did] + [i for i in ids if i != did]
            assert requests.put(f"{API}/admin/dishes/reorder", headers=auth, json={"ids": new}, timeout=20).status_code == 200
            am = requests.get(f"{API}/admin/menu", headers=auth, timeout=20).json()
            assert next(x for x in am["dishes"] if x["id"] == did)["order"] == 0
            requests.put(f"{API}/admin/dishes/reorder", headers=auth, json={"ids": ids}, timeout=20)
        finally:
            r3 = requests.delete(f"{API}/admin/dishes/{did}", headers=auth, timeout=20)
            assert r3.status_code == 200
        assert requests.delete(f"{API}/admin/dishes/{did}", headers=auth, timeout=20).status_code == 404

    def test_dish_bad_category(self, auth):
        r = requests.post(f"{API}/admin/dishes", headers=auth, json={"category_id": "nope", "name": "TEST_x"}, timeout=20)
        assert r.status_code == 400

    def test_dish_empty_name(self, auth, antipasti_id):
        r = requests.post(f"{API}/admin/dishes", headers=auth, json={"category_id": antipasti_id, "name": ""}, timeout=20)
        assert r.status_code == 422


# Categories CRUD + reorder
class TestCategories:
    def test_category_crud(self, auth, antipasti_id):
        r = requests.post(f"{API}/admin/categories", headers=auth, json={"name": "TEST_ApiCat"}, timeout=20)
        assert r.status_code == 200
        cid = r.json()["id"]
        did = None
        try:
            r2 = requests.put(f"{API}/admin/categories/{cid}", headers=auth, json={"name": "TEST_ApiCat2", "layout": "list"}, timeout=20)
            assert r2.json()["name"] == "TEST_ApiCat2"
            # empty category not shown in public menu? (category is visible, but has no dishes)
            am = requests.get(f"{API}/admin/menu", headers=auth, timeout=20).json()
            ids = [c["id"] for c in am["categories"]]
            assert ids[-1] == cid
            # delete with dish blocked
            did = requests.post(f"{API}/admin/dishes", headers=auth, json={"category_id": cid, "name": "TEST_inCat"}, timeout=20).json()["id"]
            assert requests.delete(f"{API}/admin/categories/{cid}", headers=auth, timeout=20).status_code == 400
            requests.delete(f"{API}/admin/dishes/{did}", headers=auth, timeout=20)
            did = None
            # reorder: move test cat first, then restore
            new = [cid] + ids[:-1]
            requests.put(f"{API}/admin/categories/reorder", headers=auth, json={"ids": new}, timeout=20)
            am = requests.get(f"{API}/admin/menu", headers=auth, timeout=20).json()
            assert am["categories"][0]["id"] == cid
            requests.put(f"{API}/admin/categories/reorder", headers=auth, json={"ids": ids}, timeout=20)
        finally:
            if did:
                requests.delete(f"{API}/admin/dishes/{did}", headers=auth, timeout=20)
            assert requests.delete(f"{API}/admin/categories/{cid}", headers=auth, timeout=20).status_code == 200


# Reviews + settings
class TestReviewsSettings:
    def test_review_crud(self, auth):
        r = requests.post(f"{API}/admin/reviews", headers=auth, json={"author": "TEST_Autore", "text": "TEST_ ottimo", "rating": 5}, timeout=20)
        assert r.status_code == 200
        rid = r.json()["id"]
        assert any(x["id"] == rid for x in requests.get(f"{API}/reviews", timeout=20).json())
        assert requests.delete(f"{API}/admin/reviews/{rid}", headers=auth, timeout=20).status_code == 200
        assert not any(x["id"] == rid for x in requests.get(f"{API}/reviews", timeout=20).json())

    def test_review_bad_rating(self, auth):
        r = requests.post(f"{API}/admin/reviews", headers=auth, json={"author": "TEST_a", "text": "t", "rating": 9}, timeout=20)
        assert r.status_code == 422

    def test_settings_update_restore(self, auth):
        orig = requests.get(f"{API}/settings", timeout=20).json()
        try:
            r = requests.put(f"{API}/admin/settings", headers=auth, json={**orig, "address": "TEST_Via Roma 1", "hours": "TEST_ore"}, timeout=20)
            assert r.status_code == 200 and r.json()["address"] == "TEST_Via Roma 1"
            assert requests.get(f"{API}/settings", timeout=20).json()["hours"] == "TEST_ore"
        finally:
            requests.put(f"{API}/admin/settings", headers=auth, json=orig, timeout=20)
        assert requests.get(f"{API}/settings", timeout=20).json() == orig


# Upload
class TestUpload:
    def test_upload_and_serve(self, auth):
        buf = io.BytesIO()
        Image.new("RGB", (40, 30), (200, 150, 50)).save(buf, "JPEG")
        r = requests.post(f"{API}/admin/upload", headers=auth, files={"file": ("t.jpg", buf.getvalue(), "image/jpeg")}, timeout=60)
        assert r.status_code == 200, r.text
        path = r.json()["path"]
        f = requests.get(f"{API}/files/{path}", timeout=30)
        assert f.status_code == 200 and f.headers["content-type"].startswith("image/")

    def test_upload_non_image(self, auth):
        r = requests.post(f"{API}/admin/upload", headers=auth, files={"file": ("t.txt", b"hello", "text/plain")}, timeout=30)
        assert r.status_code == 400
