from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import date, datetime
from decimal import Decimal


# ── Transaction schemas ──────────────────────────
class TransactionCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    amount: Decimal = Field(..., gt=0)
    type: Literal["income", "expense"]
    category: str = Field(..., min_length=1, max_length=100)
    date: date
    note: Optional[str] = None


class TransactionOut(BaseModel):
    id: int
    title: str
    amount: Decimal
    type: str
    category: str
    date: date
    note: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class Summary(BaseModel):
    total_income: float
    total_expense: float
    balance: float
    savings_rate: float


class CategoryBreakdown(BaseModel):
    category: str
    total: float


class MonthlyData(BaseModel):
    month: str
    income: float
    expense: float


# ── Calorie schemas ──────────────────────────────
class CalorieCreate(BaseModel):
    food_name: str = Field(..., min_length=1, max_length=255)
    calories: int = Field(..., gt=0)
    meal_type: Literal["breakfast", "lunch", "dinner", "snack"]
    date: date
    note: Optional[str] = None


class CalorieOut(BaseModel):
    id: int
    food_name: str
    calories: int
    meal_type: str
    date: date
    note: Optional[str]
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class CalorieSummary(BaseModel):
    date: date
    total_calories: int
    goal: int
    remaining: int
    breakfast: int
    lunch: int
    dinner: int
    snack: int


class CalorieWeekly(BaseModel):
    day: str
    calories: int
