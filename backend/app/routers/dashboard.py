from calendar import monthrange
from collections import defaultdict
from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.ai import month_bounds, transaction_effect
from app.database import get_db
from app.models import Budget, Transaction
from app.schemas import DashboardSummary

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


def default_month() -> str:
    return date.today().strftime("%Y-%m")


def add_months(month: str, delta: int) -> str:
    year, month_number = [int(part) for part in month.split("-")]
    month_number += delta
    while month_number <= 0:
        month_number += 12
        year -= 1
    while month_number > 12:
        month_number -= 12
        year += 1
    return f"{year}-{month_number:02d}"


def month_label(month: str) -> str:
    year, month_number = [int(part) for part in month.split("-")]
    return date(year, month_number, 1).strftime("%b %Y")


@router.get("/summary", response_model=DashboardSummary)
def dashboard_summary(month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    start, end = month_bounds(month)
    today = date.today()
    cutoff = min(today, end)

    month_transactions = db.query(Transaction).filter(Transaction.date >= start, Transaction.date <= cutoff).all()
    all_until_today = db.query(Transaction).filter(Transaction.date <= today).all()
    budget = db.query(Budget).filter(Budget.month == month).first()

    monthly_income = sum(item.amount for item in month_transactions if item.type == "income")
    monthly_expense = sum(item.amount for item in month_transactions if item.type == "expense")
    current_balance = sum(transaction_effect(item) for item in all_until_today)
    total_budget = budget.total_budget if budget else 0
    remaining_budget = total_budget - monthly_expense
    expense_ratio = (monthly_expense / monthly_income * 100) if monthly_income else 0

    if total_budget == 0:
        budget_status = "not_set"
    elif remaining_budget < 0:
        budget_status = "over_budget"
    elif monthly_expense / total_budget >= 0.8:
        budget_status = "near_limit"
    else:
        budget_status = "healthy"

    return DashboardSummary(
        month=month,
        current_balance=current_balance,
        monthly_income=monthly_income,
        monthly_expense=monthly_expense,
        total_budget=total_budget,
        remaining_budget=remaining_budget,
        expense_ratio_percent=expense_ratio,
        budget_status=budget_status,
    )


@router.get("/charts")
def dashboard_charts(
    month: str = Query(default_factory=default_month),
    months: int = Query(default=6, ge=3, le=18),
    db: Session = Depends(get_db),
):
    month_keys = [add_months(month, offset) for offset in range(-(months - 1), 1)]
    monthly_cashflow = []

    for month_key in month_keys:
        start, end = month_bounds(month_key)
        cutoff = min(date.today(), end)
        items = db.query(Transaction).filter(Transaction.date >= start, Transaction.date <= cutoff).all()
        income = sum(item.amount for item in items if item.type == "income")
        expense = sum(item.amount for item in items if item.type == "expense")
        monthly_cashflow.append(
            {
                "month": month_key,
                "label": month_label(month_key),
                "income": income,
                "expense": expense,
                "net": income - expense,
            }
        )

    start, end = month_bounds(month)
    cutoff = min(date.today(), end)
    month_transactions = db.query(Transaction).filter(Transaction.date >= start, Transaction.date <= cutoff).all()
    category_totals: dict[str, float] = defaultdict(float)
    for item in month_transactions:
        if item.type == "expense":
            category_totals[item.category] += item.amount

    expense_by_category = [
        {"category": category, "amount": amount}
        for category, amount in sorted(category_totals.items(), key=lambda item: item[1], reverse=True)
    ]

    opening_balance = sum(
        transaction_effect(item)
        for item in db.query(Transaction).filter(Transaction.date < start).all()
    )
    current_month_items = sorted(month_transactions, key=lambda item: (item.date, item.id))
    balance_trend = []
    running_balance = opening_balance
    item_index = 0
    cursor = start
    last_day = min(date.today(), end)

    while cursor <= last_day:
        while item_index < len(current_month_items) and current_month_items[item_index].date == cursor:
            running_balance += transaction_effect(current_month_items[item_index])
            item_index += 1
        balance_trend.append({"date": cursor.isoformat(), "balance": running_balance})
        cursor += timedelta(days=1)

    return {
        "monthly_cashflow": monthly_cashflow,
        "expense_by_category": expense_by_category,
        "balance_trend": balance_trend,
    }
