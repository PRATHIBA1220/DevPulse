#!/bin/sh
set -e

if [ ! -d "migrations/versions" ]; then
  echo "No migrations found — initializing..."
  flask db init
  flask db migrate -m "initial schema"
fi

flask db upgrade
exec gunicorn -w 4 -b 0.0.0.0:5000 wsgi:app --reload
