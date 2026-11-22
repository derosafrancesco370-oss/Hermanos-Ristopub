import asyncio
import hmac
import io
import logging
import os
import time
import uuid
from collections import OrderedDict
from contextlib import suppress
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import List, Optional

import jwt
import requests
from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, Depends, File, Header, HTTPException, Request, Response, UploadFile
from fastapi.concurrency import run_in_threadpool
from motor.motor_asyncio import AsyncIOMotorClient
from PIL import Image, ImageOps
from pydantic import BaseModel, Field
from pymongo import ASCENDING, IndexModel
from starlette.middleware.cors import CORSMiddleware

from seed_data import SEED

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]

ADMIN_PASSWORD = os.environ['ADMIN_PASSWORD']
JWT_SECRET = os.environ['JWT_SECRET']
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
APP_NAME = "hermanos-menu"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

INDEXES: dict[str, list[IndexModel]] = {
    "categories": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("order", ASCENDING)], name="order")],
    "dishes": [IndexModel([("id", ASCENDING)], name="id", unique=True),
               IndexModel([("category_id", ASCENDING), ("order", ASCENDING)], name="cat_order")],
    "reviews": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "files": [IndexModel([("storage_path", ASCENDING)], name="path", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api = APIRouter(prefix="/api")

DEFAULT_SETTINGS = {
    "whatsapp": "393518160611",
    "phone": "",
    "instagram": "https://www.instagram.com/hermanos_ristopub_giugliano?bqrl=aXpnbGZ2enhpMmRn",
    "facebook": "https://www.facebook.com/share/1DunTZd1Kt/?mibextid=wwXIfr",
    "tiktok": "https://www.tiktok.com/@hermanospub2018?_r=1&_t=ZN-9BcKpLrNoda",
    "address": "",
    "maps_url": "",
    "hours": "",
    "google_review_url": "",
    "public_url": "",
    "hero_image": "",
}


# ---------- Models ----------
class Variant(BaseModel):
    label: str
    price: float = Field(ge=0)


class CategoryIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    note: str = ""
    layout: str = Field("cards", pattern="^(cards|list)$")
    visible: bool = True
    builder: bool = False
    base_options: List[Variant] = []


class Category(CategoryIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order: int = 0


class DishIn(BaseModel):
    category_id: str
    name: str = Field(min_length=1, max_length=120)
    description: str = ""
    ingredients: List[str] = []
    price: Optional[float] = Field(None, ge=0)
    price_note: str = ""
    variants: List[Variant] = []
    section: str = ""
    allergens: List[str] = []
    tags: List[str] = []
    frozen: bool = False
    available: bool = True
    image: str = ""


class Dish(DishIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order: int = 0


class ReviewIn(BaseModel):
    author: str = Field(min_length=1, max_length=80)
    text: str = Field(min_length=1, max_length=1500)
    rating: int = Field(5, ge=1, le=5)
    date: str = ""


class Review(ReviewIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class SettingsIn(BaseModel):
    whatsapp: str = ""
    phone: str = ""
    instagram: str = ""
    facebook: str = ""
    tiktok: str = ""
    address: str = ""
    maps_url: str = ""
    hours: str = ""
    google_review_url: str = ""
    public_url: str = ""
    hero_image: str = ""


class LoginIn(BaseModel):
    password: str


class ReorderIn(BaseModel):
    ids: List[str]


# ---------- Auth ----------
_failed: dict[str, list[float]] = {}


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for")
    return fwd.split(",")[0].strip() if fwd else (request.client.host if request.client else "unknown")


async def require_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Non autorizzato")
    try:
        payload = jwt.decode(authorization[7:], JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "Sessione scaduta, accedi di nuovo")
    if payload.get("role") != "admin":
        raise HTTPException(403, "Accesso negato")
    return payload


@api.post("/admin/login")
async def admin_login(body: LoginIn, request: Request):
    ip = client_ip(request)
    now = time.time()
    attempts = [t for t in _failed.get(ip, []) if now - t < 900]
    if len(attempts) >= 5:
        raise HTTPException(429, "Troppi tentativi. Riprova tra 15 minuti.")
    if not hmac.compare_digest(body.password.encode(), ADMIN_PASSWORD.encode()):
        attempts.append(now)
        _failed[ip] = attempts
        raise HTTPException(401, "Password non corretta")
    _failed.pop(ip, None)
    token = jwt.encode({"role": "admin", "exp": datetime.now(timezone.utc) + timedelta(hours=12)}, JWT_SECRET, algorithm="HS256")
    return {"token": token}


@api.get("/admin/me")
async def admin_me(_=Depends(require_admin)):
    return {"ok": True}


# ---------- Storage ----------
_storage_key = None
_file_cache: "OrderedDict[str, tuple[bytes, str]]" = OrderedDict()


def init_storage(force: bool = False):
    global _storage_key
    if _storage_key and not force:
        return _storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    _storage_key = resp.json()["storage_key"]
    return _storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": init_storage(), "Content-Type": content_type}, data=data, timeout=120)
    if resp.status_code == 404:
        resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                            headers={"X-Storage-Key": init_storage(True), "Content-Type": content_type}, data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str) -> tuple[bytes, str]:
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    if resp.status_code == 404:
        resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage(True)}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "image/webp")


def optimize_image(data: bytes) -> bytes:
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
    img = img.convert("RGB")
    img.thumbnail((1400, 1400))
    out = io.BytesIO()
    img.save(out, "WEBP", quality=80, method=4)
    return out.getvalue()


@api.post("/admin/upload")
async def upload(file: UploadFile = File(...), _=Depends(require_admin)):
    if not (file.content_type or "").startswith("image/"):
        raise HTTPException(400, "Carica un file immagine (JPG, PNG, WEBP)")
    raw = await file.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(400, "Immagine troppo grande (max 15 MB)")
    try:
        data = await run_in_threadpool(optimize_image, raw)
    except Exception:
        raise HTTPException(400, "Immagine non valida")
    path = f"{APP_NAME}/images/{uuid.uuid4()}.webp"
    result = await run_in_threadpool(put_object, path, data, "image/webp")
    await db.files.insert_one({"id": str(uuid.uuid4()), "storage_path": result["path"], "original_filename": file.filename,
                               "content_type": "image/webp", "size": result.get("size", len(data)), "is_deleted": False,
                               "created_at": datetime.now(timezone.utc).isoformat()})
    return {"path": result["path"]}


@api.get("/files/{path:path}")
async def serve_file(path: str):
    headers = {"Cache-Control": "public, max-age=31536000, immutable"}
    if path in _file_cache:
        data, ctype = _file_cache[path]
        return Response(content=data, media_type=ctype, headers=headers)
    record = await db.files.find_one({"storage_path": path, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(404, "File non trovato")
    data, _ = await run_in_threadpool(get_object, path)
    _file_cache[path] = (data, record["content_type"])
    if len(_file_cache) > 150:
        _file_cache.popitem(last=False)
    return Response(content=data, media_type=record["content_type"], headers=headers)


# ---------- Public ----------
async def load_settings() -> dict:
    doc = await db.settings.find_one({"key": "main"}, {"_id": 0, "key": 0}) or {}
    return {**DEFAULT_SETTINGS, **doc}


async def load_menu(public: bool):
    cq = {"visible": True} if public else {}
    dq = {"available": True} if public else {}
    cats = await db.categories.find(cq, {"_id": 0}).sort("order", 1).to_list(500)
    dishes = await db.dishes.find(dq, {"_id": 0}).sort([("category_id", 1), ("order", 1)]).to_list(5000)
    return {"categories": [Category(**c).model_dump() for c in cats], "dishes": [Dish(**x).model_dump() for x in dishes]}


@api.get("/")
async def root():
    return {"message": "Hermanos menu API"}


@api.get("/menu")
async def public_menu():
    return await load_menu(True)


@api.get("/settings")
async def public_settings():
    return await load_settings()


@api.get("/reviews")
async def public_reviews():
    docs = await db.reviews.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return [Review(**r).model_dump() for r in docs]


# ---------- Admin: categories ----------
@api.get("/admin/menu")
async def admin_menu(_=Depends(require_admin)):
    return await load_menu(False)


@api.post("/admin/categories")
async def create_category(body: CategoryIn, _=Depends(require_admin)):
    last = await db.categories.find_one({}, {"_id": 0, "order": 1}, sort=[("order", -1)])
    cat = Category(**body.model_dump(), order=(last["order"] + 1) if last else 0)
    await db.categories.insert_one(cat.model_dump())
    return cat.model_dump()


@api.put("/admin/categories/reorder")
async def reorder_categories(body: ReorderIn, _=Depends(require_admin)):
    for i, cid in enumerate(body.ids):
        await db.categories.update_one({"id": cid}, {"$set": {"order": i}})
    return {"ok": True}


@api.put("/admin/categories/{cid}")
async def update_category(cid: str, body: CategoryIn, _=Depends(require_admin)):
    res = await db.categories.update_one({"id": cid}, {"$set": body.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(404, "Categoria non trovata")
    return Category(**await db.categories.find_one({"id": cid}, {"_id": 0})).model_dump()


@api.delete("/admin/categories/{cid}")
async def delete_category(cid: str, _=Depends(require_admin)):
    if await db.dishes.count_documents({"category_id": cid}) > 0:
        raise HTTPException(400, "La categoria contiene ancora dei piatti: spostali o eliminali prima.")
    res = await db.categories.delete_one({"id": cid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Categoria non trovata")
    return {"ok": True}


# ---------- Admin: dishes ----------
async def ensure_category(cid: str):
    if not await db.categories.find_one({"id": cid}, {"_id": 1}):
        raise HTTPException(400, "Categoria inesistente")


@api.post("/admin/dishes")
async def create_dish(body: DishIn, _=Depends(require_admin)):
    await ensure_category(body.category_id)
    last = await db.dishes.find_one({"category_id": body.category_id}, {"_id": 0, "order": 1}, sort=[("order", -1)])
    dish = Dish(**body.model_dump(), order=(last["order"] + 1) if last else 0)
    await db.dishes.insert_one(dish.model_dump())
    return dish.model_dump()


@api.put("/admin/dishes/reorder")
async def reorder_dishes(body: ReorderIn, _=Depends(require_admin)):
    for i, did in enumerate(body.ids):
        await db.dishes.update_one({"id": did}, {"$set": {"order": i}})
    return {"ok": True}


@api.put("/admin/dishes/{did}")
async def update_dish(did: str, body: DishIn, _=Depends(require_admin)):
    await ensure_category(body.category_id)
    existing = await db.dishes.find_one({"id": did}, {"_id": 0})
    if not existing:
        raise HTTPException(404, "Piatto non trovato")
    update = body.model_dump()
    if existing["category_id"] != body.category_id:
        last = await db.dishes.find_one({"category_id": body.category_id}, {"_id": 0, "order": 1}, sort=[("order", -1)])
        update["order"] = (last["order"] + 1) if last else 0
    await db.dishes.update_one({"id": did}, {"$set": update})
    return Dish(**await db.dishes.find_one({"id": did}, {"_id": 0})).model_dump()


@api.delete("/admin/dishes/{did}")
async def delete_dish(did: str, _=Depends(require_admin)):
    res = await db.dishes.delete_one({"id": did})
    if res.deleted_count == 0:
        raise HTTPException(404, "Piatto non trovato")
    return {"ok": True}


# ---------- Admin: reviews & settings ----------
@api.post("/admin/reviews")
async def create_review(body: ReviewIn, _=Depends(require_admin)):
    review = Review(**body.model_dump())
    await db.reviews.insert_one(review.model_dump())
    return review.model_dump()


@api.delete("/admin/reviews/{rid}")
async def delete_review(rid: str, _=Depends(require_admin)):
    res = await db.reviews.delete_one({"id": rid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Recensione non trovata")
    return {"ok": True}


@api.put("/admin/settings")
async def update_settings(body: SettingsIn, _=Depends(require_admin)):
    await db.settings.update_one({"key": "main"}, {"$set": body.model_dump()}, upsert=True)
    return await load_settings()


# ---------- Seed ----------
async def seed_menu():
    if await db.categories.count_documents({}) > 0:
        return
    for ci, cat in enumerate(SEED):
        c = Category(name=cat["name"], note=cat["note"], layout=cat["layout"], order=ci,
                     builder=cat.get("builder", False), base_options=cat.get("base_options", []))
        await db.categories.insert_one(c.model_dump())
        docs = [Dish(category_id=c.id, order=di, **dish).model_dump() for di, dish in enumerate(cat["dishes"])]
        await db.dishes.insert_many(docs)
    logger.info("Menu seeded")


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_menu()
    try:
        await run_in_threadpool(init_storage)
    except Exception as e:
        logger.error(f"Storage init failed: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
