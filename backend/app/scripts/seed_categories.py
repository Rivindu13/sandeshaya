"""
Seed the news categories and the pilot CMS accounts.

Safe to run more than once: existing rows (matched by slug / email) are
updated in place, missing ones are added.

    python -m app.scripts.seed_categories
"""

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.category import Category
from app.models.enums import DEFAULT_EDITOR_PERMISSIONS, UserRole
from app.models.user import User


# Must match frontend/apps/web/src/constants/categories.ts
CATEGORIES = [
    {
        "slug": "politics",
        "name": "Politics",
        "name_sinhala": "දේශපාලන",
        "description": "National politics, parliamentary debates, and policy decisions",
        "sort_order": 1,
    },
    {
        "slug": "economy",
        "name": "Economy",
        "name_sinhala": "ආර්ථික",
        "description": "Markets, business, central bank updates, and trade analysis",
        "sort_order": 2,
    },
    {
        "slug": "sports",
        "name": "Sports",
        "name_sinhala": "ක්‍රීඩා",
        "description": "Cricket, local tournaments, international competitions, and athletics",
        "sort_order": 3,
    },
    {
        "slug": "technology",
        "name": "Technology",
        "name_sinhala": "තාක්ෂණික",
        "description": "Tech innovations, digital Sri Lanka, cybersecurity, and science",
        "sort_order": 4,
    },
    {
        "slug": "world",
        "name": "World",
        "name_sinhala": "විදේශ",
        "description": "Global affairs, international diplomatic relations, and world news",
        "sort_order": 5,
    },
    {
        "slug": "entertainment",
        "name": "Entertainment",
        "name_sinhala": "කලාව සහ සංස්කෘතිය",
        "description": "Arts, culture, cinema, literature, and social life",
        "sort_order": 6,
    },
    {
        "slug": "editorial",
        "name": "Editorial",
        "name_sinhala": "විශේෂාංග",
        "description": "Special investigative reporting, in-depth columns, and opinions",
        "sort_order": 7,
    },
]

# Pilot accounts, matching frontend/apps/web/src/features/users/server/userStore.ts
PILOT_USERS = [
    {
        "email": "admin@sandeshaya.lk",
        "name": "Chief Editor (Admin)",
        "byline": "සන්දේශය කර්තෘ මණ්ඩලය",
        "role": UserRole.ADMIN,
        "permissions": [],
    },
    {
        "email": "editor1@sandeshaya.lk",
        "name": "Editor 1",
        "byline": "Editor 1",
        "role": UserRole.EDITOR,
        "permissions": [p.value for p in DEFAULT_EDITOR_PERMISSIONS],
    },
    {
        "email": "editor2@sandeshaya.lk",
        "name": "Editor 2",
        "byline": "Editor 2",
        "role": UserRole.EDITOR,
        "permissions": [p.value for p in DEFAULT_EDITOR_PERMISSIONS],
    },
]


def seed_categories(db) -> None:
    for data in CATEGORIES:
        category = db.scalar(select(Category).where(Category.slug == data["slug"]))
        if category is None:
            db.add(Category(**data))
            print(f"Added category: {data['name']}")
        else:
            for key, value in data.items():
                setattr(category, key, value)
            print(f"Updated category: {data['name']}")


def seed_users(db) -> None:
    # There is only ever one Admin. If it exists (even with a changed
    # email), don't create another one.
    has_admin = db.scalar(select(User.id).where(User.role == UserRole.ADMIN)) is not None
    for data in PILOT_USERS:
        if data["role"] == UserRole.ADMIN and has_admin:
            print("Admin account already exists; skipping the pilot Admin.")
            continue
        user = db.scalar(select(User).where(User.email == data["email"]))
        if user is None:
            db.add(User(**data))
            print(f"Added user: {data['email']}")
        else:
            # Don't overwrite changes the Admin made later; just report it.
            print(f"Already exists: {data['email']}")


def main() -> None:
    with SessionLocal() as db:
        seed_categories(db)
        seed_users(db)
        db.commit()
    print("Seeding complete.")


if __name__ == "__main__":
    main()
