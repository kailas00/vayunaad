import uuid
from fastapi import APIRouter, HTTPException, Depends, Request
from app.core.security import hash_password, verify_password, create_access_token, decode_access_token, get_token_from_header
from app.db.database import db, now_iso
from app.models.schemas import RegisterIn, LoginIn

router = APIRouter(tags=["Authentication"])


async def get_current_user(request: Request) -> dict:
    """Dependency: Extract and validate the authenticated user from JWT token."""
    token = get_token_from_header(request)
    if not token:
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        payload = decode_access_token(token)
        user = await db.users.find_one({"id": payload.get("sub")})
        if not user:
            raise HTTPException(status_code=401, detail="User account not found")
        user_copy = dict(user)
        user_copy.pop("password_hash", None)
        user_copy.pop("_id", None)  # MongoDB ObjectId is not JSON serialisable
        return user_copy
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired session token")


def require_role(*allowed_roles: str):
    """Dependency factory: Enforce role-based access control."""
    async def role_checker(user: dict = Depends(get_current_user)) -> dict:
        if user.get("role") not in allowed_roles:
            raise HTTPException(status_code=403, detail="Access forbidden for this user role")
        return user
    return role_checker


@router.post("/auth/register")
async def register(body: RegisterIn):
    existing = await db.users.find_one({"email": body.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")
    
    user_id = str(uuid.uuid4())
    doc = {
        "id": user_id,
        "name": body.name.strip(),
        "email": body.email.lower(),
        "password_hash": hash_password(body.password),
        "role": "citizen",  # staff roles are never self-assigned
        "saved_areas": ["oak-residency"],
        "created_at": now_iso(),
    }
    await db.users.insert_one(doc)
    token = create_access_token(user_id, doc["email"], doc["role"])
    return {
        "token": token,
        "user": {"id": user_id, "name": doc["name"], "email": doc["email"], "role": doc["role"], "saved_areas": doc["saved_areas"]}
    }


@router.post("/auth/login")
async def login(body: LoginIn):
    user = await db.users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token(user["id"], user["email"], user["role"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "saved_areas": user.get("saved_areas", ["oak-residency"])
        }
    }


@router.get("/auth/me")
async def get_my_profile(user: dict = Depends(get_current_user)):
    return user
