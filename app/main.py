
from fastapi import FastAPI

from app.core.config import settings
from app.api.router import health, models, router, analytics


# Initialize FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG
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
