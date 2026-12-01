import fakeredis
import pytest
from app import create_app
from app.extensions import db as _db
import app.extensions as extensions


@pytest.fixture
def app():
    app = create_app("testing")
    # swap the real Redis client for an in-memory fake so tests don't need a Redis server
    extensions.redis_client = fakeredis.FakeStrictRedis(decode_responses=True)
    import app.api.skills.routes as skills_routes
    import app.api.daily_logs.routes as logs_routes
    import app.api.analytics.routes as analytics_routes
    import app.api.auth.routes as auth_routes
    import app.api.goals.routes as goals_routes
    import app.api.projects.routes as projects_routes
    skills_routes.redis_client = extensions.redis_client
    logs_routes.redis_client = extensions.redis_client
    analytics_routes.redis_client = extensions.redis_client
    auth_routes.redis_client = extensions.redis_client
    goals_routes.redis_client = extensions.redis_client
    projects_routes.redis_client = extensions.redis_client
    with app.app_context():
        _db.create_all()
        yield app
        _db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()
