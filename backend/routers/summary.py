from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from typing import Optional, List
from database import get_db
import models
import schemas

router = APIRouter(prefix="/api/summary", tags=["summary"])


@router.get("/", response_model=schemas.Summary)
def get_summary(
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Transaction)

    if month:
        query = query.filter(func.month(models.Transaction.date) == month)
    if year:
        query = query.filter(func.year(models.Transaction.date) == year)

    transactions = query.all()

    total_income = sum(float(t.amount) for t in transactions if t.type == "income")
    total_expense = sum(float(t.amount) for t in transactions if t.type == "expense")
    balance = total_income - total_expense
    savings_rate = (balance / total_income * 100) if total_income > 0 else 0

    return {
        "total_income": round(total_income, 2),
        "total_expense": round(total_expense, 2),
        "balance": round(balance, 2),
        "savings_rate": round(savings_rate, 2),
    }


@router.get("/by-category", response_model=List[schemas.CategoryBreakdown])
def get_by_category(
    type: str = Query("expense"),
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(
        models.Transaction.category,
        func.sum(models.Transaction.amount).label("total")
    ).filter(models.Transaction.type == type)

    if month:
        query = query.filter(func.month(models.Transaction.date) == month)
    if year:
        query = query.filter(func.year(models.Transaction.date) == year)

    results = query.group_by(models.Transaction.category).all()
    return [{"category": r.category, "total": float(r.total)} for r in results]


@router.get("/monthly", response_model=List[schemas.MonthlyData])
def get_monthly(
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    from datetime import datetime
    current_year = year or datetime.now().year

    results = db.query(
        func.month(models.Transaction.date).label("month"),
        models.Transaction.type,
        func.sum(models.Transaction.amount).label("total")
    ).filter(
        func.year(models.Transaction.date) == current_year
    ).group_by(
        func.month(models.Transaction.date),
        models.Transaction.type
    ).all()

    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    monthly = {}
    for r in results:
        m = int(r.month)
        if m not in monthly:
            monthly[m] = {"month": month_names[m - 1], "income": 0.0, "expense": 0.0}
        monthly[m][r.type] = float(r.total)

    return [monthly[k] for k in sorted(monthly.keys())]
