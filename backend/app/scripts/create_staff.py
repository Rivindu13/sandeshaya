
from getpass import getpass

from pydantic import EmailStr, TypeAdapter
from sqlalchemy import func, select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.user import User


ROLE_LIMITS = {
    "ADMIN": 1,
    "EDITOR": 2,
}


def main():
    role = input("Role (ADMIN/EDITOR): ").strip().upper()

    if role not in ROLE_LIMITS:
        raise SystemExit("Invalid role.")

    name = input("Full name: ").strip()
    byline = input("Public byline: ").strip()

    email = str(
        TypeAdapter(EmailStr).validate_python(
            input("Email: ").strip()
        )
    ).lower()

    if not name or not byline:
        raise SystemExit("Name and byline are required.")

    with SessionLocal() as db:
        count = db.scalar(
            select(func.count())
            .select_from(User)
            .where(User.role == role)
        ) or 0

        if count >= ROLE_LIMITS[role]:
            raise SystemExit(
                f"Account limit reached for {role}."
            )

        existing = db.scalar(
            select(User).where(User.email == email)
        )

        if existing:
            raise SystemExit("Email already registered.")

        password = getpass("Password (12+ characters): ")
        confirm = getpass("Confirm password: ")

        if len(password) < 12:
            raise SystemExit("Password is too short.")

        if password != confirm:
            raise SystemExit("Passwords do not match.")

        user = User(
            name=name,
            email=email,
            byline=byline,
            role=role,
            password_hash=hash_password(password),
            is_active=True,
        )

        db.add(user)
        db.commit()

    print(f"{role} account created: {email}")


if __name__ == "__main__":
    main()
