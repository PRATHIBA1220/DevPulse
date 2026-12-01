import bcrypt
from app.extensions import db
from app.models.base import TimestampMixin, gen_uuid


class User(db.Model, TimestampMixin):
    __tablename__ = "users"

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="user")  # user | admin
    is_active = db.Column(db.Boolean, default=True, nullable=False)

    skills = db.relationship("Skill", backref="user", cascade="all, delete-orphan", lazy="dynamic")
    goals = db.relationship("Goal", backref="user", cascade="all, delete-orphan", lazy="dynamic")
    projects = db.relationship("Project", backref="user", cascade="all, delete-orphan", lazy="dynamic")
    daily_logs = db.relationship("DailyLog", backref="user", cascade="all, delete-orphan", lazy="dynamic")

    def set_password(self, raw_password: str):
        self.password_hash = bcrypt.hashpw(raw_password.encode(), bcrypt.gensalt()).decode()

    def check_password(self, raw_password: str) -> bool:
        return bcrypt.checkpw(raw_password.encode(), self.password_hash.encode())

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat(),
        }
