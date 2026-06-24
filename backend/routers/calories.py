from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
from datetime import date, timedelta
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/calories", tags=["calories"])

DAILY_GOAL = 2000  # default kcal goal

MEAL_ICONS = {
    "breakfast": "🌅",
    "lunch": "☀️",
    "dinner": "🌙",
    "snack": "🍎",
}


@router.get("/", response_model=List[schemas.CalorieOut])
def get_calories(
    date_filter: Optional[date] = Query(None),
    meal_type: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.CalorieLog)
    if date_filter:
        query = query.filter(models.CalorieLog.date == date_filter)
    if meal_type:
        query = query.filter(models.CalorieLog.meal_type == meal_type)
    return query.order_by(desc(models.CalorieLog.created_at)).all()


@router.post("/", response_model=schemas.CalorieOut, status_code=201)
def add_calorie(entry: schemas.CalorieCreate, db: Session = Depends(get_db)):
    log = models.CalorieLog(**entry.model_dump())
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


@router.delete("/{entry_id}", status_code=204)
def delete_calorie(entry_id: int, db: Session = Depends(get_db)):
    entry = db.query(models.CalorieLog).filter(models.CalorieLog.id == entry_id).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()


@router.get("/summary", response_model=schemas.CalorieSummary)
def get_calorie_summary(
    date_filter: Optional[date] = Query(None),
    goal: int = Query(DAILY_GOAL),
    db: Session = Depends(get_db)
):
    target = date_filter or date.today()
    logs = db.query(models.CalorieLog).filter(models.CalorieLog.date == target).all()

    totals = {"breakfast": 0, "lunch": 0, "dinner": 0, "snack": 0}
    for log in logs:
        totals[log.meal_type] += log.calories

    total = sum(totals.values())
    return {
        "date": target,
        "total_calories": total,
        "goal": goal,
        "remaining": max(0, goal - total),
        **totals,
    }


@router.get("/weekly", response_model=List[schemas.CalorieWeekly])
def get_weekly(db: Session = Depends(get_db)):
    today = date.today()
    days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    results = db.query(
        models.CalorieLog.date,
        func.sum(models.CalorieLog.calories).label("total")
    ).filter(
        models.CalorieLog.date.in_(days)
    ).group_by(models.CalorieLog.date).all()

    data = {r.date: int(r.total) for r in results}

    return [
        {"day": day_names[d.weekday()], "calories": data.get(d, 0)}
        for d in days
    ]
