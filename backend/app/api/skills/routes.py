from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db, redis_client
from app.models.skill import Skill
from app.api.skills.schemas import SkillSchema, SkillUpdateSchema
from app.utils.responses import success, error
from app.utils.cache import invalidate_analytics_cache


skills_bp = Blueprint("skills", __name__)


@skills_bp.get("")
@jwt_required()
def list_skills():
    """
    List the current user's skills
    ---
    tags: [Skills]
    security: [{Bearer: []}]
    responses:
      200: {description: List of skills}
    """
    uid = get_jwt_identity()
    skills = Skill.query.filter_by(user_id=uid).order_by(Skill.created_at.desc()).all()
    return success([s.to_dict() for s in skills])


@skills_bp.post("")
@jwt_required()
def create_skill():
    """
    Add a new skill
    ---
    tags: [Skills]
    security: [{Bearer: []}]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [name]
          properties:
            name: {type: string}
            level: {type: string, enum: [beginner, intermediate, advanced]}
            progress: {type: integer}
    responses:
      201: {description: Skill created}
    """
    uid = get_jwt_identity()
    try:
        payload = SkillSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    if Skill.query.filter_by(user_id=uid, name=payload["name"]).first():
        return error("You already have a skill with this name", 409)

    skill = Skill(user_id=uid, **payload)
    db.session.add(skill)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(skill.to_dict(), "Skill added", 201)


@skills_bp.put("/<skill_id>")
@jwt_required()
def update_skill(skill_id):
    """
    Update a skill (level, progress, name)
    ---
    tags: [Skills]
    security: [{Bearer: []}]
    responses:
      200: {description: Skill updated}
      404: {description: Skill not found}
    """
    uid = get_jwt_identity()
    skill = Skill.query.filter_by(id=skill_id, user_id=uid).first()
    if not skill:
        return error("Skill not found", 404)

    try:
        payload = SkillUpdateSchema().load(request.get_json(force=True) or {}, partial=True)
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    for k, v in payload.items():
        setattr(skill, k, v)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(skill.to_dict(), "Skill updated")


@skills_bp.delete("/<skill_id>")
@jwt_required()
def delete_skill(skill_id):
    """
    Delete a skill
    ---
    tags: [Skills]
    security: [{Bearer: []}]
    responses:
      200: {description: Skill deleted}
      404: {description: Skill not found}
    """
    uid = get_jwt_identity()
    skill = Skill.query.filter_by(id=skill_id, user_id=uid).first()
    if not skill:
        return error("Skill not found", 404)
    db.session.delete(skill)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(None, "Skill deleted")
