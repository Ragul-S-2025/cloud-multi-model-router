
from sqlalchemy.ext.asyncio import (
    create_async_engine,
    async_sessionmaker,
    AsyncSession
)

from app.core.config import settings


if not settings.DATABASE_URL:
    raise ValueError("DATABASE_URL is not configured.")


engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_pre_ping=True
)


AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


async def close_database():
    await engine.dispose()


from sqlalchemy import text


async def test_database_connection():
    async with engine.connect() as connection:
        result = await connection.execute(text("SELECT 1"))
        return result.scalar_one()

async def create_tables():
    from app.database.models import Base

    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)