import uvicorn
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from utils import log
from routes.base import router
from routes.health import health_router
from routes.applications import router as applications_router
from routes.job_postings import router as job_postings_router
from routes.offers import router as offers_router, offers_router as standalone_offers_router
import conf
from init import init, deinit

log.init(conf.get_log_level())
logger = log.get_logger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize auth client if enabled
    if conf.USE_AUTH:
        from utils import auth
        app.state.auth_client = auth.AuthClient(conf.get_auth_config())
    else:
        logger.warning("Authentication is disabled (set USE_AUTH to enable)")

    # Initialize all registered components
    await init(app)

    yield

    # Deinitialize all registered components
    await deinit(app)

app = FastAPI(
    title="Backend API",
    version="0.1.0",
    docs_url="/docs",
    lifespan=lifespan,
    debug=conf.get_http_expose_errors(),
)

app.include_router(router)
app.include_router(health_router)
app.include_router(applications_router)
app.include_router(job_postings_router)
app.include_router(offers_router)
app.include_router(standalone_offers_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def main() -> None:
    if not conf.validate():
        raise ValueError("Invalid configuration.")

    http_conf = conf.get_http_conf()
    logger.info(f"Starting API on port {http_conf.port}")
    uvicorn.run(
        "main:app",
        host=http_conf.host,
        port=http_conf.port,
        reload=http_conf.autoreload,
        log_level="info",
        log_config=None
    )


if __name__ == "__main__":
    main()
