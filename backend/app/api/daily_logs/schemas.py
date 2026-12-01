from marshmallow import Schema, fields, validate


class DailyLogSchema(Schema):
    log_date = fields.Date(required=True)
    study_hours = fields.Float(validate=validate.Range(min=0, max=24), load_default=0)
    problems_solved = fields.Integer(validate=validate.Range(min=0), load_default=0)
    topics_learned = fields.String(load_default="")
    notes = fields.String(load_default="")
