"""
DEVELOPMENT ONLY: load the 21 sample articles the frontend used to hard-code,
so the public site has something to show before Editors write real stories.

Run after ``seed_categories`` (it needs the categories and pilot accounts):

    python -m app.scripts.seed_sample_articles

Articles already in the database (matched by slug) are left alone, so this is
safe to run more than once. Do not run it against production.
"""

import json
from datetime import datetime
from pathlib import Path

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.article import Article
from app.models.category import Category
from app.models.enums import ArticleStatus
from app.models.ticker import TickerItem
from app.models.user import User

SAMPLE_FILE = Path(__file__).with_name("sample_articles.json")

# The sample stories are credited to reporters by name (Article.byline); the
# CMS account that "owns" them is the first pilot Editor.
OWNER_EMAIL = "editor1@sandeshaya.lk"

SAMPLE_TICKERS = [
    (2, "විශේෂ නිවේදනය: හෙට දිනයේ දිවයිනේ ප්‍රදේශ කිහිපයකට වැසි අපේක්ෂා කෙරේ.", None),
    (1, "කොළඹ කොටස් වෙළෙඳපොළ සමස්ත මිල දර්ශකය අද දිනයේ ඒකක 45කින් ඉහළට.",
     "/article/central-bank-reports-export-revenue-growth"),
    (0, "පාර්ලිමේන්තුවේ සභාවාරය හෙට පෙරවරු 9.30ට යළි රැස්වීමට නියමිතයි.", None),
]

EXTRA_PARAGRAPHS = (
    "මෙම පුවත පිළිබඳ වැඩිදුර තොරතුරු ලැබෙමින් පවතින අතර, අදාළ බලධාරීන්ගේ "
    "නිල ප්‍රකාශ ලැබුණු වහාම සන්දේශය ඒවා ඔබ වෙත ගෙන එනු ඇත.",
    "සන්දේශය පුවත් සේවය මෙම සිදුවීම පිළිබඳව දිගටම වාර්තා කරනු ඇත.",
)


def main() -> None:
    samples = json.loads(SAMPLE_FILE.read_text(encoding="utf-8"))

    with SessionLocal() as db:
        owner = db.scalar(select(User).where(User.email == OWNER_EMAIL))
        if owner is None:
            raise SystemExit(
                f"{OWNER_EMAIL} not found. Run `python -m app.scripts.seed_categories` first."
            )

        categories = {c.slug: c for c in db.scalars(select(Category))}
        has_lead = db.scalar(select(Article.id).where(Article.is_lead_story.is_(True)))

        added = 0
        for index, sample in enumerate(samples):
            if db.scalar(select(Article.id).where(Article.slug == sample["slug"])):
                continue

            category = categories.get(sample["category"]["slug"])
            if category is None:
                raise SystemExit(f"Unknown category: {sample['category']['slug']}")

            db.add(
                Article(
                    title=sample["title"],
                    slug=sample["slug"],
                    summary=sample["summary"],
                    content="\n\n".join((sample["summary"], *EXTRA_PARAGRAPHS)),
                    category_id=category.id,
                    author_id=owner.id,
                    byline=sample["author"]["name"],
                    status=ArticleStatus.PUBLISHED,
                    # The first sample was the homepage lead story.
                    is_lead_story=index == 0 and not has_lead,
                    photographer_credit=sample.get("photographerCredit"),
                    cover_image_key=sample.get("coverImageUrl"),
                    view_count=sample["viewCount"],
                    like_count=sample["likeCount"],
                    published_at=datetime.fromisoformat(
                        sample["publishedAt"].replace("Z", "+00:00")
                    ),
                )
            )
            added += 1

        db.commit()

        # The three alerts the homepage ticker used to hard-code.
        tickers_added = 0
        if db.scalar(select(TickerItem.id).limit(1)) is None:
            for priority, text_, link in SAMPLE_TICKERS:
                db.add(TickerItem(text=text_, link_url=link, priority=priority,
                                  is_active=True, created_by_id=owner.id))
                tickers_added += 1
            db.commit()

    print(f"Added {added} sample articles ({len(samples) - added} already present).")
    print(f"Added {tickers_added} sample ticker alerts"
          + ("." if tickers_added else " (ticker already has alerts)."))


if __name__ == "__main__":
    main()
