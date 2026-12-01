from app.extensions import db
from app.models.base import TimestampMixin, gen_uuid


class Skill(db.Model, TimestampMixin):
    __tablename__ = "skills"

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    level = db.Column(db.String(20), default="beginner")
    progress = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "level": self.level,
            "progress": self.progress, "created_at": self.created_at.isoformat(),
        }
