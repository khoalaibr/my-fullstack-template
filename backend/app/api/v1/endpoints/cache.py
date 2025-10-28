from fastapi import APIRouter
import redis.asyncio as aioredis
from app.core.config import settings


router = APIRouter()
redis_client = aioredis.from_url(settings.REDIS_URL)


@router.get("/health")
async def cache_health():
    pong = await redis_client.ping()
    return {"redis": "ok", "pong": pong}