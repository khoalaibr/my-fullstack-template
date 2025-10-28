from fastapi import APIRouter, Header


router = APIRouter()


@router.get("/me")
async def me(x_user: str | None = Header(default=None), x_tenant: str | None = Header(default=None)):
    return {"user": x_user, "tenant": x_tenant}