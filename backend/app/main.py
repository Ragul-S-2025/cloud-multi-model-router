
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.router import health, models, router, analytics

from app.core.config import settings

# Initialize FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        settings.ALLOWED_ORIGIN
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(
    health.router,
    prefix=settings.API_V1_PREFIX
)

app.include_router(
    models.router,
    prefix=settings.API_V1_PREFIX
)

app.include_router(
    router.router,
    prefix=settings.API_V1_PREFIX
)

app.include_router(
    analytics.router,
    prefix=settings.API_V1_PREFIX
)


# Root endpoint
@app.get("/")
async def root():
    return {
        "message": "Multi-Model Router API is running",
        "version": settings.APP_VERSION
    }
