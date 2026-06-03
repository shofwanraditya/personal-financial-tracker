from collections import defaultdict
from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.ai import month_bounds
from app.database import get_db
from app.models import Budget, CategoryBudget, Transaction
from app.schemas import BudgetOut, BudgetUpsert, BudgetWarning

router = APIRouter(prefix="/budget", tags=["budget"])


def default_month() -> str:
    return date.today().strftime("%Y-%m")


@router.get("", response_model=BudgetOut)
def get_budget(month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.month == month).first()
    if not budget:
        return BudgetOut(month=month, total_budget=0, category_budgets=[])
    return budget


@router.put("", response_model=BudgetOut)
def upsert_budget(payload: BudgetUpsert, month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.month == month).first()
    if not budget:
        budget = Budget(month=month, total_budget=payload.total_budget)
        db.add(budget)
        db.flush()
    else:
        budget.total_budget = payload.total_budget
        budget.category_budgets.clear()
        db.flush()

    merged_categories: dict[str, float] = {}
    for item in payload.category_budgets:
        merged_categories[item.category] = item.amount

    for category, amount in merged_categories.items():
        budget.category_budgets.append(CategoryBudget(category=category, amount=amount))

    db.commit()
    db.refresh(budget)
    return budget


@router.get("/warnings", response_model=list[BudgetWarning])
def budget_warnings(month: str = Query(default_factory=default_month), db: Session = Depends(get_db)):
    budget = db.query(Budget).filter(Budget.month == month).first()
    if not budget:
        return []

    start, end = month_bounds(month)
    cutoff = min(date.today(), end)
    transactions = db.query(Transaction).filter(Transaction.date >= start, Transaction.date <= cutoff).all()
    total_spent = sum(item.amount for item in transactions if item.type == "expense")

    warnings: list[BudgetWarning] = []
    if budget.total_budget > 0:
        percentage = total_spent / budget.total_budget * 100
        if percentage >= 80:
            status = "over" if percentage >= 100 else "near"
            warnings.append(
                BudgetWarning(
                    category="total",
                    spent=total_spent,
                    limit=budget.total_budget,
                    percentage=percentage,
                    status=status,
                    message="Total pengeluaran sudah melewati budget." if status == "over" else "Total pengeluaran mendekati budget.",
                )
            )

    spent_by_category: dict[str, float] = defaultdict(float)
    for transaction in transactions:
        if transaction.type == "expense":
            spent_by_category[transaction.category] += transaction.amount

    for category_budget in budget.category_budgets:
        if category_budget.amount <= 0:
            continue
        spent = spent_by_category.get(category_budget.category, 0)
        percentage = spent / category_budget.amount * 100
        if percentage >= 80:
            status = "over" if percentage >= 100 else "near"
            warnings.append(
                BudgetWarning(
                    category=category_budget.category,
                    spent=spent,
                    limit=category_budget.amount,
                    percentage=percentage,
                    status=status,
                    message=(
                        f"Budget {category_budget.category} sudah terlewati."
                        if status == "over"
                        else f"Budget {category_budget.category} mendekati batas."
                    ),
                )
            )

    return warnings
