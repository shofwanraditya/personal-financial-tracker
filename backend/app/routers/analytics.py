from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.ai import build_insights, month_bounds, predict_end_balance, previous_month
from app.database import get_db
from app.models import Budget, Transaction
from app.schemas import Insight, PredictionOut

router = APIRouter(prefix="/analytics", tags=["analytics"])


def default_month() -> str:
    return date.today().strftime("%Y-%m")


@router.get("/insights", response_model=list[Insight])
def analytics_insights(month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    start, end = month_bounds(month)
    cutoff = min(date.today(), end)
    prev_start, prev_end = month_bounds(previous_month(month))

    current_transactions = db.query(Transaction).filter(Transaction.date >= start, Transaction.date <= cutoff).all()
    previous_transactions = db.query(Transaction).filter(Transaction.date >= prev_start, Transaction.date <= prev_end).all()
    budget = db.query(Budget).filter(Budget.month == month).first()

    return build_insights(current_transactions, previous_transactions, budget, month)


@router.get("/prediction", response_model=PredictionOut)
def analytics_prediction(month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    _, end = month_bounds(month)
    transactions = db.query(Transaction).filter(Transaction.date <= end).all()
    prediction = predict_end_balance(transactions, month)
    return PredictionOut(month=month, **prediction)
