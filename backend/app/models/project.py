from app.extensions import db
from app.models.base import TimestampMixin, gen_uuid


class Project(db.Model, TimestampMixin):
    __tablename__ = "projects"

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    name = db.Column(db.String(150), nullable=False)
    github_url = db.Column(db.String(300), nullable=True)
    status = db.Column(db.String(20), default="planning")
    completion_pct = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "github_url": self.github_url,
            "status": self.status, "completion_pct": self.completion_pct,
        }
