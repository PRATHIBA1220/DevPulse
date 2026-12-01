def invalidate_analytics_cache(uid):
    """Call after any write to Skills, Daily Logs, Goals, or Projects."""
    import app.extensions as ext  # resolved at call time so test fixtures can swap redis_client
    ext.redis_client.delete(f"analytics:overview:{uid}")
    ext.redis_client.delete(f"analytics:detailed:{uid}")
