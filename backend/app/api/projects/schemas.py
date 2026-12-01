from marshmallow import Schema, fields, validate

STATUSES = ["planning", "active", "completed"]


class ProjectSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=1, max=150))
    github_url = fields.String(allow_none=True, load_default=None)
    status = fields.String(validate=validate.OneOf(STATUSES), load_default="planning")
    completion_pct = fields.Integer(validate=validate.Range(min=0, max=100), load_default=0)


class ProjectUpdateSchema(Schema):
    name = fields.String(validate=validate.Length(min=1, max=150))
    github_url = fields.String(allow_none=True)
    status = fields.String(validate=validate.OneOf(STATUSES))
    completion_pct = fields.Integer(validate=validate.Range(min=0, max=100))
