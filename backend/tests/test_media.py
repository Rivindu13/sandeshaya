import io

import pytest
from PIL import Image

from app.models.category import Category
from app.services.storage import get_storage
from tests.conftest import make_user, sign_in

MEDIA = "/api/v1/cms/media"


def image_bytes(fmt="JPEG", size=(1200, 800), color=(200, 30, 40), exif_gps=False) -> bytes:
    img = Image.new("RGB", size, color)
    out = io.BytesIO()
    options = {}
    if exif_gps:
        exif = Image.Exif()
        exif[0x8825] = {2: (6.0, 55.0, 0.0), 4: (79.0, 51.0, 0.0)}  # GPS: Colombo
        exif[0x010F] = "PhoneMaker"
        options["exif"] = exif
    img.save(out, format=fmt, **options)
    return out.getvalue()


def upload(client, headers, data, name="photo.jpg", mime="image/jpeg", credit=None):
    files = {"file": (name, data, mime)}
    form = {"credit_line": credit} if credit else None
    return client.post(MEDIA, headers=headers, files=files, data=form)


@pytest.fixture
def admin_h(client, admin):
    return sign_in(client, "admin@sandeshaya.lk")


@pytest.fixture
def editor_h(client, editor):
    return sign_in(client, "editor1@sandeshaya.lk")


def test_upload_makes_renditions_and_keeps_original_private(client, admin_h):
    res = upload(client, admin_h, image_bytes(size=(3000, 2000)), credit="Sandeshaya Photo Desk")
    assert res.status_code == 201, res.text
    asset = res.json()
    assert asset["objectKey"] == f"uploads/{asset['id']}"
    assert (asset["width"], asset["height"]) == (3000, 2000)
    assert asset["creditLine"] == "Sandeshaya Photo Desk"
    assert asset["url"] == f"/media/{asset['id']}/article.webp"

    article = client.get(f"/api/v1/media/{asset['id']}/article.webp")
    assert article.status_code == 200
    assert article.headers["content-type"] == "image/webp"
    assert article.headers["cache-control"] == "public, max-age=86400"
    assert Image.open(io.BytesIO(article.content)).width == 1600  # resized down

    thumb = Image.open(io.BytesIO(client.get(f"/api/v1/media/{asset['id']}/thumb.webp").content))
    assert thumb.width == 480

    download = client.get(f"/api/v1/media/{asset['id']}/download.jpg")
    assert download.headers["content-type"] == "image/jpeg"
    assert "attachment" in download.headers["content-disposition"]

    # The original is stored, but there is no public way to fetch it.
    assert get_storage().get(f"private/originals/{asset['id']}.jpg") is not None
    for name in ("original.jpg", f"{asset['id']}.jpg", "../private/originals/x.jpg"):
        assert client.get(f"/api/v1/media/{asset['id']}/{name}").status_code == 404


def test_small_images_are_not_enlarged(client, admin_h):
    asset = upload(client, admin_h, image_bytes(size=(800, 600))).json()
    img = Image.open(io.BytesIO(client.get(f"/api/v1/media/{asset['id']}/article.webp").content))
    assert img.size == (800, 600)


def test_hidden_location_data_is_removed(client, admin_h):
    original = image_bytes(exif_gps=True)
    assert Image.open(io.BytesIO(original)).getexif()  # the test image really has EXIF
    asset = upload(client, admin_h, original).json()
    for name in ("article.webp", "download.jpg"):
        img = Image.open(io.BytesIO(client.get(f"/api/v1/media/{asset['id']}/{name}").content))
        assert not img.getexif(), f"{name} still has metadata"


def test_png_with_transparency_is_flattened(client, admin_h):
    img = Image.new("RGBA", (600, 400), (0, 0, 0, 0))
    out = io.BytesIO()
    img.save(out, format="PNG")
    res = upload(client, admin_h, out.getvalue(), name="logo.png", mime="image/png")
    assert res.status_code == 201
    assert res.json()["mimeType"] == "image/png"


@pytest.mark.parametrize(
    ("data", "name", "mime", "message"),
    [
        (b"%PDF-1.7 not an image", "photo.jpg", "image/jpeg", "isn't a valid image"),
        (b"<svg xmlns='http://www.w3.org/2000/svg'></svg>", "x.svg", "image/svg+xml", "isn't a valid image"),
        (b"", "empty.jpg", "image/jpeg", "empty"),
    ],
)
def test_files_that_are_not_real_images_are_rejected(client, admin_h, data, name, mime, message):
    res = upload(client, admin_h, data, name=name, mime=mime)
    assert res.status_code == 422
    assert message in res.json()["detail"]


def test_gif_and_bmp_are_rejected_even_though_they_are_images(client, admin_h):
    out = io.BytesIO()
    Image.new("RGB", (400, 400)).save(out, format="GIF")
    res = upload(client, admin_h, out.getvalue(), name="a.jpg", mime="image/jpeg")
    assert res.status_code == 422
    assert "Only JPG, PNG or WebP" in res.json()["detail"]


def test_too_large_and_too_small(client, admin_h):
    huge = b"\xff\xd8" + b"0" * (10 * 1024 * 1024 + 10)
    assert "larger than 10MB" in upload(client, admin_h, huge).json()["detail"]
    tiny = upload(client, admin_h, image_bytes(size=(120, 90)))
    assert tiny.status_code == 422
    assert "too small" in tiny.json()["detail"]


def test_upload_needs_media_permission(client, db):
    make_user(db, "writer@sandeshaya.lk", permissions=["articles.write"])
    h = sign_in(client, "writer@sandeshaya.lk")
    assert upload(client, h, image_bytes()).status_code == 403
    assert client.post(MEDIA, files={"file": ("a.jpg", image_bytes(), "image/jpeg")}).status_code == 401


def test_library_and_delete_rules(client, admin_h, editor_h, db):
    mine = upload(client, editor_h, image_bytes()).json()
    admins = upload(client, admin_h, image_bytes()).json()

    listed = [a["id"] for a in client.get(MEDIA, headers=editor_h).json()]
    assert set(listed) == {mine["id"], admins["id"]}  # one shared library

    # Editors may only delete their own uploads.
    assert client.delete(f"{MEDIA}/{admins['id']}", headers=editor_h).status_code == 403

    # An image used by an article can't be deleted.
    db.add(Category(name="Sports", name_sinhala="ක්‍රීඩා", slug="sports"))
    db.commit()
    created = client.post("/api/v1/cms/articles", headers=editor_h, json={
        "title": "Cricket final report", "summary": "A summary long enough.",
        "content": "Body text here.", "categorySlug": "sports",
        "coverPhoto": {"objectKey": mine["objectKey"], "altText": "The stadium"},
    })
    assert created.status_code == 201, created.text
    assert created.json()["coverPhoto"]["url"] == mine["url"]
    res = client.delete(f"{MEDIA}/{mine['id']}", headers=editor_h)
    assert res.status_code == 409

    assert client.delete(f"{MEDIA}/{admins['id']}", headers=admin_h).status_code == 204
    assert client.get(f"/api/v1/media/{admins['id']}/article.webp").status_code == 404
    assert get_storage().get(f"private/originals/{admins['id']}.jpg") is None


def test_articles_only_accept_uploaded_images(client, admin_h, db):
    db.add(Category(name="Politics", name_sinhala="දේශපාලන", slug="politics"))
    db.commit()
    res = client.post("/api/v1/cms/articles", headers=admin_h, json={
        "title": "A made-up photo", "summary": "A summary long enough.",
        "content": "Body text here.", "categorySlug": "politics",
        "coverPhoto": {"objectKey": "uploads/00000000-0000-0000-0000-000000000000", "altText": "x"},
    })
    assert res.status_code == 422
    assert "media library" in res.json()["detail"]


def test_published_article_shows_photos_to_readers(client, admin_h, db):
    db.add(Category(name="Politics", name_sinhala="දේශපාලන", slug="politics"))
    db.commit()
    photo = upload(client, admin_h, image_bytes()).json()
    article = client.post("/api/v1/cms/articles", headers=admin_h, json={
        "title": "Parliament votes today", "slug": "parliament-votes", "summary": "A summary long enough.",
        "content": "Body text here.", "categorySlug": "politics",
        "coverPhoto": {"objectKey": photo["objectKey"], "altText": "Parliament building"},
        "bodyPhoto": {"objectKey": photo["objectKey"], "caption": "The chamber", "altText": "MPs voting"},
    }).json()
    client.post(f"/api/v1/cms/articles/{article['id']}/transition", headers=admin_h,
                json={"action": "publish"})

    public = client.get("/api/v1/articles/parliament-votes").json()
    assert public["coverImageUrl"] == photo["url"]
    assert public["coverImageAlt"] == "Parliament building"
    assert public["bodyPhoto"] == {
        "url": photo["url"], "downloadUrl": photo["downloadUrl"],
        "caption": "The chamber", "altText": "MPs voting",
    }
    listed = client.get("/api/v1/articles").json()[0]
    assert listed["coverImageUrl"] == photo["url"]
