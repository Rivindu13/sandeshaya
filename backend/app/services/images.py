"""
Image checks and processing for uploads (docs/storage-architecture.md):

- Trust the file's actual contents, not its name or the browser's MIME type.
- Refuse anything that isn't a real JPEG, PNG or WebP, or is absurdly large.
- Decode and re-encode: this drops hidden data (EXIF, including the GPS
  location phones add) and anything smuggled inside the file.
- Produce the renditions the site uses, plus a watermarked download copy.
"""

import hashlib
import io
from dataclasses import dataclass

from PIL import Image, ImageDraw, ImageFont, ImageOps, UnidentifiedImageError

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_PIXELS = 50_000_000  # ~8K x 6K; stops "decompression bomb" files
MIN_SIDE = 200
ALLOWED_FORMATS = {"JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp"}
EXTENSIONS = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}

ARTICLE_WIDTH = 1600
THUMB_WIDTH = 480
WATERMARK_TEXT = "SANDESHAYA"

# Pillow raises DecompressionBombError above twice this; we check ourselves too.
Image.MAX_IMAGE_PIXELS = MAX_PIXELS


class ImageRejected(ValueError):
    """The upload isn't an image we accept. The message is safe to show staff."""


@dataclass
class Rendition:
    name: str  # "article" | "thumb" | "download"
    data: bytes
    content_type: str
    width: int
    height: int


@dataclass
class ProcessedImage:
    format: str
    mime_type: str
    extension: str
    width: int
    height: int
    checksum: str
    renditions: list[Rendition]


def _resize(image: Image.Image, max_width: int) -> Image.Image:
    if image.width <= max_width:
        return image.copy()
    height = round(image.height * max_width / image.width)
    return image.resize((max_width, height), Image.Resampling.LANCZOS)


def _encode(image: Image.Image, fmt: str, **options) -> bytes:
    out = io.BytesIO()
    image.save(out, format=fmt, **options)
    return out.getvalue()


def _watermark(image: Image.Image) -> Image.Image:
    """Low-opacity repeated text, so a downloaded copy shows where it's from.
    (Watermarks are a courtesy, not copy protection.)"""
    base = image.convert("RGBA")
    layer = Image.new("RGBA", base.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    size = max(18, base.width // 18)
    font = ImageFont.load_default(size=size)
    step_x, step_y = size * 9, size * 4
    for y in range(-step_y, base.height + step_y, step_y):
        offset = (y // step_y % 2) * step_x // 2
        for x in range(-step_x, base.width + step_x, step_x):
            draw.text((x + offset, y), WATERMARK_TEXT, font=font, fill=(255, 255, 255, 46))
    # Small solid credit in the corner.
    corner = ImageFont.load_default(size=max(14, base.width // 60))
    draw.text((base.width - 12, base.height - 12), "© Sandeshaya", font=corner,
              fill=(255, 255, 255, 200), anchor="rd", stroke_width=2, stroke_fill=(0, 0, 0, 160))
    return Image.alpha_composite(base, layer).convert("RGB")


def process_upload(data: bytes) -> ProcessedImage:
    if not data:
        raise ImageRejected("The file is empty.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise ImageRejected("This image is larger than 10MB. Please choose a smaller file.")

    try:
        with Image.open(io.BytesIO(data)) as probe:
            fmt = probe.format
            probe.verify()  # structural check without decoding everything
        image = Image.open(io.BytesIO(data))
        if fmt not in ALLOWED_FORMATS:
            raise ImageRejected("Only JPG, PNG or WebP images can be uploaded.")
        if image.width * image.height > MAX_PIXELS:
            raise ImageRejected("This image has too many pixels. Please resize it first.")
        image.load()
    except ImageRejected:
        raise
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, SyntaxError) as error:
        raise ImageRejected("This file isn't a valid image, or it is damaged.") from error

    # Phones store rotation as metadata; apply it, then drop all metadata.
    image = ImageOps.exif_transpose(image)
    if image.mode not in ("RGB", "L"):
        background = Image.new("RGB", image.size, (255, 255, 255))
        rgba = image.convert("RGBA")
        background.paste(rgba, mask=rgba.split()[-1])
        image = background
    else:
        image = image.convert("RGB")

    if min(image.size) < MIN_SIDE:
        raise ImageRejected(f"This image is too small (at least {MIN_SIDE}px on each side).")

    article = _resize(image, ARTICLE_WIDTH)
    thumb = _resize(image, THUMB_WIDTH)
    download = _watermark(article)

    renditions = [
        Rendition("article", _encode(article, "WEBP", quality=82, method=5),
                  "image/webp", *article.size),
        Rendition("thumb", _encode(thumb, "WEBP", quality=78, method=5),
                  "image/webp", *thumb.size),
        Rendition("download", _encode(download, "JPEG", quality=85, optimize=True),
                  "image/jpeg", *download.size),
    ]

    return ProcessedImage(
        format=fmt,
        mime_type=ALLOWED_FORMATS[fmt],
        extension=EXTENSIONS[fmt],
        width=image.width,
        height=image.height,
        checksum=hashlib.sha256(data).hexdigest(),
        renditions=renditions,
    )
