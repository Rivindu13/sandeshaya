
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.category import Category


CATEGORIES = [
    ("Local", "local"),
    ("Foreign", "foreign"),
    ("Business", "business"),
    ("Wisheshanga", "wisheshanga"),
    ("Weather", "weather"),
]


def seed_categories():
    with SessionLocal() as db:
        for name, slug in CATEGORIES:
            existing = db.scalar(
                select(Category).where(Category.slug == slug)
            )

            if existing is None:
                db.add(Category(name=name, slug=slug))
                print(f"Added category: {name}")
            else:
                print(f"Already exists: {name}")

        db.commit()

    print("Category seeding complete.")


if __name__ == "__main__":
    seed_categories()
