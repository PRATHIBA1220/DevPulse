from marshmallow import Schema, fields, validate

LEVELS = ["beginner", "intermediate", "advanced"]


class SkillSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(min=1, max=120))
    level = fields.String(validate=validate.OneOf(LEVELS), load_default="beginner")
    progress = fields.Integer(validate=validate.Range(min=0, max=100), load_default=0)


class SkillUpdateSchema(Schema):
    name = fields.String(validate=validate.Length(min=1, max=120))
    level = fields.String(validate=validate.OneOf(LEVELS))
    progress = fields.Integer(validate=validate.Range(min=0, max=100))
