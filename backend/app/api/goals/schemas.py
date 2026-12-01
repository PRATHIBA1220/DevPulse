from marshmallow import Schema, fields, validate

STATUSES = ["pending", "in_progress", "completed"]


class GoalSchema(Schema):
    title = fields.String(required=True, validate=validate.Length(min=1, max=200))
    description = fields.String(load_default="")
    status = fields.String(validate=validate.OneOf(STATUSES), load_default="pending")
    due_date = fields.Date(allow_none=True, load_default=None)


class GoalUpdateSchema(Schema):
    title = fields.String(validate=validate.Length(min=1, max=200))
    description = fields.String()
    status = fields.String(validate=validate.OneOf(STATUSES))
    due_date = fields.Date(allow_none=True)


class TaskSchema(Schema):
    title = fields.String(required=True, validate=validate.Length(min=1, max=200))
