"""
Where image bytes live. The rest of the app only uses `get_storage()`, so
switching to Cloudflare R2 / AWS S3 later means adding one class here, not
changing any endpoints (docs/storage-architecture.md).

Key layout (never chosen by the browser; built from a random asset id):
    private/originals/<id>.<ext>    the file exactly as uploaded (never public)
    public/<id>/article.webp        resized for the site
    public/<id>/thumb.webp          small, for cards and lists
    public/<id>/download.jpg        watermarked copy for readers to download
"""

from functools import lru_cache
from pathlib import Path
from typing import Protocol

from app.core.config import get_settings


class Storage(Protocol):
    def put(self, key: str, data: bytes, content_type: str) -> None: ...
    def get(self, key: str) -> bytes | None: ...
    def delete(self, key: str) -> None: ...


class LocalStorage:
    """Development storage: a folder on disk (gitignored)."""

    def __init__(self, root: Path):
        self.root = root.resolve()

    def _path(self, key: str) -> Path:
        path = (self.root / key).resolve()
        # Keys are built by the server, but never allow escaping the folder.
        if self.root not in path.parents:
            raise ValueError(f"Invalid storage key: {key!r}")
        return path

    def put(self, key: str, data: bytes, content_type: str) -> None:
        path = self._path(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(path.suffix + ".part")
        tmp.write_bytes(data)
        tmp.replace(path)

    def get(self, key: str) -> bytes | None:
        path = self._path(key)
        return path.read_bytes() if path.is_file() else None

    def delete(self, key: str) -> None:
        self._path(key).unlink(missing_ok=True)


@lru_cache
def get_storage() -> Storage:
    settings = get_settings()
    if settings.storage_backend == "local":
        return LocalStorage(Path(settings.local_storage_dir))
    raise RuntimeError(
        f"Storage backend {settings.storage_backend!r} is not set up yet. "
        "Use STORAGE_BACKEND=local, or add the cloud provider in services/storage.py."
    )
