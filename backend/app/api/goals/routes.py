from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db
from app.models.goal import Goal, GoalTask
from app.api.goals.schemas import GoalSchema, GoalUpdateSchema, TaskSchema
from app.utils.responses import success, error
from app.utils.cache import invalidate_analytics_cache

goals_bp = Blueprint("goals", __name__)


def _goal_dict(goal):
    d = goal.to_dict()
    d["tasks"] = [{"id": t.id, "title": t.title, "is_done": t.is_done} for t in goal.tasks]
    return d


@goals_bp.get("")
@jwt_required()
def list_goals():
    """
    List the current user's goals, with their tasks
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    responses:
      200: {description: List of goals}
    """
    uid = get_jwt_identity()
    goals = Goal.query.filter_by(user_id=uid).order_by(Goal.created_at.desc()).all()
    return success([_goal_dict(g) for g in goals])


@goals_bp.post("")
@jwt_required()
def create_goal():
    """
    Create a new goal
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [title]
          properties:
            title: {type: string}
            description: {type: string}
            status: {type: string, enum: [pending, in_progress, completed]}
            due_date: {type: string, format: date}
    responses:
      201: {description: Goal created}
    """
    uid = get_jwt_identity()
    try:
        payload = GoalSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    goal = Goal(user_id=uid, **payload)
    db.session.add(goal)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(_goal_dict(goal), "Goal created", 201)


@goals_bp.put("/<goal_id>")
@jwt_required()
def update_goal(goal_id):
    """
    Update a goal (title, description, status, due date)
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    responses:
      200: {description: Goal updated}
      404: {description: Goal not found}
    """
    uid = get_jwt_identity()
    goal = Goal.query.filter_by(id=goal_id, user_id=uid).first()
    if not goal:
        return error("Goal not found", 404)

    try:
        payload = GoalUpdateSchema().load(request.get_json(force=True) or {}, partial=True)
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    for k, v in payload.items():
        setattr(goal, k, v)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(_goal_dict(goal), "Goal updated")


@goals_bp.delete("/<goal_id>")
@jwt_required()
def delete_goal(goal_id):
    """
    Delete a goal (and its tasks)
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    responses:
      200: {description: Goal deleted}
      404: {description: Goal not found}
    """
    uid = get_jwt_identity()
    goal = Goal.query.filter_by(id=goal_id, user_id=uid).first()
    if not goal:
        return error("Goal not found", 404)
    db.session.delete(goal)
    db.session.commit()
    invalidate_analytics_cache(uid)
    return success(None, "Goal deleted")


@goals_bp.post("/<goal_id>/tasks")
@jwt_required()
def add_task(goal_id):
    """
    Add a task to a goal
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    responses:
      201: {description: Task added}
      404: {description: Goal not found}
    """
    uid = get_jwt_identity()
    goal = Goal.query.filter_by(id=goal_id, user_id=uid).first()
    if not goal:
        return error("Goal not found", 404)

    try:
        payload = TaskSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    task = GoalTask(goal_id=goal.id, title=payload["title"])
    db.session.add(task)
    db.session.commit()
    return success(_goal_dict(goal), "Task added", 201)


@goals_bp.put("/<goal_id>/tasks/<task_id>")
@jwt_required()
def toggle_task(goal_id, task_id):
    """
    Toggle a task's done state
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    responses:
      200: {description: Task updated}
      404: {description: Not found}
    """
    uid = get_jwt_identity()
    goal = Goal.query.filter_by(id=goal_id, user_id=uid).first()
    if not goal:
        return error("Goal not found", 404)
    task = GoalTask.query.filter_by(id=task_id, goal_id=goal.id).first()
    if not task:
        return error("Task not found", 404)

    task.is_done = not task.is_done
    db.session.commit()
    return success(_goal_dict(goal), "Task updated")


@goals_bp.delete("/<goal_id>/tasks/<task_id>")
@jwt_required()
def delete_task(goal_id, task_id):
    """
    Delete a task from a goal
    ---
    tags: [Goals]
    security: [{Bearer: []}]
    responses:
      200: {description: Task deleted}
      404: {description: Not found}
    """
    uid = get_jwt_identity()
    goal = Goal.query.filter_by(id=goal_id, user_id=uid).first()
    if not goal:
        return error("Goal not found", 404)
    task = GoalTask.query.filter_by(id=task_id, goal_id=goal.id).first()
    if not task:
        return error("Task not found", 404)
    db.session.delete(task)
    db.session.commit()
    return success(_goal_dict(goal), "Task deleted")
