import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes import router


class SinglePageApp(StaticFiles):
    """Serves the built web app. Unknown paths fall back to index.html (like the nginx setup in
    docker-compose), but API paths keep returning a real 404."""

    async def get_response(self, path, scope):
        try:
            return await super().get_response(path, scope)
        except StarletteHTTPException as exc:
            if exc.status_code == 404 and not path.startswith("api/"):
                return await super().get_response("index.html", scope)
            raise


def create_app(static_dir: str | None = None) -> FastAPI:
    """static_dir is the built frontend. It is only set for the one-container deployment
    (root Dockerfile, for example on Hugging Face Spaces). docker-compose serves the frontend with nginx."""
    application = FastAPI(title="Suraksha Voice API", version="0.1.0")

    @application.middleware("http")
    async def basic_headers(request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        if request.url.path.startswith("/api/"):
            response.headers.setdefault("Cache-Control", "no-store")
        return response

    application.include_router(router)
    folder = Path(static_dir or os.getenv("STATIC_DIR", ""))
    if static_dir or os.getenv("STATIC_DIR"):
        if folder.is_dir():
            application.mount("/", SinglePageApp(directory=folder, html=True), name="web")
    return application


app = create_app()
