from fastapi import APIRouter
from app.api.v1.endpoints import health, db, cache, me


api_router = APIRouter()


api_router.include_router(health.router, tags=["health"])
api_router.include_router(me.router, tags=["me"])


# Estos estaban bien (no terminan con "/")
api_router.include_router(db.router, prefix="/db", tags=["db"])
api_router.include_router(cache.router, prefix="/cache", tags=["cache"])