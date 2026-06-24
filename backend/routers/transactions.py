from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from database import get_db
import models
import schemas
from datetime import date

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Business", "Gift", "Other Income"]
EXPENSE_CATEGORIES = ["Food", "Housing", "Transport", "Healthcare", "Entertainment", "Shopping", "Education", "Utilities", "Other Expense"]


@router.get("/categories")
def get_categories():
    return {
        "income": INCOME_CATEGORIES,
        "expense": EXPENSE_CATEGORIES
    }


@router.get("/", response_model=List[schemas.TransactionOut])
def get_transactions(
    type: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Transaction)

    if type:
        query = query.filter(models.Transaction.type == type)
    if category:
        query = query.filter(models.Transaction.category == category)
    if month:
        query = query.filter(models.Transaction.date.like(f"%-{month:02d}-%"))
    if year:
        query = query.filter(models.Transaction.date.like(f"{year}-%"))

    return query.order_by(desc(models.Transaction.date), desc(models.Transaction.created_at)).all()


@router.post("/", response_model=schemas.TransactionOut, status_code=201)
def create_transaction(transaction: schemas.TransactionCreate, db: Session = Depends(get_db)):
    db_transaction = models.Transaction(**transaction.model_dump())
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction


@router.delete("/{transaction_id}", status_code=204)
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    transaction = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(transaction)
    db.commit()
