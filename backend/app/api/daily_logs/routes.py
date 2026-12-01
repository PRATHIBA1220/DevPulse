from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db, redis_client
from app.models.daily_log import DailyLog
from app.api.daily_logs.schemas import DailyLogSchema
from app.utils.responses import success, error
from app.utils.cache import invalidate_analytics_cache


daily_logs_bp = Blueprint("daily_logs", __name__)


@daily_logs_bp.get("")
@jwt_required()
def list_logs():
    """
    List the current user's daily logs (most recent first)
    ---
    tags: [Daily Logs]
    security: [{Bearer: []}]
    parameters:
      - in: query
        name: limit
        type: integer
        required: false
    responses:
      200: {description: List of daily logs}
    """
    uid = get_jwt_identity()
    limit = request.args.get("limit", type=int)
    q = DailyLog.query.filter_by(user_id=uid).order_by(DailyLog.log_date.desc())
    if limit:
        q = q.limit(limit)
    return success([l.to_dict() for l in q.all()])


@daily_logs_bp.post("")
@jwt_required()
def create_or_update_log():
    """
    Log today's (or a given date's) study hours, problems solved, topics.
    Upserts — logging twice for the same date updates that entry.
    ---
    tags: [Daily Logs]
    security: [{Bearer: []}]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [log_date]
          properties:
            log_date: {type: string, format: date}
            study_hours: {type: number}
            problems_solved: {type: integer}
            topics_learned: {type: string}
            notes: {type: string}
    responses:
      201: {description: Log created or updated}
    """
    uid = get_jwt_identity()
    try:
        payload = DailyLogSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    existing = DailyLog.query.filter_by(user_id=uid, log_date=payload["log_date"]).first()
    if existing:
        for k, v in payload.items():
            setattr(existing, k, v)
        db.session.commit()
        invalidate_analytics_cache(uid)
        return success(existing.to_dict(), "Daily log updated")

    log = DailyLog(user_id=uid, **payload)
    db.session.add(log)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(log.to_dict(), "Daily log created", 201)


@daily_logs_bp.delete("/<log_id>")
@jwt_required()
def delete_log(log_id):
    """
    Delete a daily log
    ---
    tags: [Daily Logs]
    security: [{Bearer: []}]
    responses:
      200: {description: Deleted}
      404: {description: Not found}
    """
    uid = get_jwt_identity()
    log = DailyLog.query.filter_by(id=log_id, user_id=uid).first()
    if not log:
        return error("Log not found", 404)
    db.session.delete(log)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(None, "Log deleted")
