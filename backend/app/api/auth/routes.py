from datetime import timedelta
from flask import Blueprint, request
from flask_jwt_extended import (
    create_access_token, create_refresh_token, jwt_required,
    get_jwt, get_jwt_identity,
)
from marshmallow import ValidationError

from app.extensions import db, redis_client
from app.models.user import User
from app.api.auth.schemas import RegisterSchema, LoginSchema, ProfileUpdateSchema, PasswordChangeSchema
from app.utils.responses import success, error

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    """
    Register a new user
    ---
    tags: [Authentication]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [name, email, password]
          properties:
            name: {type: string}
            email: {type: string}
            password: {type: string}
    responses:
      201: {description: User created}
      409: {description: Email already registered}
    """
    try:
        payload = RegisterSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    if User.query.filter_by(email=payload["email"]).first():
        return error("Email already registered", 409)

    user = User(name=payload["name"], email=payload["email"])
    user.set_password(payload["password"])
    db.session.add(user)
    db.session.commit()

    return success(user.to_dict(), "User registered successfully", 201)


@auth_bp.post("/login")
def login():
    """
    Log in and receive JWT access + refresh tokens
    ---
    tags: [Authentication]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [email, password]
          properties:
            email: {type: string}
            password: {type: string}
    responses:
      200: {description: Login successful}
      401: {description: Invalid credentials}
    """
    try:
        payload = LoginSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    user = User.query.filter_by(email=payload["email"]).first()
    if not user or not user.check_password(payload["password"]) or not user.is_active:
        return error("Invalid email or password", 401)

    claims = {"role": user.role, "name": user.name}
    access_token = create_access_token(identity=user.id, additional_claims=claims)
    refresh_token = create_refresh_token(identity=user.id, additional_claims=claims)

    return success(
        {"user": user.to_dict(), "access_token": access_token, "refresh_token": refresh_token},
        "Login successful",
    )


@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    """
    Exchange a valid refresh token for a new access token
    ---
    tags: [Authentication]
    security: [{Bearer: []}]
    responses:
      200: {description: New access token issued}
    """
    identity = get_jwt_identity()
    claims = get_jwt()
    access_token = create_access_token(
        identity=identity,
        additional_claims={"role": claims.get("role"), "name": claims.get("name")},
    )
    return success({"access_token": access_token}, "Token refreshed")


@auth_bp.post("/logout")
@jwt_required()
def logout():
    """
    Log out — blacklists the current access token in Redis until it expires
    ---
    tags: [Authentication]
    security: [{Bearer: []}]
    responses:
      200: {description: Logged out}
    """
    jti = get_jwt()["jti"]
    exp = get_jwt()["exp"]
    ttl = max(exp - int(__import__("time").time()), 1)
    redis_client.setex(f"bl:{jti}", timedelta(seconds=ttl), "true")
    return success(None, "Logged out successfully")


@auth_bp.get("/me")
@jwt_required()
def me():
    """
    Get the currently authenticated user's profile
    ---
    tags: [Authentication]
    security: [{Bearer: []}]
    responses:
      200: {description: Current user}
    """
    user = User.query.get(get_jwt_identity())
    if not user:
        return error("User not found", 404)
    return success(user.to_dict())


@auth_bp.put("/me")
@jwt_required()
def update_me():
    """
    Update the current user's name and/or email
    ---
    tags: [Authentication]
    security: [{Bearer: []}]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            name: {type: string}
            email: {type: string}
    responses:
      200: {description: Profile updated}
      409: {description: Email already in use}
    """
    user = User.query.get(get_jwt_identity())
    if not user:
        return error("User not found", 404)

    try:
        payload = ProfileUpdateSchema().load(request.get_json(force=True) or {}, partial=True)
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    if "email" in payload and payload["email"] != user.email:
        if User.query.filter_by(email=payload["email"]).first():
            return error("Email already in use", 409)

    for k, v in payload.items():
        setattr(user, k, v)
    db.session.commit()
    return success(user.to_dict(), "Profile updated")


@auth_bp.put("/me/password")
@jwt_required()
def change_password():
    """
    Change the current user's password
    ---
    tags: [Authentication]
    security: [{Bearer: []}]
    parameters:
      - in: body
        name: body
        schema:
          type: object
          required: [current_password, new_password]
          properties:
            current_password: {type: string}
            new_password: {type: string}
    responses:
      200: {description: Password changed}
      401: {description: Current password incorrect}
    """
    user = User.query.get(get_jwt_identity())
    if not user:
        return error("User not found", 404)

    try:
        payload = PasswordChangeSchema().load(request.get_json(force=True) or {})
    except ValidationError as e:
        return error("Validation failed", 422, e.messages)

    if not user.check_password(payload["current_password"]):
        return error("Current password is incorrect", 401)

    user.set_password(payload["new_password"])
    db.session.commit()
    return success(None, "Password changed successfully")


@auth_bp.delete("/me")
@jwt_required()
def delete_account():
    """
    Permanently delete the current user's account and all their data
    (skills, goals, projects, daily logs cascade-delete with the user).
    ---
    tags: [Authentication]
    security: [{Bearer: []}]
    responses:
      200: {description: Account deleted}
    """
    user = User.query.get(get_jwt_identity())
    if not user:
        return error("User not found", 404)

    jti = get_jwt()["jti"]
    exp = get_jwt()["exp"]
    ttl = max(exp - int(__import__("time").time()), 1)
    redis_client.setex(f"bl:{jti}", timedelta(seconds=ttl), "true")

    db.session.delete(user)
    db.session.commit()
    return success(None, "Account deleted")
