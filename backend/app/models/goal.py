from app.extensions import db
from app.models.base import TimestampMixin, gen_uuid


class Goal(db.Model, TimestampMixin):
    __tablename__ = "goals"

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default="pending")
    due_date = db.Column(db.Date, nullable=True)

    tasks = db.relationship("GoalTask", backref="goal", cascade="all, delete-orphan", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id, "title": self.title, "description": self.description,
            "status": self.status,
            "due_date": self.due_date.isoformat() if self.due_date else None,
        }


class GoalTask(db.Model, TimestampMixin):
    __tablename__ = "goal_tasks"

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    goal_id = db.Column(db.String(36), db.ForeignKey("goals.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    is_done = db.Column(db.Boolean, default=False)
