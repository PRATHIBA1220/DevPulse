from flask import jsonify


def success(data=None, message="OK", status=200, meta=None):
    payload = {"success": True, "message": message, "data": data}
    if meta:
        payload["meta"] = meta
    return jsonify(payload), status


def error(message="Something went wrong", status=400, errors=None):
    payload = {"success": False, "message": message}
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status
