import os
from app import create_app
from app.extensions import make_celery

flask_app = create_app(os.getenv("FLASK_ENV", "development"))
celery = make_celery(flask_app)
