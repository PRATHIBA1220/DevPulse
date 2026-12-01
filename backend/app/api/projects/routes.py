from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db
from app.models.project import Project
from app.api.projects.schemas import ProjectSchema, ProjectUpdateSchema
from app.utils.responses import success, error
from app.utils.cache import invalidate_analytics_cache

projects_bp = Blueprint("projects", __name__)


@projects_bp.get("")
@jwt_required()
def list_projects():
    """
    List the current user's projects
    ---
    tags: [Projects]
    security: [{Bearer: []}]
    responses:
      200: {description: List of projects}
    """
    uid = get_jwt_identity()
    projects = Project.query.filter_by(user_id=uid).order_by(Project.created_at.desc()).all()
    return success([p.to_dict() for p in projects])


@projects_bp.post("")
@jwt_required()
def create_project():
    """
    Add a new project
    ---
    tags: [Projects]
    security: [{Bearer: []}]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [name]
          properties:
            name: {type: string}
            github_url: {type: string}
            status: {type: string, enum: [planning, active, completed]}
            completion_pct: {type: integer}
    responses:
      201: {description: Project created}
    """
    uid = get_jwt_identity()
    try:
        payload = ProjectSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    project = Project(user_id=uid, **payload)
    db.session.add(project)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(project.to_dict(), "Project added", 201)


@projects_bp.put("/<project_id>")
@jwt_required()
def update_project(project_id):
    """
    Update a project (status, completion, github url, name)
    ---
    tags: [Projects]
    security: [{Bearer: []}]
    responses:
      200: {description: Project updated}
      404: {description: Project not found}
    """
    uid = get_jwt_identity()
    project = Project.query.filter_by(id=project_id, user_id=uid).first()
    if not project:
        return error("Project not found", 404)

    try:
        payload = ProjectUpdateSchema().load(request.get_json(force=True) or {}, partial=True)
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    for k, v in payload.items():
        setattr(project, k, v)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(project.to_dict(), "Project updated")


@projects_bp.delete("/<project_id>")
@jwt_required()
def delete_project(project_id):
    """
    Delete a project
    ---
    tags: [Projects]
    security: [{Bearer: []}]
    responses:
      200: {description: Project deleted}
      404: {description: Project not found}
    """
    uid = get_jwt_identity()
    project = Project.query.filter_by(id=project_id, user_id=uid).first()
    if not project:
        return error("Project not found", 404)
    db.session.delete(project)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(None, "Project deleted")
