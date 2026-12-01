from app.extensions import db
from app.models.base import TimestampMixin, gen_uuid


class DailyLog(db.Model, TimestampMixin):
    __tablename__ = "daily_logs"

    id = db.Column(db.String(36), primary_key=True, default=gen_uuid)
    user_id = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    log_date = db.Column(db.Date, nullable=False)
    study_hours = db.Column(db.Float, default=0)
    problems_solved = db.Column(db.Integer, default=0)
    topics_learned = db.Column(db.Text)
    notes = db.Column(db.Text)

    def to_dict(self):
        return {
            "id": self.id, "log_date": self.log_date.isoformat(),
            "study_hours": self.study_hours, "problems_solved": self.problems_solved,
            "topics_learned": self.topics_learned, "notes": self.notes,
        }
