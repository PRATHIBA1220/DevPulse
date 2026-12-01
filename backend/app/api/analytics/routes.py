import json
from datetime import date, timedelta
from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db, redis_client
from app.models.daily_log import DailyLog
from app.models.skill import Skill
from app.models.goal import Goal
from app.models.project import Project
from app.utils.responses import success

analytics_bp = Blueprint("analytics", __name__)

CACHE_TTL_SECONDS = 60  # short TTL: dashboard should feel near-live but still absorb bursts


def _compute_streak(log_dates: set) -> int:
    """Consecutive days ending today or yesterday with a logged entry."""
    if not log_dates:
        return 0
    today = date.today()
    cursor = today if today in log_dates else today - timedelta(days=1)
    if cursor not in log_dates:
        return 0
    streak = 0
    while cursor in log_dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


def _pct_change(current: float, previous: float) -> float:
    if previous == 0:
        return 100.0 if current > 0 else 0.0
    return round(((current - previous) / previous) * 100, 1)


@analytics_bp.get("/overview")
@jwt_required()
def overview():
    """
    Real, per-user dashboard analytics computed from Skills and Daily Logs —
    weekly study hours (chart-ready), problems solved, current streak,
    skills breakdown, and recent activity. Cached in Redis for 60s per user.
    ---
    tags: [Analytics]
    security: [{Bearer: []}]
    responses:
      200: {description: Dashboard analytics}
    """
    uid = get_jwt_identity()
    cache_key = f"analytics:overview:{uid}"

    cached = redis_client.get(cache_key)
    if cached:
        return success(json.loads(cached), "Analytics (cached)")

    today = date.today()
    week_start = today - timedelta(days=6)
    prev_week_start = today - timedelta(days=13)
    prev_week_end = today - timedelta(days=7)

    all_logs = DailyLog.query.filter_by(user_id=uid).all()
    log_by_date = {l.log_date: l for l in all_logs}

    this_week_logs = [l for l in all_logs if week_start <= l.log_date <= today]
    prev_week_logs = [l for l in all_logs if prev_week_start <= l.log_date <= prev_week_end]

    this_week_hours = round(sum(l.study_hours for l in this_week_logs), 1)
    prev_week_hours = round(sum(l.study_hours for l in prev_week_logs), 1)

    this_week_problems = sum(l.problems_solved for l in this_week_logs)
    prev_week_problems = sum(l.problems_solved for l in prev_week_logs)

    # Chart series: last 7 days, Mon..Sun order not assumed — just chronological
    chart = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        log = log_by_date.get(d)
        chart.append({
            "day": d.strftime("%a"),
            "date": d.isoformat(),
            "hours": log.study_hours if log else 0,
        })

    streak = _compute_streak(set(log_by_date.keys()))

    skills = Skill.query.filter_by(user_id=uid).all()
    breakdown = {"beginner": 0, "intermediate": 0, "advanced": 0}
    for s in skills:
        breakdown[s.level] = breakdown.get(s.level, 0) + 1

    goals = Goal.query.filter_by(user_id=uid).all()
    projects = Project.query.filter_by(user_id=uid).all()
    completed_projects = sum(1 for p in projects if p.status == "completed")
    completed_goals = sum(1 for g in goals if g.status == "completed")

    recent_activity = []
    for s in sorted(skills, key=lambda s: s.created_at, reverse=True)[:3]:
        recent_activity.append({
            "type": "skill", "text": f"Added skill: {s.name}", "at": s.created_at.isoformat(),
        })
    for l in sorted(all_logs, key=lambda l: l.created_at, reverse=True)[:3]:
        recent_activity.append({
            "type": "log",
            "text": f"Logged {l.study_hours}h study, {l.problems_solved} problems solved",
            "at": l.created_at.isoformat(),
        })
    for g in sorted(goals, key=lambda g: g.updated_at, reverse=True)[:3]:
        text = f"Completed goal: {g.title}" if g.status == "completed" else f"Added goal: {g.title}"
        recent_activity.append({"type": "goal", "text": text, "at": g.updated_at.isoformat()})
    for p in sorted(projects, key=lambda p: p.updated_at, reverse=True)[:3]:
        text = f"Completed project: {p.name}" if p.status == "completed" else f"Added project: {p.name}"
        recent_activity.append({"type": "project", "text": text, "at": p.updated_at.isoformat()})
    recent_activity.sort(key=lambda a: a["at"], reverse=True)
    recent_activity = recent_activity[:5]

    data = {
        "weekly_study_hours": {"value": this_week_hours, "delta_pct": _pct_change(this_week_hours, prev_week_hours)},
        "problems_solved": {"value": this_week_problems, "delta_pct": _pct_change(this_week_problems, prev_week_problems)},
        "current_streak_days": streak,
        "skills_breakdown": [
            {"name": "Advanced", "value": breakdown["advanced"], "color": "#0D9488"},
            {"name": "Intermediate", "value": breakdown["intermediate"], "color": "#2DD4BF"},
            {"name": "Beginner", "value": breakdown["beginner"], "color": "#99F6E4"},
        ],
        "total_skills": len(skills),
        "goals_completed": completed_goals,
        "total_goals": len(goals),
        "projects_completed": completed_projects,
        "total_projects": len(projects),
        "study_hours_chart": chart,
        "recent_activity": recent_activity,
    }

    redis_client.setex(cache_key, CACHE_TTL_SECONDS, json.dumps(data))
    return success(data, "Analytics")


def _longest_streak(log_dates: set) -> int:
    if not log_dates:
        return 0
    ordered = sorted(log_dates)
    longest = current = 1
    for i in range(1, len(ordered)):
        if (ordered[i] - ordered[i - 1]).days == 1:
            current += 1
            longest = max(longest, current)
        else:
            current = 1
    return longest


@analytics_bp.get("/detailed")
@jwt_required()
def detailed():
    """
    Deeper analytics for the Analytics page: 30-day study trend, monthly totals,
    goals/projects status breakdown, per-skill progress, and streak stats.
    Cached in Redis for 60s per user.
    ---
    tags: [Analytics]
    security: [{Bearer: []}]
    responses:
      200: {description: Detailed analytics}
    """
    uid = get_jwt_identity()
    cache_key = f"analytics:detailed:{uid}"

    cached = redis_client.get(cache_key)
    if cached:
        return success(json.loads(cached), "Detailed analytics (cached)")

    today = date.today()
    all_logs = DailyLog.query.filter_by(user_id=uid).all()
    log_by_date = {l.log_date: l for l in all_logs}

    # 30-day daily trend
    trend_30d = []
    for i in range(29, -1, -1):
        d = today - timedelta(days=i)
        log = log_by_date.get(d)
        trend_30d.append({
            "date": d.isoformat(),
            "hours": log.study_hours if log else 0,
            "problems": log.problems_solved if log else 0,
        })

    # last 6 months totals
    monthly = {}
    for l in all_logs:
        key = l.log_date.strftime("%Y-%m")
        m = monthly.setdefault(key, {"month": l.log_date.strftime("%b"), "hours": 0, "problems": 0})
        m["hours"] += l.study_hours
        m["problems"] += l.problems_solved
    monthly_sorted = [monthly[k] for k in sorted(monthly.keys())][-6:]
    for m in monthly_sorted:
        m["hours"] = round(m["hours"], 1)

    goals = Goal.query.filter_by(user_id=uid).all()
    goal_status = {"pending": 0, "in_progress": 0, "completed": 0}
    for g in goals:
        goal_status[g.status] = goal_status.get(g.status, 0) + 1

    projects = Project.query.filter_by(user_id=uid).all()
    project_status = {"planning": 0, "active": 0, "completed": 0}
    for p in projects:
        project_status[p.status] = project_status.get(p.status, 0) + 1

    skills = Skill.query.filter_by(user_id=uid).order_by(Skill.progress.desc()).all()
    skill_progress = [{"name": s.name, "level": s.level, "progress": s.progress} for s in skills]

    total_hours_all_time = round(sum(l.study_hours for l in all_logs), 1)
    total_problems_all_time = sum(l.problems_solved for l in all_logs)
    active_days = len(log_by_date)
    avg_daily_hours = round(total_hours_all_time / active_days, 1) if active_days else 0

    data = {
        "trend_30d": trend_30d,
        "monthly": monthly_sorted,
        "goal_status": [
            {"name": "Pending", "value": goal_status["pending"], "color": "#94A3B8"},
            {"name": "In progress", "value": goal_status["in_progress"], "color": "#F59E0B"},
            {"name": "Completed", "value": goal_status["completed"], "color": "#14B8A6"},
        ],
        "project_status": [
            {"name": "Planning", "value": project_status["planning"], "color": "#94A3B8"},
            {"name": "Active", "value": project_status["active"], "color": "#F59E0B"},
            {"name": "Completed", "value": project_status["completed"], "color": "#14B8A6"},
        ],
        "skill_progress": skill_progress,
        "totals": {
            "total_hours_all_time": total_hours_all_time,
            "total_problems_all_time": total_problems_all_time,
            "active_days": active_days,
            "avg_daily_hours": avg_daily_hours,
            "longest_streak": _longest_streak(set(log_by_date.keys())),
            "total_goals": len(goals),
            "total_projects": len(projects),
        },
    }

    redis_client.setex(cache_key, CACHE_TTL_SECONDS, json.dumps(data))
    return success(data, "Detailed analytics")
