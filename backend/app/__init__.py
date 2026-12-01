from flask import Flask
from app.config import config_by_name
from app.extensions import db, migrate, jwt, cors, limiter, swagger, init_redis, redis_client
from app.utils.responses import error


def create_app(env="development"):
    app = Flask(__name__)
    app.config.from_object(config_by_name[env])

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})
    limiter.init_app(app)
    swagger.init_app(app)
    init_redis(app)

    from app.models import User, Skill, Goal, GoalTask, Project, DailyLog  # noqa: F401

    from app.api.auth.routes import auth_bp
    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    from app.api.skills.routes import skills_bp
    app.register_blueprint(skills_bp, url_prefix="/api/skills")

    from app.api.daily_logs.routes import daily_logs_bp
    app.register_blueprint(daily_logs_bp, url_prefix="/api/daily-logs")

    from app.api.goals.routes import goals_bp
    app.register_blueprint(goals_bp, url_prefix="/api/goals")

    from app.api.projects.routes import projects_bp
    app.register_blueprint(projects_bp, url_prefix="/api/projects")

    from app.api.analytics.routes import analytics_bp
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")

    @jwt.token_in_blocklist_loader
    def check_if_token_revoked(jwt_header, jwt_payload):
        import app.extensions as ext  # resolved at call time, not import time
        jti = jwt_payload["jti"]
        return ext.redis_client.get(f"bl:{jti}") is not None

    @app.errorhandler(404)
    def not_found(e):
        return error("Resource not found", 404)

    @app.errorhandler(500)
    def internal_error(e):
        return error("Internal server error", 500)

    @app.get("/api/health")
    def health():
        return {"status": "ok", "service": "devpulse-api"}

    return app
